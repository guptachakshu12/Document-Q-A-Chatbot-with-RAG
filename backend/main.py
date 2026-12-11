from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routes.upload import router as upload_router
from backend.routes.ask import router as ask_router
from backend.routes.documents import router as documents_router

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


app.include_router(upload_router)
app.include_router(ask_router, tags=["Question Answering"])
app.include_router(documents_router)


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
