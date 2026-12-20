def investigate_invoice(invoice, purchase_order, goods_received):

    issues = []

    # 1. Check invoice quantity against PO
    if invoice["quantity"] > purchase_order["quantity"]:
        issues.append(
            "Invoice quantity exceeds ordered quantity"
        )

    # 2. Check invoice quantity against GRN
    if invoice["quantity"] > goods_received["quantity"]:
        issues.append(
            "Invoice quantity exceeds goods received"
        )

    # 3. Check invoice price against PO price
    if invoice["unit_price"] != purchase_order["unit_price"]:
        issues.append(
            "Invoice unit price differs from purchase order"
        )

    # 4. Verify invoice total
    expected_amount = (
        invoice["quantity"] * invoice["unit_price"]
    )

    if abs(invoice["amount"] - expected_amount) > 0.01:
        issues.append(
            "Invoice total amount mismatch"
        )

    if issues:
        return {
            "status": "Exception",
            "issues": issues
        }

    return {
        "status": "Matched",
        "issues": ["No discrepancies detected"]
    }