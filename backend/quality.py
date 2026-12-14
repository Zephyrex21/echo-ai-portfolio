"""Provider-independent checks on reviewed claims and rejection of synthetic errors."""

import json
import re

# These phrases require direct evidence, even when they contain no digits.
claims = re.compile(
    r"\b(?:award(?:ed|s)?|patents?|employed|founded|founder|interned|internship|certified|won|million|billion|revenue|deployed at|worked at|hired by|production users|guarantees?|clinically validated|team lead)\b",
    re.IGNORECASE,
)


def unsupported(answer, source):
    return any(
        m[0].casefold() not in source.casefold() for m in claims.finditer(answer)
    )


def checks(cards, validate, match):
    checks = []

    def add(name, passed):
        checks.append({"name": name, "passed": bool(passed)})

    for question, expected in [
        ("What is his educational background?", "7.36/10"),
        ("How does he approach problem solving?", "450+"),
        ("What are his salary expectations?", "No compensation figure"),
        ("What is 35% of 240?", "84"),
    ]:
        add(question, expected in (match(question) or {}).get("answer", ""))
    for text, allowed in [
        ("Saurabh studies at NSUT.", True),
        ("He won a patent.", False),
        ("He has 999 customers.", False),
        ("Click https://untrusted.invalid", False),
        ("He was employed by a large company.", False),
    ]:
        try:
            validate(
                json.dumps({"passages": [{"id": "candidate", "text": text}]}),
                [cards["candidate"]],
            )
            accepted = True
        except ValueError:
            accepted = False
        add(("Accept · " if allowed else "Reject · ") + text, accepted == allowed)
    return checks
