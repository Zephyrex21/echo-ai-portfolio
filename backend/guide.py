"""Reviewed recruiter answers. Keep personal claims separate from design analysis."""

import re

FEATURED = ["ai-data-analyst-agent", "agentic-rag-assistant", "cryptex-file-sharing"]
OVERVIEW = """**Saurabh Raj Shekhar** studies Computer Science and Data Science at NSUT, Delhi. He started his B.Tech in 2024 and expects to graduate in 2028. His work combines applied AI, data analysis and full-stack development.

**Academic and coding background**

- CGPA of **7.36/10** and **450+ coding problems solved**.
- His toolkit includes Python, C++, SQL, TypeScript and React.

**Three projects worth exploring**

- **AI Data Analyst Agent** checks generated queries against the uploaded CSV schema and computes results in the browser.
- **Agentic RAG Assistant** combines keyword and vector search, reranks passages and checks generated answers against citations.
- **Cryptex** uses token-based file sharing with optional encryption in the browser.

A useful interview question is how he would verify a generated SQL query when it runs successfully but answers the wrong business question."""

GREETING = """Hi! I’m **ECHO**, Saurabh Raj Shekhar’s interactive portfolio guide. Saurabh is studying Computer Science and Data Science at NSUT, Delhi, with graduation expected in 2028.

**Where would you like to start?**

- **Data analysis** — See how AI Data Analyst Agent checks a CSV query before executing it.
- **Applied AI** — Explore how Agentic RAG Assistant finds evidence and checks citations.
- **Full-stack engineering** — Learn how Cryptex separates access to a file from encryption of its contents.

Ask me to compare two projects, explain an engineering decision or show which skills match a role. I’ll link the supporting sources and flag details that need Saurabh’s confirmation."""


def introduction(q):
    if re.fullmatch(
        r"(?:hi+|hey+|hello+|hey there|hi there|hello there|good (?:morning|afternoon|evening)|namaste)(?:[, ]+echo)?|who are you|what can you do",
        q,
    ):
        return dict(group="Guide", answer=GREETING, refs=["candidate", *FEATURED])
    if re.fullmatch(
        r"what do you know about (?:him|saurabh)|tell me more about (?:him|saurabh)|what is his background|(?:(?:can you |please )?(?:give (?:me |us )?|show (?:me |us )?|provide |share |summarize |tell (?:me |us )?about |introduce )?(?:a |an |the |your |his )?(?:(?:brief|quick|detailed) )?(?:candidate|saurabh(?: raj shekhar)?(?:'s|’s)?|him|profile|overview)(?: (?:profile|overview|summary|background|introduction))?|who is (?:he|saurabh(?: raj shekhar)?)|(?:candidate )?overview of saurabh)",
        q,
    ):
        return dict(
            group="Guide", answer=OVERVIEW, refs=["candidate", "cgpa", "dsa", *FEATURED]
        )


def project_detail(r, summary, section, question):
    stack = ", ".join(r.skills)
    flow = " → ".join(r.flow)
    items = [
        ("How it works", flow),
        ("Engineering trade-off", r.analysis),
        ("Technology", stack),
    ]
    if section and section["text"] not in summary:
        items.insert(1, (section["title"], section["text"]))
    if re.search(r"stack|technolog|languages|built with", question, re.I):
        items.insert(0, items.pop())
    elif re.search(r"limitations?|trade.off|challenges?|weakness", question, re.I):
        items.insert(0, items.pop(-2))
    return (
        "**"
        + r.name
        + "**\n\n"
        + summary
        + "\n\n"
        + "\n".join(f"- **{title}** — {value}" for title, value in items if value)
    )


def project_practice(cards, sections):
    for key, (section, _, _) in sections.items.items():
        project = cards[key]
        yield dict(
            group="Engineering",
            question=f"What design trade-offs should I discuss for {project.name}?",
            answer=project.value + "\n\n" + section["text"] + "\n\n" + project.analysis,
            refs=[key],
        )
