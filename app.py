import streamlit as st

from modules.exception_detector import investigate_invoice
from modules.ai_analyzer import analyze_invoice
from modules.document_reader import extract_text_from_pdf
from modules.document_extractor import extract_document_data

from hindsight_memory import (
    store_investigation,
    recall_investigations,
    find_duplicate_invoice
)


# --------------------------------
# PAGE CONFIGURATION
# --------------------------------

st.set_page_config(
    page_title="SupplierIQ",
    page_icon="📊",
    layout="wide"
)

st.title("SupplierIQ")
st.subheader("AI-Powered Accounts Payable Intelligence")

st.write(
    "Intelligent financial exception detection "
    "and supplier investigation."
)


# --------------------------------
# DASHBOARD METRICS
# --------------------------------

c1, c2, c3, c4 = st.columns(4)

c1.metric("Total Invoices", "120")
c2.metric("Exceptions", "18")
c3.metric("Pending Reviews", "12")
c4.metric("Resolved Cases", "6")

st.caption(
    "Dashboard figures are demonstration values, "
    "not live production statistics."
)

st.divider()


# --------------------------------
# NUMBER CONVERSION
# --------------------------------

def to_number(value, field_name):

    if value is None or str(value).strip() == "":
        raise ValueError(
            f"{field_name} is missing from the document."
        )

    try:
        return float(
            str(value).replace(",", "").replace("₹", "").strip()
        )

    except ValueError:
        raise ValueError(
            f"Could not read {field_name}: {value}"
        )


# --------------------------------
# DOCUMENT VALIDATION
# --------------------------------

def validate_documents(invoice_data, po_data, grn_data):

    errors = []

    suppliers = [
        invoice_data.get("supplier_name"),
        po_data.get("supplier_name"),
        grn_data.get("supplier_name")
    ]

    if all(suppliers):

        normalized = [
            name.strip().lower()
            for name in suppliers
        ]

        if len(set(normalized)) != 1:
            errors.append(
                "Supplier names do not match across documents."
            )

    invoice_po = invoice_data.get("purchase_order_number")
    po_number = po_data.get("document_number")
    grn_po = grn_data.get("purchase_order_number")

    if invoice_po and po_number:

        if invoice_po.strip().lower() != po_number.strip().lower():
            errors.append(
                "Invoice PO number does not match the Purchase Order."
            )

    if grn_po and po_number:

        if grn_po.strip().lower() != po_number.strip().lower():
            errors.append(
                "GRN PO number does not match the Purchase Order."
            )

    currencies = [
        invoice_data.get("currency"),
        po_data.get("currency"),
        grn_data.get("currency")
    ]

    available_currencies = [
        currency.strip().upper()
        for currency in currencies
        if currency
    ]

    if len(set(available_currencies)) > 1:

        errors.append(
            "Currencies do not match across documents."
        )

    return errors


# --------------------------------
# DUPLICATE INVOICE CHECK
# --------------------------------

def check_duplicate_invoice(supplier, invoice_number):

    if not invoice_number:
        st.warning(
            "Invoice number is missing. "
            "Duplicate detection cannot be performed."
        )
        return False

    st.subheader("Duplicate Invoice Verification")

    with st.spinner(
        "Checking previous invoices for possible duplicates..."
    ):

        try:

            duplicate = find_duplicate_invoice(
                supplier,
                invoice_number
            )

        except Exception as error:

            st.error(
                "Duplicate verification could not be completed."
            )

            st.error(
                f"Technical details: {error}"
            )

            st.warning(
                "For safety, this investigation has been stopped. "
                "Please check the memory connection and try again."
            )

            return True

    if duplicate:

        st.error("⚠️ Possible Duplicate Invoice Detected")

        st.write(
            "**Supplier:**",
            duplicate.get("supplier", supplier)
        )

        st.write(
            "**Invoice Number:**",
            duplicate.get("invoice_number", invoice_number)
        )

        st.write(
            "**Previous Case ID:**",
            duplicate.get("case_id", "Not available")
        )

        if duplicate.get("invoice_date"):

            st.write(
                "**Previous Invoice Date:**",
                duplicate.get("invoice_date")
            )

        st.write(
            "**Detection Source:**",
            duplicate.get("source", "Historical memory")
        )

        st.warning(
            "An exact supplier and invoice-number match was found. "
            "This is a possible duplicate, not proof of fraud. "
            "Please ask the finance team to review the earlier case."
        )

        return True

    st.success(
        "No exact supplier and invoice-number match was found."
    )

    return False


# --------------------------------
# MAIN INVESTIGATION FUNCTION
# --------------------------------

def run_investigation(
    supplier,
    invoice,
    purchase_order,
    goods_received,
    invoice_number=None,
    invoice_date=None
):

    # STEP 1: DUPLICATE INVOICE CHECK

    if check_duplicate_invoice(
        supplier,
        invoice_number
    ):

        st.stop()

    st.divider()

    # STEP 2: RULE-BASED INVESTIGATION

    result = investigate_invoice(
        invoice,
        purchase_order,
        goods_received
    )

    st.subheader("Investigation Results")

    st.write("Supplier:", supplier)

    if result["status"] == "Exception":

        st.error("Financial Exception Detected")

        for issue in result["issues"]:
            st.write("⚠️", issue)

    else:

        st.success("No discrepancies detected")

        for issue in result["issues"]:
            st.write("✅", issue)

    st.divider()

    # STEP 3: HISTORICAL MEMORY RETRIEVAL

    st.subheader("SupplierIQ AI Investigation")

    historical_memories = []

    with st.spinner("Checking previous investigations..."):

        try:

            historical_memories = recall_investigations(
                f"Previous invoice investigations for supplier {supplier}",
                supplier=supplier,
                max_records=5
            )

            st.success(
                f"Retrieved {len(historical_memories)} "
                "historical memory record(s)."
            )

        except Exception as error:

            st.warning(
                f"Historical memory retrieval failed: {error}"
            )

    # STEP 4: AI INVESTIGATION

    with st.spinner("SupplierIQ AI is investigating..."):

        ai_report = analyze_invoice(
            supplier,
            invoice,
            purchase_order,
            goods_received,
            result,
            historical_memories
        )

        st.markdown(ai_report)

    # STEP 5: STRUCTURED MEMORY STORAGE

    investigation_record = {

        "supplier": supplier,

        "invoice_number": invoice_number,

        "invoice_date": invoice_date,

        "invoice_quantity": invoice["quantity"],

        "invoice_unit_price": invoice["unit_price"],

        "invoice_amount": invoice["amount"],

        "ordered_quantity": purchase_order["quantity"],

        "purchase_order_unit_price": purchase_order["unit_price"],

        "received_quantity": goods_received["quantity"],

        "rule_based_status": result["status"],

        "rule_based_findings": result["issues"],

        "ai_report": ai_report,

        "outcome": "Pending human finance review",

        "currency": "INR"
    }

    try:

        case_id = store_investigation(
            investigation_record
        )

        st.success(
            f"Investigation saved successfully. Case ID: {case_id}"
        )

    except Exception as error:

        st.warning(
            f"Memory storage failed: {error}"
        )


# --------------------------------
# TWO INVESTIGATION MODES
# --------------------------------

upload_tab, manual_tab = st.tabs(
    ["📄 Upload Documents", "✍️ Manual Entry"]
)


# ================================================
# DOCUMENT UPLOAD MODE
# ================================================

with upload_tab:

    st.header("Upload Financial Documents")

    st.write(
        "Upload the supplier invoice, purchase order "
        "and goods received note as PDF files."
    )

    invoice_file = st.file_uploader(
        "Supplier Invoice PDF",
        type=["pdf"],
        key="invoice_pdf"
    )

    po_file = st.file_uploader(
        "Purchase Order PDF",
        type=["pdf"],
        key="po_pdf"
    )

    grn_file = st.file_uploader(
        "Goods Received Note PDF",
        type=["pdf"],
        key="grn_pdf"
    )

    # DOCUMENT EXTRACTION

    if st.button(
        "Extract Document Information",
        key="extract_docs"
    ):

        if not invoice_file or not po_file or not grn_file:

            st.error(
                "Please upload all three PDF documents."
            )

        else:

            try:

                with st.spinner(
                    "Reading and extracting documents..."
                ):

                    invoice_text = extract_text_from_pdf(
                        invoice_file
                    )

                    po_text = extract_text_from_pdf(
                        po_file
                    )

                    grn_text = extract_text_from_pdf(
                        grn_file
                    )

                    if any(
                        text.startswith("No readable text")
                        for text in [
                            invoice_text,
                            po_text,
                            grn_text
                        ]
                    ):

                        raise ValueError(
                            "At least one PDF has no extractable text. "
                            "Scanned PDF OCR is not implemented yet."
                        )

                    invoice_data = extract_document_data(
                        invoice_text,
                        "Supplier Invoice"
                    )

                    po_data = extract_document_data(
                        po_text,
                        "Purchase Order"
                    )

                    grn_data = extract_document_data(
                        grn_text,
                        "Goods Received Note"
                    )

                    st.session_state["pending_documents"] = {

                        "invoice": invoice_data,

                        "po": po_data,

                        "grn": grn_data
                    }

                st.success(
                    "All three documents extracted successfully."
                )

            except Exception as error:

                st.error(
                    f"Document extraction failed: {error}"
                )

    # SHOW EXTRACTED INFORMATION

    if "pending_documents" in st.session_state:

        documents = st.session_state["pending_documents"]

        st.subheader("Review Extracted Information")

        st.write("**Supplier Invoice**")
        st.json(documents["invoice"])

        st.write("**Purchase Order**")
        st.json(documents["po"])

        st.write("**Goods Received Note**")
        st.json(documents["grn"])

        st.warning(
            "Check these values against the original PDFs. "
            "Do not proceed with missing or incorrect values."
        )

        verified = st.checkbox(
            "I have checked the extracted information "
            "against all three original documents."
        )

        # RUN INVESTIGATION

        if st.button(
            "Run SupplierIQ Investigation",
            type="primary",
            disabled=not verified
        ):

            try:

                invoice_data = documents["invoice"]

                po_data = documents["po"]

                grn_data = documents["grn"]

                # VALIDATE DOCUMENTS

                validation_errors = validate_documents(
                    invoice_data,
                    po_data,
                    grn_data
                )

                if validation_errors:

                    for error in validation_errors:
                        st.error(error)

                    st.stop()

                # GET SUPPLIER

                supplier = invoice_data.get("supplier_name")

                if not supplier:

                    raise ValueError(
                        "Supplier name is missing from the invoice."
                    )

                # INVOICE INFORMATION

                invoice = {

                    "quantity": to_number(
                        invoice_data.get("quantity"),
                        "Invoice quantity"
                    ),

                    "unit_price": to_number(
                        invoice_data.get("unit_price"),
                        "Invoice unit price"
                    ),

                    "amount": to_number(
                        invoice_data.get("total_amount"),
                        "Invoice total"
                    )
                }

                # PURCHASE ORDER INFORMATION

                purchase_order = {

                    "quantity": to_number(
                        po_data.get("quantity"),
                        "PO quantity"
                    ),

                    "unit_price": to_number(
                        po_data.get("unit_price"),
                        "PO unit price"
                    )
                }

                # GOODS RECEIVED INFORMATION

                goods_received = {

                    "quantity": to_number(
                        grn_data.get("quantity"),
                        "GRN quantity"
                    )
                }

                # INVOICE IDENTIFIERS

                invoice_number = invoice_data.get(
                    "document_number"
                )

                invoice_date = invoice_data.get(
                    "document_date"
                )

                # RUN INVESTIGATION

                run_investigation(
                    supplier,
                    invoice,
                    purchase_order,
                    goods_received,
                    invoice_number=invoice_number,
                    invoice_date=invoice_date
                )

            except Exception as error:

                st.error(
                    f"Investigation failed: {error}"
                )


# ================================================
# MANUAL ENTRY MODE
# ================================================

with manual_tab:

    st.header("Manual Financial Investigation")

    # SUPPLIER

    supplier = st.selectbox(
        "Select Supplier",
        [
            "ABC Metals",
            "Global Steel Traders",
            "Prime Components"
        ],
        key="manual_supplier"
    )

    # INVOICE IDENTIFIERS

    invoice_number = st.text_input(
        "Invoice Number",
        placeholder="Example: INV-2026-1042",
        key="manual_invoice_number"
    )

    invoice_date = st.text_input(
        "Invoice Date",
        placeholder="Example: 20-12-2026",
        key="manual_invoice_date"
    )

    # QUANTITIES

    invoice_quantity = st.number_input(
        "Invoice Quantity",
        min_value=1,
        value=1000,
        key="manual_invoice_qty"
    )

    ordered_quantity = st.number_input(
        "Purchase Order Quantity",
        min_value=1,
        value=1000,
        key="manual_po_qty"
    )

    received_quantity = st.number_input(
        "Goods Received Quantity",
        min_value=0,
        value=900,
        key="manual_grn_qty"
    )

    # PRICES

    unit_price = st.number_input(
        "Invoice Unit Price",
        min_value=0.01,
        value=50.0,
        key="manual_unit_price"
    )

    po_unit_price = st.number_input(
        "Purchase Order Unit Price",
        min_value=0.01,
        value=50.0,
        key="manual_po_price"
    )

    # TOTAL AMOUNT

    invoice_amount = st.number_input(
        "Invoice Total Amount",
        min_value=0.0,
        value=50000.0,
        key="manual_amount"
    )

    # RUN MANUAL INVESTIGATION

    if st.button(
        "Investigate Invoice",
        type="primary",
        key="manual_investigate"
    ):

        invoice = {

            "quantity": invoice_quantity,

            "unit_price": unit_price,

            "amount": invoice_amount
        }

        purchase_order = {

            "quantity": ordered_quantity,

            "unit_price": po_unit_price
        }

        goods_received = {

            "quantity": received_quantity
        }

        try:

            run_investigation(
                supplier,
                invoice,
                purchase_order,
                goods_received,
                invoice_number=invoice_number.strip() or None,
                invoice_date=invoice_date.strip() or None
            )

        except Exception as error:

            st.error(
                f"Investigation failed: {error}"
            )