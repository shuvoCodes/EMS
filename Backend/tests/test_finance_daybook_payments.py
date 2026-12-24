"""Tests for Fee Billing, Counter Payments, Idempotent Online Webhooks, and Balanced Day Book."""

from fastapi.testclient import TestClient

from app.core.config import get_settings
from tests.conftest import auth_headers


def test_fee_counter_online_webhook_and_day_book_balance(client: TestClient) -> None:
    acct_hdr = auth_headers(client, "accountant", "accountant123")
    student_hdr = auth_headers(client, "student", "student123")
    settings = get_settings()

    years = client.get("/api/v1/academic/years", headers=acct_hdr).json()
    students = client.get("/api/v1/students", headers=acct_hdr).json()
    fee_heads = client.get("/api/v1/fees/heads", headers=acct_hdr).json()
    accounts = client.get("/api/v1/accounts/ledger-accounts", headers=acct_hdr).json()

    student = students[0]
    tuition_head = next(h for h in fee_heads if h["code"] == "TUITION")
    cash_acct = next(a for a in accounts if a["account_type"] == "cash")
    bkash_acct = next(a for a in accounts if a["account_type"] == "bkash")

    # Generate Jan & Feb Tuition Fee bills (1500 each)
    jan_bill = client.post(
        "/api/v1/fees/bills/generate",
        headers=acct_hdr,
        json={
            "academic_year_id": years[0]["id"],
            "student_id": student["id"],
            "fee_head_id": tuition_head["id"],
            "billing_month": 1,
            "admission_fee": 500,
            "food_allowance": 300,
            "egg_khash_expense": 100,
            "miscellaneous_expense": 50,
        },
    ).json()[0]
    assert jan_bill["due_amount"] == "2450.00"
    assert jan_bill["admission_fee"] == "500.00"
    assert jan_bill["food_allowance"] == "300.00"
    assert jan_bill["egg_khash_expense"] == "100.00"
    assert jan_bill["miscellaneous_expense"] == "50.00"

    adjusted = client.patch(
        f"/api/v1/fees/bills/{jan_bill['id']}/adjust",
        headers=acct_hdr,
        json={
            "admission_fee": 550,
            "food_allowance": None,
        },
    )
    assert adjusted.status_code == 200
    assert adjusted.json()["admission_fee"] == "550.00"
    assert adjusted.json()["food_allowance"] is None
    assert adjusted.json()["due_amount"] == "2200.00"

    feb_bill = client.post(
        "/api/v1/fees/bills/generate",
        headers=acct_hdr,
        json={
            "academic_year_id": years[0]["id"],
            "student_id": student["id"],
            "fee_head_id": tuition_head["id"],
            "billing_month": 2,
        },
    ).json()[0]

    # Collect Jan via Cash Counter with SMS
    counter_pay = client.post(
        "/api/v1/payments/counter",
        headers=acct_hdr,
        json={
            "student_id": student["id"],
            "fee_bill_id": jan_bill["id"],
            "ledger_account_id": cash_acct["id"],
            "paid_amount": 1500,
            "send_sms": True,
        },
    )
    assert counter_pay.status_code == 201
    assert counter_pay.json()["in_words"] == "One Thousand Five Hundred Taka Only"

    jan_after_payment = client.get(
        "/api/v1/fees/bills",
        headers=acct_hdr,
        params={"student_id": student["id"], "academic_year_id": years[0]["id"]},
    ).json()
    jan_after_payment = next(b for b in jan_after_payment if b["id"] == jan_bill["id"])
    assert jan_after_payment["paid_amount"] == "1500.00"
    assert jan_after_payment["due_amount"] == "700.00"
    assert jan_after_payment["status"] == "partial"

    # Initiate Feb online payment via bKash
    init = client.post(
        "/api/v1/payments/online/initiate",
        headers=student_hdr,
        json={
            "student_id": student["id"],
            "fee_bill_id": feb_bill["id"],
            "gateway_name": "bKash",
            "paid_amount": 1500,
        },
    )
    assert init.status_code == 200
    inv_no = init.json()["inv_no"]

    # Webhook callback (called twice to verify idempotency)
    wh_payload = {
        "inv_no": inv_no,
        "gateway_name": "bKash",
        "gateway_trx_id": "BKX99887766",
        "status": "Paid",
        "paid_amount": 1500,
        "ledger_account_id": bkash_acct["id"],
        "send_sms": True,
    }
    wh1 = client.post(
        "/api/v1/payments/online/webhook",
        headers={"x-webhook-secret": settings.PAYMENT_GATEWAY_WEBHOOK_SECRET},
        json=wh_payload,
    )
    wh2 = client.post(
        "/api/v1/payments/online/webhook",
        headers={"x-webhook-secret": settings.PAYMENT_GATEWAY_WEBHOOK_SECRET},
        json=wh_payload,
    )
    assert wh1.status_code == 200
    assert wh2.status_code == 200
    assert wh1.json()["status"] == "Paid"

    # Expense voucher (Conveyance 400)
    exp = client.post(
        "/api/v1/accounts/vouchers",
        headers=acct_hdr,
        json={
            "ledger_account_id": cash_acct["id"],
            "entry_type": "Expense",
            "head_name": "Conveyance",
            "amount": 400,
        },
    )
    assert exp.status_code == 201

    # Day Book must balance & only record 3000 receipts (1500 cash + 1500 bKash, NOT 4500!)
    day_book = client.get("/api/v1/accounts/day-book", headers=acct_hdr).json()
    assert day_book["is_balanced"] is True
    assert day_book["total_receipts"] == 3000.0
    assert day_book["total_expenses"] == 400.0

    # Detail Payment Status & Collection Report
    detail = client.get(
        f"/api/v1/fees/reports/detail-payment-status?academic_year_id={years[0]['id']}",
        headers=acct_hdr,
    )
    assert detail.status_code == 200
    assert detail.json()[0]["total_paid"] == 3000.0
