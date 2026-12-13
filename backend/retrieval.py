"""Small, inspectable concept embeddings for the reviewed portfolio."""

import math
import re
from collections import Counter

# Each row defines an axis shared by related phrases. No network or model weights.
AXES = [
    "csv|spreadsheet|tabular|spreadsheets|tables|dataframe|excel|data analysis|dataset|rows and columns",
    "sql|duckdb|query planning|query a table|natural language queries|query data",
    "retrieval|rag|document search|search documents|research papers|knowledge base|retrieve passages|semantic search|vector search",
    "citation|citations|verify sources|source verification|fact checking|ground answers|check sources|hallucinations",
    "file sharing|file-sharing|send files|share files|file transfers|share a file|send a file|transfer files|exchange files",
    "encryption|encrypted|privacy|private files|confidential files|secure sharing|securely|access checks",
    "grad-cam|resnet|image classification|picture|image classifier|image predictions|computer vision|visual explanations",
    "explainability|explain predictions|interpretability|why a model|shap|grad-cam|black box",
    "urban heat|heat islands|heatwaves|city temperatures|cooling cities|hot cities",
    "context|tokens budget|prompt compression|long prompts|token budget|limited tokens",
    "voice assistant|talking assistant|gemini live|desktop assistant|spoken commands",
    "ecg|heart signals|heartbeat|cardiac|respiratory|heart rhythm|electrocardiogram",
    "wellness|journals|diary|mental health|mood tracking",
    "website|web page|webpage|site content",
    "open-source|open source|contribution|contribute|starter issues",
    "fuzzy|mamdani|sugeno|tsukamoto",
    "routing|distance vector|network paths|packet routes|link state|routers|shortest paths",
    "hospital|patients|triage|appointments|clinical scheduling",
    "scheduling|scheduler|schedules|queues",
    "cpu|processor|operating systems|process scheduling",
    "encoding|json|developer utilities|developer tools",
    "github profiles|profile explorer|github users",
    "cors|cross-origin|cross origin",
    "red-black|balanced trees|binary trees",
    "automata|state machines|dfa|nfa",
    "grammars|grammar|cfg|parsing",
    "constraints|constraint|puzzles|n-queens|constraint satisfaction",
    "rose milk|product page|landing page",
    "flowers|plants|botanical|flora",
]


def tokens(text):
    words = re.findall(r"[a-z0-9]+", text.lower())
    return [
        w[:-1]
        if len(w) > 4 and w.endswith("s") and not w.endswith(("ss", "is", "us", "ics"))
        else w
        for w in words
    ]


PHRASES = [
    tuple(" " + " ".join(tokens(term)) + " " for term in row.split("|")) for row in AXES
]


def embed(text):
    phrase = " " + " ".join(tokens(text)) + " "
    return {i for i, row in enumerate(PHRASES) if any(term in phrase for term in row)}


class Index:
    def __init__(self, records):
        self.docs = {}
        counts = Counter()
        for record in records:
            if record.id == "candidate":
                continue
            body = " ".join(
                [
                    record.name,
                    record.value,
                    *record.topics,
                    *record.flow,
                    *record.skills,
                ]
            )
            vector = embed(body)
            self.docs[record.id] = (vector, set(tokens(body)))
            counts.update(vector)
        self.weights = {
            i: 1 + math.log((len(self.docs) + 1) / (1 + counts[i]))
            for i in range(len(AXES))
        }

    def norm(self, vec):
        return sum(self.weights[i] ** 2 for i in vec)

    def search(self, text, matches=None):
        query, words = embed(text), set(tokens(text))
        if not query:
            return []
        scores = []
        for key, (vec, terms) in self.docs.items():
            shared = query & vec
            if not shared:
                continue
            cosine = self.norm(shared) / math.sqrt(self.norm(query) * self.norm(vec))
            score = cosine + min(0.15, len(words & terms) * 0.03)
            if score >= 0.39:
                scores.append((score, key))
                if matches is not None:
                    matches[key] = round(cosine, 4)
        scores.sort(reverse=True)
        return [key for score, key in scores if score >= scores[0][0] * 0.75][:3]
