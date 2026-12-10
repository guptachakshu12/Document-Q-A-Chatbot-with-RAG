
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.services.embedding_service import generate_embeddings
from backend.services.vector_service import search_documents
from backend.services.llm_service import generate_answer

router = APIRouter()


class AskRequest(BaseModel):
    question: str


@router.post("/ask")
def ask_question(request: AskRequest):

    try:
        # 1. Get user's question
        question = request.question.strip()

        if not question:
            raise HTTPException(
                status_code=400,
                detail="Question cannot be empty"
            )

        question_embedding = generate_embeddings([question])[0]

        results = search_documents(question_embedding, top_k=3)

        if not results:
            return {
                "question": question,
                "answer": "No uploaded document content found.",
                "sources": []
            }

        context = "\n\n".join(
            result["text"] for result in results
        )

        answer = generate_answer(question, context)

        sources = [
            result["metadata"] for result in results
        ]

        return {
            "question": question,
            "answer": answer,
            "sources": sources
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
