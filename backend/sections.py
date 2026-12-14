"""Rank reviewed README sections using shared concepts and rare lexical terms."""

import math
from collections import Counter

from retrieval import embed, tokens

STOP = {
    "a",
    "an",
    "what",
    "when",
    "which",
    "where",
    "why",
    "how",
    "do",
    "does",
    "it",
    "have",
    "his",
    "he",
    "used",
    "use",
    "project",
    "for",
    "of",
    "is",
    "the",
    "to",
    "and",
    "with",
    "in",
    "explain",
    "me",
    "show",
    "from",
    "can",
    "about",
}


class Sections:
    def __init__(self, rows, cards, sources):
        self.items = {}
        self.freq = Counter()
        for key, row in rows.items():
            if key not in cards or row["blob"] != sources[key].blob:
                continue
            body = " ".join(
                [cards[key].name, cards[key].value, row["title"], row["text"]]
            )
            terms = set(tokens(body)) - STOP
            self.freq.update(terms)
            self.items[key] = (row, terms, embed(body))

    def search(self, query):
        keywords = set(tokens(query)) - STOP
        concepts = embed(query)
        hits = []
        for key, (row, terms, vector) in self.items.items():
            shared = keywords & terms
            overlap = len(vector & concepts)
            if shared or overlap:
                lexical = sum(
                    math.log(1 + len(self.items) / self.freq[w]) for w in shared
                )
                semantic = overlap / math.sqrt(max(1, len(vector) * len(concepts)))
                hits.append((lexical + semantic * 4 + overlap * 3, key))
        hits.sort(reverse=True)
        return [k for score, k in hits if score >= hits[0][0] * 0.35][:6]
