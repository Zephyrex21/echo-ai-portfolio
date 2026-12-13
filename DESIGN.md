# ECHO release decisions

The standalone product follows the 13 December 2026 handoff and the subsequent expansion of its scope. WolfPixel remains separate. Integration requires owner acceptance.

## Experience

A recruiter can open a sourced overview from the first screen. An engineer can trace implementation choices to repositories. A hiring team can print a requirement map with open questions. Status labels describe the coverage of available records. ECHO does not rank candidates or make hiring decisions.

The home screen pairs a responsive shader with a keyboard-first composer. The orb has a CSS fallback and supports reduced motion. Chat replaces the introduction on submission. Enter sends, Shift+Enter inserts a line and Ctrl or Command K opens navigation. Users can interrupt generation and inspect partial output.

## Implementation sequence

| Phase | Decision |
| --- | --- |
| 01 | Serve the approved dataset through FastAPI on Render. Connect Vercel at build time and retry startup during cold starts. |
| 02–04 | Use light and dark themes, a custom WebGL orb and a command menu. |
| 05–07 | Keep conversation state in the tab. Resolve follow-ups against prior questions. Use local term matching and optional Groq synthesis. |
| 08–09 | Show project evidence, architecture notes and a two-project comparison. |
| 10 | Match job requirements using local rules on the API and print results from the browser. |
| 11 | Connect skills to projects and surface interview questions with evidence. |
| 12 | Offer opt-in browser dictation and playback. Retain keyboard input on unsupported devices. |
| 13–14 | Test API behavior, validate the TypeScript build, exercise Chromium workflows and verify the deployed origins. |
| 15 | Reserve portfolio integration for separate approval. |
| 16 | Match curated semantic concepts with sparse local embeddings, plus exact entity and keyword paths. |
| 17 | Store multiple chats on the device only after opt-in. |
| 18 | Group work by area and provide interactive architecture steps for the three featured projects. |
| 19 | Keep résumé matching in the browser and generate role highlights from approved skill labels. |
| 20 | Use speech recognition, speech synthesis and microphone intensity for turn-based conversation. |
| 21 | Provide a recruiter dashboard with explicit control over job text in exports. |
| 22 | Compare approved public README hashes on a schedule. Require review before updating facts. |
| 23 | Count feature use and service failures in process memory. |
| 24 | Install the app shell and make recent public project data available offline. |
| 25 | Evaluate retrieval, simulated model responses, boundaries, UI layouts and offline behavior. |

## Trust and verification

The API validates bounded inputs using Pydantic and loads approved JSON records with registered sources. Production review mode stays off. The browser sends questions and limited history to the API. The server has no persistent conversation or job database. Device history is optional.

When configured, Groq receives a question and selected records. The server checks structured passages before emitting text and source events. Local fallback keeps evidence available if the provider fails. This adds latency before the first generated word. Model paraphrases still need human review. Job matching does not call Groq.

CI exercises provider fixtures without secrets. A credentialed provider check and real-device speech checks are separate acceptance steps. Review source freshness before changing candidate claims. Test a cold start after hosting changes and confirm that the public API reports ready with review disabled.
