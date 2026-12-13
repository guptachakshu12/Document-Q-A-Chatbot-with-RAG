
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from backend.routes.upload import router as upload_router
from backend.routes.ask import router as ask_router
from backend.routes.documents import router as documents_router
from backend.routes.chat_history import router as chat_history_router
from backend.routes.auth import router as auth_router
from backend.models import user
from backend.routes import auth


from backend.database.database import engine, Base
from backend.models import chat


# Step 1: Create database tables if they don't exist
Base.metadata.create_all(bind=engine)


# Step 2: Migrate existing messages table
def migrate_chat_history():

    inspector = inspect(engine)

    columns = [
        column["name"]
        for column in inspector.get_columns("messages")
    ]

    # Add message_order to existing database
    if "message_order" not in columns:

        with engine.begin() as connection:

            connection.execute(
                text(
                    "ALTER TABLE messages "
                    "ADD COLUMN message_order INTEGER"
                )
            )

    # Add sources column to existing database
    if "sources" not in columns:

        with engine.begin() as connection:

            connection.execute(
                text(
                    "ALTER TABLE messages "
                    "ADD COLUMN sources JSON"
                )
            )

    # Refresh column list after migrations
    columns = [
        column["name"]
        for column in inspect(engine).get_columns("messages")
    ]

    # Assign sequential order to existing messages
    with engine.begin() as connection:

        existing_messages = connection.execute(
            text("""
                SELECT id, conversation_id
                FROM messages
                WHERE message_order IS NULL
                ORDER BY conversation_id, created_at, id
            """)
        ).fetchall()

        counters = {}

        for message in existing_messages:

            conversation_id = message.conversation_id

            counters[conversation_id] = (
                counters.get(conversation_id, 0) + 1
            )

            connection.execute(
                text("""
                    UPDATE messages
                    SET message_order = :message_order
                    WHERE id = :message_id
                """),
                {
                    "message_order": counters[conversation_id],
                    "message_id": message.id
                }
            )

        # Enforce unique ordering within each conversation
        connection.execute(
            text("""
                CREATE UNIQUE INDEX IF NOT EXISTS
                uq_conversation_message_order
                ON messages (conversation_id, message_order)
            """)
        )


# Run migration before serving requests
migrate_chat_history()


app = FastAPI(
    title="Document Q&A Chatbot",
    description="RAG-based Document Question Answering API",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers
app.include_router(upload_router)
app.include_router(ask_router, tags=["Question Answering"])
app.include_router(documents_router)
app.include_router(chat_history_router)
app.include_router(auth_router)


@app.get("/")
def home():
    return {
        "message": "Document Q&A Chatbot API is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }
