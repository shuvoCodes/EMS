"""Shared utility helpers such as Bangladeshi Taka amount-in-words conversion."""

from decimal import Decimal

_ONES = (
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
)
_TENS = (
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
)


def _two_digits_to_words(n: int) -> str:
    if n < 20:
        return _ONES[n]
    tens, ones = divmod(n, 10)
    return f"{_TENS[tens]} {_ONES[ones]}".strip()


def _three_digits_to_words(n: int) -> str:
    hundreds, rem = divmod(n, 100)
    parts: list[str] = []
    if hundreds:
        parts.append(f"{_ONES[hundreds]} Hundred")
    if rem:
        parts.append(_two_digits_to_words(rem))
    return " ".join(parts)


def number_to_words_bdt(amount: Decimal | float | int) -> str:
    """Convert a numeric Taka amount to English words for payment slips."""
    dec = Decimal(str(amount)).quantize(Decimal("0.01"))
    taka = int(dec)
    paisa = int((dec - taka) * 100)

    if taka == 0:
        taka_words = "Zero"
    else:
        parts: list[str] = []
        crore, rem = divmod(taka, 10_000_000)
        lakh, rem = divmod(rem, 100_000)
        thousand, rem = divmod(rem, 1_000)
        if crore:
            parts.append(f"{_three_digits_to_words(crore)} Crore")
        if lakh:
            parts.append(f"{_two_digits_to_words(lakh)} Lakh")
        if thousand:
            parts.append(f"{_two_digits_to_words(thousand)} Thousand")
        if rem:
            parts.append(_three_digits_to_words(rem))
        taka_words = " ".join(parts)

    if paisa > 0:
        return f"{taka_words} Taka and {_two_digits_to_words(paisa)} Paisa Only"
    return f"{taka_words} Taka Only"
