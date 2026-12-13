# ECHO v1 · Release decisions
Based on ECHO Project Handoff, 13 Dec 2026. WolfPixel remains read-only through acceptance. Own repository, build, credentials and deployment. No embedded code or automatic portfolio integration.

## Product and acceptance
A recruiter should reach a cited summary in one click. An engineer should be able to compare two implementations and follow their sources. A recruiter can paste requirements, inspect matches and gaps, and ask specific interview questions without a score or hiring decision. Unsupported claims must abstain. No accounts, persistent chat, résumé uploads, voice, vector store or interview studio in v1.

## Interaction design
A quiet off-white canvas with dark ink, cobalt controls and an original layered waveform. Header includes three views and a theme toggle. Chat opens with a candidate introduction, wide composer, suggested prompts and external links. Conversation replaces the introduction and docks the composer below responses. Enter sends, Shift+Enter adds a line. Pending, cancelled, interrupted, empty and copied states are explicit. Source links accompany each response. Searchable project cards expose implementation details with two-way comparison. Job Intelligence displays editable input and evidence rows. Mobile stacks controls with keyboard focus and reduced motion support.

## System
React + TypeScript + Vite → Fetch → FastAPI + Pydantic → curated JSON. Each record groups facts sharing a source and status. Education and skills are inline. Unsupported modules stay absent. Local review permits reviewed evidence on loopback. Production must require explicit approval. No client secrets. Only server-mapped URLs. Chat uses bounded turns and NDJSON events (text, sources, error, done). Groq selects source records via streamed IDs. Server validates IDs before streaming curated prose to prevent fabricated claims. Without a key use deterministic retrieval, clearly labelled. Job mapping is local to the API, using transparent term rules. Keep evidence separate from free-form user instructions. No persistence of chat or job text.

## Release gates
Test grounding, malformed streams, browser and mobile interactions, and production builds. Then verify Groq with a server credential, confirm approved records, create a separate remote, validate hosting limits, CORS, streaming and live smoke tests. Only integrate after owner accepts the standalone release.
