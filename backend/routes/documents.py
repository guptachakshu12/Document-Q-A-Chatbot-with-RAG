
from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import FileResponse
from pathlib import Path

from backend.services.vector_service import (
    get_all_documents,
    delete_documents,
    get_document_file_path
)

from backend.models.user import User
from backend.dependencies.auth import get_current_user

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


# GET USER'S DOCUMENTS
@router.get("/")
def list_documents(
    current_user: User = Depends(get_current_user)
):
    try:
        documents = get_all_documents(str(current_user.id))

        return {
            "total_documents": len(documents),
            "documents": documents
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve documents: {str(e)}"
        )


# VIEW USER'S PDF
@router.get("/{document_id}/file")
def view_document(
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    try:
        file_path = get_document_file_path(
            document_id,
            str(current_user.id)
        )

        if not file_path or not Path(file_path).is_file():
            raise HTTPException(
                status_code=404,
                detail="PDF file not found"
            )

        return FileResponse(
            path=file_path,
            media_type="application/pdf",
            filename=Path(file_path).name,
            content_disposition_type="inline"
        )

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# DELETE USER'S DOCUMENT
@router.delete("/{document_id}")
def remove_document(
    document_id: str,
    current_user: User = Depends(get_current_user)
):
    try:
        result = delete_documents(
            document_id,
            str(current_user.id)
        )

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found"
            )

        return {
            "message": "Document deleted successfully",
            "document_id": document_id
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to delete document: {str(e)}"
        )
