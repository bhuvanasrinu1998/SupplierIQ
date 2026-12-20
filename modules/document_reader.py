from pypdf import PdfReader


def extract_text_from_pdf(uploaded_file):
    """
    Extract text from an uploaded PDF document.
    """

    try:
        reader = PdfReader(uploaded_file)

        extracted_text = []

        for page_number, page in enumerate(reader.pages, start=1):
            text = page.extract_text()

            if text:
                extracted_text.append(
                    f"Page {page_number}:\n{text}"
                )

        if not extracted_text:
            return (
                "No readable text found. "
                "This PDF may be scanned and require OCR."
            )

        return "\n\n".join(extracted_text)

    except Exception as error:
        raise ValueError(
            f"Could not read PDF: {error}"
        )