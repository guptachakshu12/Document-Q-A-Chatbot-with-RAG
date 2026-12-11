from fastapi import APIRouter, HTTPException

from backend.services.vector_service import (
    get_all_documents,
    delete_documents
)
router=APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

# Get uploaded documents and raising error if not found internal server error.
@router.get("/")
def list_documents():
    try:
        documents = get_all_documents()

        return {
            "total_documents": len(documents),
            "documents": documents
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve documents: {str(e)}"
        )

@router.delete("/{document_id}")
def remove_document(document_id: str):
    try:
        result = delete_documents(document_id)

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
