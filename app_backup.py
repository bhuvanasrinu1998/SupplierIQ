import streamlit as st

from modules.exception_detector import investigate_invoice
from modules.ai_analyzer import analyze_invoice
from hindsight_memory import (
    store_investigation,
    recall_investigations
)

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

# Dashboard metrics
c1, c2, c3, c4 = st.columns(4)

c1.metric("Total Invoices", "120")
c2.metric("Exceptions", "18")
c3.metric("Pending Reviews", "12")
c4.metric("Resolved Cases", "6")

st.divider()

st.header("Financial Investigation")
st.write("Test a supplier transaction.")

supplier = st.selectbox(
    "Select Supplier",
    ["ABC Metals", "Global Steel Traders", "Prime Components"]
)

invoice_quantity = st.number_input(
    "Invoice Quantity",
    min_value=1,
    value=1000
)

ordered_quantity = st.number_input(
    "Purchase Order Quantity",
    min_value=1,
    value=1000
)

received_quantity = st.number_input(
    "Goods Received Quantity",
    min_value=0,
    value=900
)

unit_price = st.number_input(
    "Invoice Unit Price",
    min_value=0.01,
    value=50.0
)

po_unit_price = st.number_input(
    "Purchase Order Unit Price",
    min_value=0.01,
    value=50.0
)

invoice_amount = st.number_input(
    "Invoice Total Amount",
    min_value=0.0,
    value=50000.0
)

if st.button("Investigate Invoice", type="primary"):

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

    # Step 1: Rule-based investigation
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
    st.subheader("SupplierIQ AI Investigation")

    # Step 2: Retrieve previous investigations
    historical_memories = []

    with st.spinner("Checking previous investigation memories..."):
        try:
            historical_memories = recall_investigations(
                f"Previous invoice investigations for supplier "
                f"{supplier} involving quantity, price, or payment "
                f"discrepancies"
            )

            st.success(
                f"Retrieved {len(historical_memories)} "
                "historical memory record(s)."
            )

        except Exception as error:
            st.warning(
                f"Could not retrieve historical memories: {error}"
            )

    # Step 3: Generate AI investigation report
    with st.spinner("SupplierIQ AI is investigating..."):
        try:
            ai_report = analyze_invoice(
                invoice,
                purchase_order,
                goods_received,
                result,
                historical_memories
            )

            st.markdown(ai_report)

            # Step 4: Store current investigation
            investigation_record = f"""
Supplier: {supplier}

Current Invoice: {invoice}
Purchase Order: {purchase_order}
Goods Received Note: {goods_received}

Rule-Based Findings: {result}

AI Investigation Report:
{ai_report}

Outcome: Pending human finance review.
All amounts are in INR.
"""

            try:
                store_investigation(investigation_record)

                st.success(
                    "Investigation successfully saved to "
                    "SupplierIQ historical memory."
                )

            except Exception as memory_error:
                st.warning(
                    "AI report generated, but memory storage failed: "
                    f"{memory_error}"
                )

        except Exception as error:
            st.error(f"AI analysis failed: {error}")