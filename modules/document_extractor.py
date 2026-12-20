import os
import json
from dotenv import load_dotenv
from groq import Groq

load_dotenv()


def extract_document_data(document_text, document_type):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError("Groq API key not found.")

    client = Groq(api_key=api_key)

    prompt = f"""
You are SupplierIQ, an intelligent financial document
extraction assistant.

Extract information from this {document_type}.

DOCUMENT TEXT:
{document_text}

Extract these fields wherever available:

- supplier_name
- document_number
- document_date
- purchase_order_number
- quantity
- unit_price
- total_amount
- currency
- description

IMPORTANT RULES:

1. Use only information present in the document.
2. Never invent missing values.
3. Use null for information that is not available.
4. Preserve the original numeric values.
5. Return valid JSON only.
6. Do not include explanations outside the JSON.

Return this JSON structure:

{{
    "supplier_name": null,
    "document_number": null,
    "document_date": null,
    "purchase_order_number": null,
    "quantity": null,
    "unit_price": null,
    "total_amount": null,
    "currency": null,
    "description": null
}}
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0
    )

    response_text = response.choices[0].message.content.strip()

    # Remove Markdown code fences if returned
    if response_text.startswith("```"):
        response_text = response_text.split("\n", 1)[1]
        response_text = response_text.rsplit("```", 1)[0]

    try:
        extracted_data = json.loads(response_text)
    except json.JSONDecodeError:
        raise ValueError(
            "AI returned invalid JSON. Please try again."
        )

    return extracted_data