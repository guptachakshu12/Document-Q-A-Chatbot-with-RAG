
import chromadb
from pathlib import Path
import uuid

BASE_DIR = Path(__file__).resolve().parents[2]
CHROMA_PATH = BASE_DIR / "chroma_db"

client = chromadb.PersistentClient(path=str(CHROMA_PATH))

collection = client.get_or_create_collection(
    name="document_collection",
    metadata={"hnsw:space": "cosine"}
)


# STORE DOCUMENTS
def store_documents(
    chunks: list[str],
    embeddings: list[list[float]],
    metadatas: list[dict]
):
    if not chunks:
        return

    if not (
        len(chunks) == len(embeddings) == len(metadatas)
    ):
        raise ValueError(
            "Chunks, embeddings and metadata lengths must match"
        )

    for metadata in metadatas:
        if not metadata.get("document_id"):
            raise ValueError("document_id missing from metadata")

        if not metadata.get("user_id"):
            raise ValueError("user_id missing from metadata")

    ids = [str(uuid.uuid4()) for _ in chunks]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )


# SEARCH DOCUMENTS
def search_documents(
    query_embedding: list[float],
    top_k: int = 5,
    user_id: str = None
):
    if not user_id:
        raise ValueError(
            "user_id is required for document search"
        )

    # Retrieve only the current user's chunks
    user_documents = collection.get(
        where={"user_id": user_id},
        include=[]
    )

    user_count = len(user_documents["ids"])

    if user_count == 0:
        return []

    # Search only within the current user's documents
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, user_count),
        where={"user_id": user_id},
        include=["documents", "metadatas", "distances"]
    )

    documents = []

    for document, metadata, distance in zip(
        results["documents"][0],
        results["metadatas"][0],
        results["distances"][0]
    ):
        documents.append({
            "text": document,
            "metadata": metadata,
            "distance": distance
        })

    return documents


# GET USER DOCUMENTS
def get_all_documents(user_id: str):

    results = collection.get(
        where={"user_id": user_id},
        include=["metadatas"]
    )

    documents = {}

    for metadata in results["metadatas"]:

        document_id = metadata.get("document_id")

        if not document_id:
            continue

        if document_id not in documents:
            documents[document_id] = {
                "document_id": document_id,
                "filename": metadata.get(
                    "filename", "Unknown"
                ),
                "total_chunks": 0
            }

        documents[document_id]["total_chunks"] += 1

    return list(documents.values())


# DELETE USER DOCUMENT
def delete_documents(document_id: str, user_id: str):

    results = collection.get(
        where={
            "$and": [
                {"document_id": document_id},
                {"user_id": user_id}
            ]
        },
        include=["metadatas"]
    )

    if not results["ids"]:
        return None

    file_path = results["metadatas"][0].get("file_path")

    collection.delete(
        where={
            "$and": [
                {"document_id": document_id},
                {"user_id": user_id}
            ]
        }
    )

    if file_path and Path(file_path).exists():
        Path(file_path).unlink()

    return True


# GET ORIGINAL PDF FILE
def get_document_file_path(
    document_id: str,
    user_id: str
):

    results = collection.get(
        where={
            "$and": [
                {"document_id": document_id},
                {"user_id": user_id}
            ]
        },
        include=["metadatas"]
    )

    if not results["metadatas"]:
        return None

    return results["metadatas"][0].get("file_path")
