from decimal import Decimal
import json
from pathlib import Path


def _fixture():
    path = Path(__file__).parents[1] / "fixtures" / "apex_roofing_expected.json"
    return json.loads(path.read_text())


def test_apex_roofing_expected_subtotals_and_total_reconcile():
    d = _fixture()
    materials = Decimal(d["materials_subtotal"])
    labor = Decimal(d["labor_subtotal"])
    other = sum(Decimal(x["amount"]) for x in d["other_charges"])
    contractor_subtotal = Decimal(d["contractor_subtotal"])
    tax = Decimal(d["sales_tax"])
    project_total = Decimal(d["project_total"])

    assert materials + labor == Decimal(d["page_1_subtotal"])
    assert other == Decimal(d["other_charges_subtotal"])
    assert Decimal(d["page_1_subtotal"]) + other == contractor_subtotal
    assert contractor_subtotal + tax == project_total


def test_apex_roofing_payment_schedule_is_one_cent_over_total():
    d = _fixture()
    delta = Decimal(d["payment_schedule_total"]) - Decimal(d["project_total"])
    assert delta == Decimal("0.01")


def test_prior_quotecheck_line_item_sum_is_exactly_double_subtotal():
    d = _fixture()
    observed = Decimal(d["previous_quotecheck_confirmed_line_items_total"])
    subtotal = Decimal(d["contractor_subtotal"])
    assert observed == subtotal * 2
