from hindsight_memory import (
    store_investigation,
    recall_investigations
)

print("Testing Hindsight connection...")

try:
    # Save a sample investigation
    store_investigation(
        "Supplier ABC Metals: Invoice quantity was 1000, "
        "purchase order quantity was 1000, and goods "
        "received quantity was 900. The invoice quantity "
        "exceeded the received quantity."
    )

    print("Investigation stored successfully!")

    # Retrieve the investigation
    memories = recall_investigations(
        "What happened in the ABC Metals quantity mismatch?"
    )

    print("\nRecalled memories:")

    if memories:
        for memory in memories:
            print("-", memory)
    else:
        print("No memories returned yet. Processing may take time.")

except Exception as error:
    print("Hindsight test failed:")
    print(error)