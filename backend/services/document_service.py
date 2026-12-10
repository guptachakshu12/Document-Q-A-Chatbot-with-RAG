import fitz

def extract_text_from_pdf(file_path: str):
    doc = fitz.open(file_path)

    try:
        extracted_pages = []

        for page_number, page in enumerate(doc, start=1):
            page_text = page.get_text()

            if page_text.strip():
                extracted_pages.append({
                    "text": page_text,
                    "page": page_number
                })

        return extracted_pages

    finally:
        doc.close()