from fastapi import APIRouter, UploadFile, File, HTTPException, Depends

from backend.services.document_service import extract_text_from_pdf
from backend.services.chunking_service import split_text_into_chunks
from backend.services.embedding_service import generate_embeddings
from backend.services.vector_service import store_documents
from backend.models.user import User
from backend.dependencies.auth import get_current_user

from pathlib import Path
import shutil
import uuid

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

UPLOAD_DIR = Path("uploaded_documents")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/upload")
async def upload_document(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )
        
    document_id = str(uuid.uuid4())


    file_path = UPLOAD_DIR / f"{document_id}_{Path(file.filename).name}"

    try:

        # this is basically storing pdf
        # using pymupdf
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        #extract text from the documents

        extracted_pages = extract_text_from_pdf(str(file_path))

        if not extracted_pages:
            raise HTTPException(
                status_code=400,
                detail="No extractable text found in PDF"
            )

        #chunking of the documents
        chunks, pages = split_text_into_chunks(extracted_pages)

        #embedding for the documents
        embeddings=generate_embeddings(chunks)

        metadatas = [
            {
                "document_id": document_id,
                "user_id": str(current_user.id),
                "filename": file.filename,
                "file_path": str(file_path),
                "page": pages[i]
            }
            for i in range(len(chunks))
        ]

        store_documents(
            chunks=chunks,
            embeddings=embeddings,
            metadatas=metadatas
        )

        return {
            "message": "PDF uploaded successfully",
            "filename": file.filename,
            "file_path": str(file_path),
            "total_pages": len(extracted_pages),
            "total_chunks": len(chunks),
            "stored_embeddings": len(embeddings)

        }


    except HTTPException:
        raise

    except Exception as e:
        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {str(e)}"
        )

    finally:
        await file.close()
