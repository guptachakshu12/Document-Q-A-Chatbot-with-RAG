
import logging

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from sqlalchemy.orm import Session
from sqlalchemy import func

from backend.services.embedding_service import generate_embeddings
from backend.services.vector_service import search_documents
from backend.services.llm_service import generate_answer

from backend.database.database import get_db
from backend.models.chat import Conversation, Message
from backend.models.user import User
from backend.dependencies.auth import get_current_user


logger = logging.getLogger(__name__)

router = APIRouter()


class AskRequest(BaseModel):
    question: str
    conversation_id: Optional[str] = None


@router.post("/ask")
def ask_question(
    request: AskRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    try:
        # 1. Get user's question
        question = request.question.strip()

        if not question:
            raise HTTPException(
                status_code=400,
                detail="Question cannot be empty"
            )

        # 2. Find existing conversation or create a new one
        if request.conversation_id:

            conversation = db.query(Conversation).filter(
                Conversation.id == request.conversation_id,
                Conversation.user_id == current_user.id
            ).first()

            if not conversation:
                raise HTTPException(
                    status_code=404,
                    detail="Conversation not found"
                )

        else:

            conversation = Conversation(
                title=question[:60],
                user_id=current_user.id
            )

            db.add(conversation)
            db.flush()

        # 3. Generate question embedding
        question_embedding = generate_embeddings([question])[0]

        # 4. Search user's documents
        results = search_documents(
            question_embedding,
            top_k=5,
            user_id=str(current_user.id)
        )

        # 5. Generate AI answer
        if not results:

            answer = "I couldn't find relevant information in your uploaded documents."
            sources = []

        else:

            context = "\n\n".join(
                result["text"] for result in results
            )

            answer = generate_answer(question, context)

            sources = [
                result["metadata"] for result in results
            ]

        # 6. Find next message order
        last_order = db.query(
            func.max(Message.message_order)
        ).filter(
            Message.conversation_id == conversation.id
        ).scalar()

        next_order = (last_order or 0) + 1

        # 7. Save user question
        user_message = Message(
            conversation_id=conversation.id,
            message_order=next_order,
            role="user",
            content=question
        )

        # 8. Save AI answer
        ai_message = Message(
            conversation_id=conversation.id,
            message_order=next_order + 1,
            role="assistant",
            content=answer,
            sources=sources
        )

        db.add_all([user_message, ai_message])

        # 9. Commit to SQLite
        db.commit()
        db.refresh(conversation)

        return {
            "conversation_id": conversation.id,
            "question": question,
            "answer": answer,
            "sources": sources
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()

        logger.exception(
            "Error while processing /ask request for user_id=%s",
            current_user.id
        )

        raise HTTPException(
            status_code=500,
            detail="An error occurred while processing your question."
        )
