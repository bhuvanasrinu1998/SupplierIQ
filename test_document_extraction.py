import streamlit as st

from modules.document_reader import extract_text_from_pdf
from modules.document_extractor import extract_document_data


st.title("SupplierIQ - Document Extraction Test")

document_type = st.selectbox(
    "Select Document Type",
    [
        "Supplier Invoice",
        "Purchase Order",
        "Goods Received Note"
    ]
)

uploaded_file = st.file_uploader(
    "Upload a PDF document",
    type=["pdf"]
)

if uploaded_file is not None:

    if st.button("Extract Document Information"):

        try:
            with st.spinner("Reading PDF..."):
                document_text = extract_text_from_pdf(
                    uploaded_file
                )

            if document_text.startswith("No readable text"):
                st.warning(document_text)

            else:
                st.success("PDF text extracted successfully!")

                with st.expander("View Extracted PDF Text"):
                    st.text(document_text)

                with st.spinner("AI is extracting financial details..."):
                    extracted_data = extract_document_data(
                        document_text,
                        document_type
                    )

                st.subheader("Extracted Financial Information")

                st.json(extracted_data)

                st.info(
                    "Please verify all extracted values "
                    "against the original document before proceeding."
                )

        except Exception as error:
            st.error(f"Extraction failed: {error}")