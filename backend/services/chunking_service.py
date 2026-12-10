
def split_text_into_chunks(
    extracted_pages: list[dict],
    chunk_size: int = 500,
    chunk_overlap: int = 50
):
    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive")

    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("Chunk overlap must be smaller than chunk size")

    chunks = []
    pages = []

    for page_data in extracted_pages:

        text = page_data["text"]

        if not text.strip():
            continue

        words = text.split()
        start = 0

        while start < len(words):
            end = start + chunk_size

            chunk = " ".join(words[start:end])

            chunks.append(chunk)
            pages.append(page_data["page"])

            start += chunk_size - chunk_overlap

    return chunks, pages
