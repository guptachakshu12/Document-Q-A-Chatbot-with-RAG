from google import genai
from backend.core.config import settings

client = genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_answer(question: str, context: str) -> str:

    prompt = f"""
    You are a helpful document question-answering assistant.

    Answer the question using only the provided context.
    Do not make up information.
    If the answer is not available in the context,
    clearly say that the information is not available
    in the uploaded document.

    Context:
    {context}

    Question:
    {question}

    Answer:
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response")

    return response.text