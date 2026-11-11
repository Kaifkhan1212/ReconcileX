import csv
import json
from datetime import date, timedelta
from pathlib import Path

BASE_DATE = date(2026, 10, 1)

def generate_500_dataset():
    internal_rows = []
    bank_rows = []
    expected_counts = {}

    txn_seq = 1
    bnk_seq = 1

    # 1. EXACT_MATCH (300 pairs)
    for i in range(300):
        ref = f"PAY-EXACT-{i:04d}"
        stl = f"STL-EXACT-{i:04d}"
        amt = f"{150.00 + (i % 200) + 0.50:.2f}"
        d = BASE_DATE + timedelta(days=(i % 25))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Checkout Order #{i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Settlement credit order {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["EXACT_MATCH"] = 300

    # 2. INTERNAL_DUPLICATE (10 groups: 20 internal, 10 bank)
    # Lower transaction_id exact matches bank; higher transaction_id is duplicate
    for i in range(10):
        ref = f"PAY-INTDUP-{i:04d}"
        stl = f"STL-INTDUP-{i:04d}"
        amt = f"{120.00 + (i * 15):.2f}"
        d = BASE_DATE + timedelta(days=(i % 15))
        # Primary
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Original checkout payment order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        # Duplicate
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Duplicate gateway retry order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        # Bank row matches primary
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Payout settlement credit order {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["INTERNAL_DUPLICATE_DETECTED"] = 10
    expected_counts["EXACT_MATCH"] += 10

    # 3. BANK_DUPLICATE (10 groups: 10 internal, 20 bank)
    for i in range(10):
        ref = f"PAY-BNKDUP-{i:04d}"
        stl = f"STL-BNKDUP-{i:04d}"
        amt = f"{180.00 + (i * 10):.2f}"
        d = BASE_DATE + timedelta(days=(i % 15))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Customer checkout order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        # Primary bank credit
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Primary payout credit order {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
        # Duplicate bank credit
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Duplicate payout posting order {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["BANK_DUPLICATE_DETECTED"] = 10
    expected_counts["EXACT_MATCH"] += 10

    # 4. DATE_MISMATCH (40 pairs: 40 internal, 40 bank)
    for i in range(40):
        ref = f"PAY-DATE-{i:04d}"
        stl = f"STL-DATE-{i:04d}"
        amt = f"{220.00 + (i % 50):.2f}"
        int_date = BASE_DATE + timedelta(days=(i % 20))
        bnk_date = int_date + timedelta(days=1 + (i % 2))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": int_date.isoformat(),
            "description": f"Settlement with date variance {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        bank_rows.append({
            "transaction_date": bnk_date.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Bank credit cleared with date lag {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["DATE_MISMATCH"] = 40

    # 5. AMOUNT_MISMATCH (20 pairs: 20 internal, 20 bank)
    for i in range(20):
        ref = f"PAY-RND-{i:04d}"
        stl = f"STL-RND-{i:04d}"
        base_amt = 310.00 + (i * 12)
        diff = 0.50 + ((i % 4) * 0.50)
        d = BASE_DATE + timedelta(days=(i % 20))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Order with decimal rounding variance {i + 1}",
            "amount": f"{base_amt:.2f}",
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Bank payout with rounding variance {i + 1}",
            "credit_amount": f"{base_amt + diff:.2f}",
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["AMOUNT_MISMATCH"] = 20

    # 6. BATCH_SETTLEMENT (10 groups: 20 internal, 10 bank)
    for i in range(10):
        stl = f"SETL-BATCH-500-{i:04d}"
        d = BASE_DATE + timedelta(days=(i % 20))
        amt1 = 125.00 + (i * 10)
        amt2 = 175.00 + (i * 10)
        total_batch = amt1 + amt2
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": f"PAY-BATCH-A-{i:04d}",
            "transaction_date": d.isoformat(),
            "description": f"Consolidated batch item A {i + 1}",
            "amount": f"{amt1:.2f}",
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": f"PAY-BATCH-B-{i:04d}",
            "transaction_date": d.isoformat(),
            "description": f"Consolidated batch item B {i + 1}",
            "amount": f"{amt2:.2f}",
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": "",
            "settlement_reference": stl,
            "description": f"Consolidated batch payout credit batch {i + 1}",
            "credit_amount": f"{total_batch:.2f}",
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["BATCH_SETTLEMENT"] = 10

    # 7. REFUND_MATCH (10 pairs: 10 internal, 10 bank)
    for i in range(10):
        ref = f"PAY-REF-{i:04d}"
        stl = f"STL-REF-{i:04d}"
        amt = f"{85.00 + (i * 8):.2f}"
        d = BASE_DATE + timedelta(days=(i % 20))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Customer refund processed order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "REFUNDED",
            "settlement_reference": stl
        })
        txn_seq += 1
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": ref,
            "settlement_reference": stl,
            "description": f"Customer refund debit reversal {i + 1}",
            "credit_amount": "0.00",
            "debit_amount": amt,
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["REFUND_MATCH"] = 10

    # 8. REFUND_PENDING_BANK (10 internal rows, 0 bank rows)
    for i in range(10):
        ref = f"PAY-REFPEND-{i:04d}"
        stl = f"STL-REFPEND-{i:04d}"
        amt = f"{95.00 + (i * 6):.2f}"
        d = BASE_DATE + timedelta(days=(i % 20))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Refund initiated pending bank debit order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "REFUND_INITIATED",
            "settlement_reference": stl
        })
        txn_seq += 1
    expected_counts["REFUND_PENDING_BANK"] = 10

    # 9. BANK_SERVICE_CHARGE (10 bank rows, 0 internal rows)
    for i in range(10):
        amt = f"{15.00 + (i * 5):.2f}"
        d = BASE_DATE + timedelta(days=(i % 25))
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": f"BNK-FEE-{i:04d}",
            "settlement_reference": f"STL-FEE-{i:04d}",
            "description": f"Monthly account maintenance fee charge {i + 1}",
            "credit_amount": "0.00",
            "debit_amount": amt,
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["BANK_SERVICE_CHARGE"] = 10

    # 10. UNEXPECTED_BANK_DEBIT (10 bank rows, 0 internal rows)
    for i in range(10):
        amt = f"{65.00 + (i * 12):.2f}"
        d = BASE_DATE + timedelta(days=(i % 25))
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": f"BNK-CHG-{i:04d}",
            "settlement_reference": f"STL-CHG-{i:04d}",
            "description": f"Disputed chargeback debit from acquiring bank {i + 1}",
            "credit_amount": "0.00",
            "debit_amount": amt,
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["UNEXPECTED_BANK_DEBIT"] = 10

    # 11. MISSING_IN_BANK (60 internal rows, 0 bank rows)
    for i in range(60):
        ref = f"PAY-ORPHAN-{i:04d}"
        stl = f"STL-ORPHAN-{i:04d}"
        amt = f"{110.00 + (i * 7):.2f}"
        d = BASE_DATE + timedelta(days=(i % 25))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Unsettled gateway payment order {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "SUCCESS",
            "settlement_reference": stl
        })
        txn_seq += 1
    expected_counts["MISSING_IN_BANK"] = 60

    # 12. MISSING_IN_INTERNAL (70 bank rows, 0 internal rows)
    for i in range(70):
        amt = f"{90.00 + (i * 8):.2f}"
        d = BASE_DATE + timedelta(days=(i % 25))
        bank_rows.append({
            "transaction_date": d.isoformat(),
            "bank_reference": f"BNK{bnk_seq:07d}",
            "payment_reference": f"BNK-UNEXP-{i:04d}",
            "settlement_reference": f"STL-UNEXP-{i:04d}",
            "description": f"Direct inward NEFT/RTGS credit from corporate client {i + 1}",
            "credit_amount": amt,
            "debit_amount": "0.00",
            "currency": "INR"
        })
        bnk_seq += 1
    expected_counts["MISSING_IN_INTERNAL"] = 70

    # 13. IGNORED_FAILED_STATUS (10 internal rows, 0 bank rows)
    for i in range(10):
        ref = f"PAY-FAIL-{i:04d}"
        stl = f"STL-FAIL-{i:04d}"
        amt = f"{75.00 + (i * 5):.2f}"
        d = BASE_DATE + timedelta(days=(i % 20))
        internal_rows.append({
            "transaction_id": f"TXN{txn_seq:07d}",
            "payment_reference": ref,
            "transaction_date": d.isoformat(),
            "description": f"Checkout payment declined at payment gateway {i + 1}",
            "amount": amt,
            "currency": "INR",
            "payment_status": "FAILED",
            "settlement_reference": stl
        })
        txn_seq += 1
    expected_counts["IGNORED_FAILED_STATUS"] = 10

    # Assert exact row counts
    print(f"Generated Internal Rows: {len(internal_rows)}")
    print(f"Generated Bank Rows:     {len(bank_rows)}")
    assert len(internal_rows) == 500, f"Expected 500 internal rows, got {len(internal_rows)}"
    assert len(bank_rows) == 500, f"Expected 500 bank rows, got {len(bank_rows)}"

    # Save destinations
    destinations = [
        Path("d:/Clg report/My Mca Project/reconcilex/reconcilex"),
        Path("d:/Clg report/My Mca Project/reconcilex/reconcilex/src/test/resources/sample-data")
    ]

    internal_fields = [
        "transaction_id", "payment_reference", "transaction_date",
        "description", "amount", "currency", "payment_status", "settlement_reference"
    ]
    bank_fields = [
        "transaction_date", "bank_reference", "payment_reference",
        "settlement_reference", "description", "credit_amount", "debit_amount", "currency"
    ]

    for dest in destinations:
        dest.mkdir(parents=True, exist_ok=True)
        int_csv = dest / "internal_500.csv"
        bnk_csv = dest / "bank_statement_500.csv"
        exp_json = dest / "expected_counts_500.json"

        with open(int_csv, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=internal_fields, lineterminator="\n")
            writer.writeheader()
            writer.writerows(internal_rows)

        with open(bnk_csv, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=bank_fields, lineterminator="\n")
            writer.writeheader()
            writer.writerows(bank_rows)

        with open(exp_json, "w", encoding="utf-8") as f:
            json.dump(expected_counts, f, indent=2)

        print(f"Saved to: {dest}")

    print("Success! All 500-row datasets written.")

if __name__ == "__main__":
    generate_500_dataset()

