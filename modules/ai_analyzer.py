import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()


def analyze_invoice(
    supplier,
    invoice,
    purchase_order,
    goods_received,
    result,
    historical_memories=None
):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        return "Groq API key not found. Check your .env file."

    client = Groq(api_key=api_key)

    # Prepare historical memory context
    if historical_memories:
        historical_context = "\n".join(
            f"- {memory}" for memory in historical_memories
        )
    else:
        historical_context = (
            "No relevant previous investigations were found."
        )

    prompt = f"""
You are SupplierIQ, an enterprise-grade Accounts
Payable Investigation Agent.

CURRENT INVESTIGATION — VERIFIED INPUTS

CURRENT SUPPLIER NAME: {supplier}

CURRENT INVOICE: {invoice}

CURRENT PURCHASE ORDER: {purchase_order}

CURRENT GOODS RECEIVED NOTE: {goods_received}

RULE-BASED FINDINGS: {result}

HISTORICAL INVESTIGATION MEMORIES:
{historical_context}


STRICT INVESTIGATION RULES:

1. The current supplier is exactly:
   {supplier}

   Always use this supplier name when discussing
   the current investigation.

2. Never describe the current supplier as unknown,
   unspecified, or different from historical suppliers
   when the supplier name is provided above.

3. Clearly distinguish current transaction data
   from historical investigation records.

4. Separate verified current facts, missing information,
   and possible explanations.

5. Never invent missing values.

6. Do not claim a discrepancy is fraud.
   Describe suspicious activity as a hypothesis
   requiring further evidence.

7. Calculate financial exposure transparently.
   Show the calculation and assumptions.

8. All financial amounts are in Indian Rupees (INR).
   Never use dollars.

9. Historical memories are supporting context only.
   Do not treat historical discrepancies as proof
   of a current problem.

10. Only include historical cases that are relevant.
    Do not invent historical dates, amounts or findings.

11. Do not recommend releasing or withholding payment
    as a final decision without checking contractual terms
    and company policy.

12. A human finance professional must make
    the final payment decision.


PRODUCE THIS REPORT:

1. Transaction Summary
2. Verified Financial Discrepancies
3. Missing Information
4. Possible Explanations (Hypotheses)
5. Relevant Historical Investigation Context
6. Financial Risk Assessment (Low, Medium, High)
   with clear justification.
7. Recommended Investigation Steps
8. Evidence Required Before Payment Approval
9. Final Human Review Decision

Be precise, professional and evidence-based.

Never contradict the verified current supplier name.
Never confuse historical cases with the current transaction.
"""

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.1
    )

    return response.choices[0].message.content