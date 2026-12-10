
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

    ids = [f"chunk_{i}" for i in range(collection.count(),
                                        collection.count() + len(chunks))]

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


def delete_documents(document_name: str):
    collection.delete(
        where={"filename": document_name}
    )
