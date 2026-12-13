# KnowFlow AI
### AI-Powered Document Question Answering Chatbot using Retrieval-Augmented Generation (RAG)

KnowFlow AI is an intelligent document question-answering application that allows users to upload PDF documents and ask questions about their content using Generative AI and Retrieval-Augmented Generation (RAG).

The application retrieves relevant information from uploaded documents and generates contextual answers using Google's Gemini API. It also provides user authentication, document management, source citations, and persistent chat history.

---

## Features

### 1. Document Management
- Upload PDF documents.
- Extract text from multi-page PDF files.
- Automatically split documents into smaller text chunks.
- Generate embeddings using Sentence Transformers.
- Store document embeddings in ChromaDB.
- View uploaded documents.
- Download and delete documents.
- Retrieve relevant document content for questions.

### 2. AI-Powered Question Answering
- Ask natural-language questions about uploaded documents.
- Retrieve relevant text using semantic similarity search.
- Generate contextual answers using Google Gemini.
- Provide source citations with document names and page references.
- Avoid generating unsupported answers when relevant information is unavailable.

### 3. User Authentication
- User registration and login.
- Password hashing for secure password storage.
- JWT-based authentication.
- Protected API endpoints.
- User-specific document access.
- Separate chat history for individual users.

### 4. Chat History Management
- Create conversations.
- Store user and AI messages.
- Retrieve previous conversations.
- Maintain message order.
- Store source references with messages.
- Delete conversations and associated messages.

### 5. Dashboard
- Modern dashboard interface.
- Document management overview.
- Navigation between dashboard, documents, and AI chat.
- Responsive and interactive user interface.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| Vector Database | ChromaDB |
| Embedding Model | Sentence Transformers (`all-MiniLM-L6-v2`) |
| LLM | Google Gemini API |
| PDF Processing | PyMuPDF |
| Authentication | JWT |
| Password Security | Password Hashing |
| API Documentation | Swagger UI |
| Version Control | Git and GitHub |

---

## System Architecture

KnowFlow AI follows a Retrieval-Augmented Generation (RAG) architecture.

### Document Processing Workflow

1. User uploads a PDF document.
2. FastAPI receives and processes the document.
3. PyMuPDF extracts text from the PDF.
4. Extracted text is divided into smaller chunks.
5. Sentence Transformers generate embeddings for each chunk.
6. Embeddings and metadata are stored in ChromaDB.

### Question Answering Workflow

1. User enters a question through the React frontend.
2. The frontend sends the question to the FastAPI backend.
3. The question is converted into an embedding.
4. ChromaDB retrieves the most relevant document chunks.
5. Retrieved context is passed to the Gemini API.
6. Gemini generates an answer based on the retrieved information.
7. The answer and source references are returned to the frontend.
8. Conversation messages are stored in SQLite.

---

## RAG Pipeline

```text
          PDF Upload
              |
              v
       PDF Text Extraction
              |
              v
        Text Chunking
         (500 / 50)
              |
              v
       Embedding Generation
      Sentence Transformers
              |
              v
          ChromaDB
       Vector Storage
              |
              |
       User Question
              |
              v
       Question Embedding
              |
              v
      Similarity Search
              |
              v
       Relevant Chunks
              |
              v
        Gemini API
              |
              v
       Generated Answer
              |
              v
      Answer + Sources
```

---

## Project Structure

```text
Document-Q-A-Chatbot-with-RAG/
│
├── backend/
│   ├── core/
│   │   └── security.py
│   │
│   ├── database/
│   │   └── database.py
│   │
│   ├── dependencies/
│   │   └── auth.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   └── chat.py
│   │
│   ├── routes/
│   │   ├── auth.py
│   │   ├── upload.py
│   │   ├── documents.py
│   │   ├── ask.py
│   │   └── chat_history.py
│   │
│   ├── services/
│   │   ├── pdf_service.py
│   │   ├── chunking_service.py
│   │   ├── embedding_service.py
│   │   ├── vector_service.py
│   │   └── llm_service.py
│   │
│   └── main.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── index.html
│
├── uploaded_documents/
├── chroma_db/
├── migrate_chat_history.py
├── .env.example
├── .gitignore
└── README.md
```

*Note: The structure above represents the main application files. Some generated directories and supporting files may be omitted.*

---

## Installation and Setup

### Prerequisites

Make sure the following are installed:

- Python 3.10 or later
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/guptachakshu12/Document-Q-A-Chatbot-with-RAG.git
```

Navigate to the project directory:

```bash
cd Document-Q-A-Chatbot-with-RAG
```

### 2. Backend Setup

Create a virtual environment:

```bash
python -m venv backend/venv
```

Activate the virtual environment on Windows:

```bash
backend\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Environment Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

Configure the required environment variables:

```env
GEMINI_API_KEY=your_gemini_api_key

SECRET_KEY=your_secure_random_secret_key
ALGORITHM=HS256

EMBEDDING_MODEL=all-MiniLM-L6-v2

CHUNK_SIZE=500
CHUNK_OVERLAP=50

TOP_K=4
```

Replace the placeholder values with your actual credentials and configuration.

**Important:** Never commit your `.env` file or expose API keys and secret keys in the repository.

### 4. Start the Backend Server

From the project root, run:

```bash
uvicorn backend.main:app --reload
```

Backend server:

```text
http://127.0.0.1:8000
```

Swagger API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

---

## API Endpoints

The backend provides REST APIs through FastAPI.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API root |
| GET | `/health` | Health check |
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate user |
| POST | `/documents/upload` | Upload a PDF |
| GET | `/documents/` | Retrieve user documents |
| DELETE | `/documents/{document_id}` | Delete a document |
| GET | `/documents/{document_id}/file` | View or download document |
| POST | `/ask` | Ask questions about documents |
| GET | `/chat-history/conversations` | Retrieve conversations |
| POST | `/chat-history/conversations` | Create a conversation |
| GET | `/chat-history/conversations/{conversation_id}` | Retrieve conversation messages |
| DELETE | `/chat-history/conversations/{conversation_id}` | Delete a conversation |

*Authentication-protected endpoints require a valid JWT access token. Consult the Swagger documentation for the exact request and response schemas.*

---

## Database Design

KnowFlow AI uses SQLite and ChromaDB for different purposes.

### SQLite

SQLite stores structured application data:

- User accounts
- User information
- Conversation records
- Chat messages
- Message ordering
- Source references

### ChromaDB

ChromaDB stores vector representations of document chunks and their associated metadata.

It supports semantic similarity search to retrieve relevant document content.

---

## Authentication and Security

The application implements JWT-based authentication.

Key security features include:

- Password hashing before database storage.
- JWT token generation after successful login.
- Token verification through FastAPI dependencies.
- Protected endpoints using authentication.
- User-specific document and conversation access.
- Environment-based secret configuration.

Each authenticated user can access their own documents and chat history.

---

## Configuration

The application supports configurable RAG parameters:

| Parameter | Description |
|---|---|
| `CHUNK_SIZE` | Number of words in each document chunk |
| `CHUNK_OVERLAP` | Overlapping words between consecutive chunks |
| `TOP_K` | Number of relevant chunks retrieved |
| `EMBEDDING_MODEL` | Sentence Transformer embedding model |
| `GEMINI_API_KEY` | Google Gemini API credential |

---

## Future Improvements

- Support for DOCX and TXT documents.
- Streaming AI responses.
- Advanced document filtering and search.
- Improved document preview functionality.
- Conversation export.
- Enhanced error handling and monitoring.
- Deployment using cloud infrastructure.
- Automated backend and frontend testing.

---

## Author

**Chakshu Gupta**

GitHub: [@guptachakshu12](https://github.com/guptachakshu12)

Project Repository: [Document-Q-A-Chatbot-with-RAG](https://github.com/guptachakshu12/Document-Q-A-Chatbot-with-RAG)

---

## License

This project is developed for educational and learning purposes.

---

**KnowFlow AI | Making document understanding smarter with Generative AI and RAG.**
