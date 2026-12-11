
import chromadb
from pathlib import Path

# Persistent database directory
BASE_DIR = Path(__file__).resolve().parents[2]
CHROMA_PATH = BASE_DIR / "chroma_db"

# Initialize ChromaDB client
client = chromadb.PersistentClient(path=str(CHROMA_PATH))

# Create or get collection
collection = client.get_or_create_collection(
    name="document_collection",
    metadata={"hnsw:space": "cosine"}
)


def store_documents(
    chunks: list[str],
    embeddings: list[list[float]],
    metadatas: list[dict]
):
    if not chunks:
        return

    if not (len(chunks) == len(embeddings) == len(metadatas)):
        raise ValueError("Chunks, embeddings and metadata lengths must match")

    import uuid
    ids = [str(uuid.uuid4()) for _ in chunks]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )


def search_documents(query_embedding: list[float], top_k: int = 3):
    if collection.count() == 0:
        return []

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, collection.count())
    )

    return [
        {
            "text": document,
            "metadata": metadata,
            "distance": distance
        }
        for document, metadata, distance in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        )
    ]

def get_all_documents():
    # Get metadata for all stored chunks.
    results = collection.get(include=["metadatas"])

    documents = {}

    for metadata in results["metadatas"]:

        document_id = metadata.get("document_id")

        if not document_id:
            continue

        if document_id not in documents:
            documents[document_id] = {
                "document_id": document_id,
                "filename": metadata["filename"],
                "total_chunks": 0
            }

        documents[document_id]["total_chunks"] += 1

    return list(documents.values())


def delete_documents(document_id: str):
    # Find all chunks that belong to this document.
    results = collection.get(
        where={"document_id": document_id},
        include=["metadatas"]
    )
    if not results["ids"]:
        return None

    file_path = results["metadatas"][0].get("file_path")

    collection.delete(where={"document_id": document_id})

    if file_path and Path(file_path).exists():
        Path(file_path).unlink()

    return True




