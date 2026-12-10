# Extract text from pdf
import fitz

def extract_text_from_pdf(file_path: str) -> str:
    doc = fitz.open(file_path)

    try:
        extracted_text = ""

        for page in doc:
            page_text = page.get_text()
            extracted_text += page_text + "\n"

        return extracted_text.strip()

    finally:
        doc.close()
