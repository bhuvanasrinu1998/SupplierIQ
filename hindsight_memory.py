import os
import json
import uuid
import hashlib

from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = "supplieriq_memory"

PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
MEMORY_DIR = os.path.join(PROJECT_DIR, "memory")
INVOICE_INDEX_PATH = os.path.join(
    MEMORY_DIR,
    "invoice_index.json"
)


def normalize_identifier(value):
    """Normalize supplier and invoice identifiers."""
    return " ".join(
        str(value or "").strip().lower().split()
    )


def load_invoice_index():
    """Load the local invoice index."""

    os.makedirs(MEMORY_DIR, exist_ok=True)

    if not os.path.exists(INVOICE_INDEX_PATH):
        return {}

    try:
        with open(
            INVOICE_INDEX_PATH,
            "r",
            encoding="utf-8"
        ) as file:

            data = json.load(file)

            return data if isinstance(data, dict) else {}

    except (json.JSONDecodeError, OSError):
        return {}


def save_invoice_index(index):
    """Save the invoice index safely."""

    os.makedirs(MEMORY_DIR, exist_ok=True)

    temporary_path = INVOICE_INDEX_PATH + ".tmp"

    with open(
        temporary_path,
        "w",
        encoding="utf-8"
    ) as file:

        json.dump(
            index,
            file,
            ensure_ascii=False,
            indent=2
        )

    os.replace(
        temporary_path,
        INVOICE_INDEX_PATH
    )


def get_hindsight_client():
    """Connect to Hindsight Cloud."""

    api_key = os.getenv("HINDSIGHT_API_KEY")

    base_url = os.getenv(
        "HINDSIGHT_BASE_URL",
        "https://api.hindsight.ai"
    )

    if not api_key:
        raise ValueError(
            "Hindsight API key not found."
        )

    return Hindsight(
        base_url=base_url,
        api_key=api_key
    )


def find_duplicate_invoice(supplier, invoice_number):
    """
    Find an exact supplier and invoice-number match.

    Checks the local index first.
    If not found, searches Hindsight historical memory.
    """

    normalized_supplier = normalize_identifier(
        supplier
    )

    normalized_invoice = normalize_identifier(
        invoice_number
    )

    if not normalized_supplier or not normalized_invoice:
        return None

    index = load_invoice_index()

    index_key = (
        f"{normalized_supplier}|{normalized_invoice}"
    )

    # Check local index first
    if index_key in index:
        return index[index_key]

    # Search older Hindsight records
    client = get_hindsight_client()

    try:

        result = client.recall(
            bank_id=BANK_ID,
            query=(
                "Find an individual previously investigated "
                f"invoice for supplier {supplier} "
                f"with invoice number {invoice_number}. "
                "Return matching structured records."
            ),
            max_tokens=2500,
            budget="mid"
        )

        for memory in result.results:

            try:
                record = json.loads(
                    memory.text.strip()
                )

            except (
                json.JSONDecodeError,
                TypeError,
                AttributeError
            ):
                continue

            if not isinstance(record, dict):
                continue

            record_supplier = normalize_identifier(
                record.get("supplier")
            )

            record_invoice = normalize_identifier(
                record.get("invoice_number")
            )

            if (
                record_supplier == normalized_supplier
                and record_invoice == normalized_invoice
            ):

                return {
                    "case_id": record.get(
                        "case_id",
                        "Previously stored record"
                    ),
                    "supplier": record.get(
                        "supplier",
                        supplier
                    ),
                    "invoice_number": record.get(
                        "invoice_number",
                        invoice_number
                    ),
                    "invoice_date": record.get(
                        "invoice_date"
                    ),
                    "source": "Hindsight historical memory"
                }

        return None

    finally:
        client.close()


def create_case_id(record):
    """
    Create a repeatable case ID using supplier
    and invoice number.
    """

    if isinstance(record, dict):

        supplier = normalize_identifier(
            record.get("supplier")
        )

        invoice_number = normalize_identifier(
            record.get("invoice_number")
        )

        if supplier and invoice_number:

            unique_value = (
                f"{supplier}|{invoice_number}"
            )

            return hashlib.sha256(
                unique_value.encode("utf-8")
            ).hexdigest()[:16]

    return str(uuid.uuid4())


def store_investigation(content):
    """Store investigation in Hindsight and local index."""

    client = get_hindsight_client()

    try:

        if isinstance(content, dict):

            record = content.copy()

            record.setdefault(
                "case_id",
                create_case_id(record)
            )

            record.setdefault(
                "record_type",
                "individual_investigation"
            )

            record.setdefault(
                "evidence_status",
                "pending_human_review"
            )

            memory_content = json.dumps(
                record,
                ensure_ascii=False,
                indent=2
            )

        else:

            # Backward compatibility
            record = {
                "case_id": create_case_id({}),
                "record_type": "legacy_investigation",
                "evidence_status": "pending_human_review",
                "content": str(content)
            }

            memory_content = json.dumps(
                record,
                ensure_ascii=False,
                indent=2
            )

        # Store in Hindsight Cloud
        client.retain(
            bank_id=BANK_ID,
            content=memory_content,
            context=(
                "SupplierIQ structured invoice investigation"
            )
        )

        # Update local duplicate lookup index
        if isinstance(content, dict):

            supplier_key = normalize_identifier(
                record.get("supplier")
            )

            invoice_key = normalize_identifier(
                record.get("invoice_number")
            )

            if supplier_key and invoice_key:

                index = load_invoice_index()

                index_key = (
                    f"{supplier_key}|{invoice_key}"
                )

                index[index_key] = {
                    "case_id": record["case_id"],
                    "supplier": record.get("supplier"),
                    "invoice_number": record.get(
                        "invoice_number"
                    ),
                    "invoice_date": record.get(
                        "invoice_date"
                    ),
                    "source": "Local persistent invoice index"
                }

                save_invoice_index(index)

        return record["case_id"]

    finally:
        client.close()


def recall_investigations(
    query,
    supplier=None,
    max_records=5
):
    """Retrieve relevant historical investigations."""

    client = get_hindsight_client()

    try:

        result = client.recall(
            bank_id=BANK_ID,
            query=query,
            max_tokens=1500,
            budget="mid"
        )

        memories = []

        seen_case_ids = set()
        seen_content = set()

        for memory in result.results:

            memory_text = memory.text.strip()

            if not memory_text:
                continue

            # Parse structured memory
            try:

                record = json.loads(
                    memory_text
                )

            except (
                json.JSONDecodeError,
                TypeError
            ):

                record = None

            # Filter by supplier
            if supplier:

                if record and isinstance(record, dict):

                    record_supplier = normalize_identifier(
                        record.get("supplier")
                    )

                    if (
                        record_supplier
                        != normalize_identifier(supplier)
                    ):
                        continue

                else:

                    if (
                        supplier.lower()
                        not in memory_text.lower()
                    ):
                        continue

            # Avoid duplicate case IDs
            if record and isinstance(record, dict):

                case_id = record.get("case_id")

                if case_id:

                    if case_id in seen_case_ids:
                        continue

                    seen_case_ids.add(case_id)

            # Avoid exact duplicate content
            normalized_text = " ".join(
                memory_text.lower().split()
            )

            if normalized_text in seen_content:
                continue

            seen_content.add(
                normalized_text
            )

            # Exclude general summaries
            if record and isinstance(record, dict):

                record_type = record.get(
                    "record_type"
                )

                if record_type not in [
                    "individual_investigation",
                    "legacy_investigation"
                ]:
                    continue

            memories.append(
                memory_text
            )

            if len(memories) >= max_records:
                break

        return memories

    finally:
        client.close()