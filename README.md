# 🧠 KnowFlow AI

**AI-Powered Document Question Answering Chatbot using Retrieval-Augmented Generation (RAG)**

KnowFlow AI is an intelligent document question-answering application that allows users to upload PDF documents and ask questions about their content using Generative AI and Retrieval-Augmented Generation (RAG).

The application retrieves relevant information from uploaded documents and generates contextual answers using Google's Gemini API. It also provides user authentication, document management, source citations, and persistent chat history.

## 🚀 Features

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

## 📸 Screenshots

### 1. Login Page
<img width="1917" height="917" alt="Screenshot 2026-12-14 022522" src="https://github.com/user-attachments/assets/e534c969-9b55-4a03-acac-0b3d8bcfcbc0" />

### 2. Registration Page
<img width="1917" height="922" alt="Screenshot 2026-12-14 022635" src="https://github.com/user-attachments/assets/8eade998-8c75-416c-ac14-a8dabf699486" />

### 3. Dashboard
<img width="1910" height="927" alt="Screenshot 2026-12-14 022550" src="https://github.com/user-attachments/assets/2e809b2b-af0a-4454-b860-89ab6767e71f" />

### 4. Document Management
<img width="1917" height="917" alt="Screenshot 2026-12-14 022602" src="https://github.com/user-attachments/assets/e1eaf786-7325-4745-97c9-d4b7a2299d31" />

### 5. AI Chat Interface
<img width="1917" height="915" alt="Screenshot 2026-12-14 022615" src="https://github.com/user-attachments/assets/9f1aa1f7-de28-42bc-a7b9-e787a7f69ee6" />

### 6. Source Citations
<img width="1912" height="936" alt="Screenshot 2026-12-14 022719" src="https://github.com/user-attachments/assets/35ae57c5-0b9d-45c7-b15c-6734b22f71b5" />

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | CSS |
| Backend | Python, FastAPI |
| Database | SQLite |
| Vector Database | ChromaDB |
| Embedding Model | Sentence Transformers (all-MiniLM-L6-v2) |
| LLM | Google Gemini API |
| PDF Processing | PyMuPDF |
| Authentication | JWT |
| Password Security | Password Hashing |
| API Documentation | Swagger UI |
| Version Control | Git and GitHub |

## 🏗️ System Architecture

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

## 🔄 RAG Pipeline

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

## 📂 Project Structure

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
├── screenshots/
├── .env.example
├── .gitignore
└── README.md
```

*Note: The structure above represents the main application files. Some generated directories and supporting files may be omitted.*

## ⚙️ Installation and Setup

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

**Important:** Never commit your `.env` file
