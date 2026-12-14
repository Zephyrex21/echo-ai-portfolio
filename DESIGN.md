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
| 05–07 | Keep conversation state in the tab. Resolve follow-ups against prior questions. Use local term matching and optional online synthesis. |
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
| 26 | Run five self-contained project demonstrations in the browser. |
| 27 | Separate documented designs from alternatives and proposed tests. |
| 28 | Attach a public retrieval and response trace to the final stream event. |
| 29 | Link milestones to GitHub commits and distinguish signature status from account attribution. |
| 30 | Compare retrieval on 29 regression cases with Jaccard word overlap. Show actual response metrics separately. |
| 31 | Sort projects by overlapping skill tags and explain the systems bonus. Keep role choices in tab memory. |
| 32 | Project a 3D neighborhood of the selected skill or project with keyboard and list navigation. |
| 33 | Run three practice rounds locally or send individual responses for optional structured coaching. |
| 34 | Support English, Hindi and Spanish with partial local translations and registered source links. |
| 35 | Limit concurrent provider calls to four per process, precompute concept phrases, and exercise the new views in CI. |
| 36–38 | Use shared design tokens, distinct ambient colors and orbital motion with audio-level and connection states. |
| 39–41 | Pause rotating text during composition, place navigation at the bottom on tall phones and expand the input within viewport constraints. |
| 42–43 | Resolve answer links against project records and support three gallery layouts. |
| 44–45 | Navigate source-backed case studies and play ordered stages on a user-controlled timer. |
| 46–47 | Search skill neighborhoods, inspect job matches and practice in a focused view. |
| 48–49 | Support an alternate dark palette and a silent eight-chapter tour. |
| 50 | Exercise the new controls on the production build in Chromium. |
| 51–53 | Select Indian English device voices, connect role evidence to practice and review answers in Studio. |
| 54 | Default to user-triggered Indian English and Hindi narration with ECHO Voice through a bounded server endpoint. |
| 55 | Show full-screen captions, microphone levels and playback interruption. |
| 56 | Link résumé skills to matching project evidence. |
| 57 | Rank and curate projects for briefs. Keep private notes in tab memory. |
| 58 | Extract and review job requirements locally before submitting. |
| 59 | Adapt follow-ups to coaching cues and support round retries. |
| 60 | Expand diagrams and navigate stages by dragging or using the keyboard. |
| 61 | Provide direct external demo links alongside illustrations and sample exercises. |
| 62 | Share a role and ordered public project IDs as a presentation. |
| 63 | Explore projects by role and follow common skills with motion preferences respected. |
| 64 | Remember explicit defaults separately from conversation history. |
| 65 | Load discovery on demand and exercise mobile, keyboard, privacy and voice paths in CI. |
| 66 | Capture nine personal interview answers in memory and export a private draft for owner review. |
| 67 | Search 24 reviewed README passages by topic and distinctive words. Exclude passages if their recorded blob differs from the registry. |
| 68 | Deep-link to reviewed README lines and the RAG provider implementation. |
| 69 | Animate transfers on the architecture canvas, respect reduced motion and pause when the tab is hidden. |
| 70 | Rank presentation projects by mapped requirements and show matching skills only in the current session. |
| 71 | Separate academic milestones and dated portfolio snapshots from commit history. |
| 72 | Give short introductions, adapt technical detail and offer contextual follow-ups. |
| 73 | Allow manual interruption during thinking or playback. Sustained microphone volume can interrupt playback when enabled. |
| 74 | Offer manual interview levels or adapt to response cues. The cues guide practice and cannot assess proficiency. |
| 75 | Query the public ECHO repository for recent commits and verification at the same SHA. Cache for five minutes and mark stale results after errors. |
| 76 | Aggregate feature requests in six hourly buckets per server process. Keep analytics free of personal identifiers and prompt text. |
| 77 | Check four reviewed answers and five passage acceptance or rejection cases independently of live model quality. |
| 78 | Offer three optional recruiter paths. Require an explicit action before replacing a curated brief. |
| 79 | Test mobile overflow, keyboard navigation, simulated voice interruption, private drafts, search relevance and offline recovery. |
| 80 | Release the standalone client and API together from main. Check GitHub Actions and both production revisions before handoff. |

## Measurement boundaries

GET `/api/evaluation` runs the same fixed cases as the retrieval regression tests, cached in one-minute buckets. It measures first-result identity and abstention. A linked record only establishes that a registered source exists. Neither a correct record nor a generated answer guarantees factual support. Server stream time includes simulated local pacing. Usage estimates exclude missing reports and any provider charges outside token pricing. Observed engine samples cover different requests, so they cannot establish comparative model quality.

POST `/api/interview` validates the project ID and bounds the submitted text. The browser falls back to keyword-based practice cues on errors. Coaching never changes the knowledge base or the candidate brief.

## Trust and verification

The API validates bounded inputs using Pydantic and loads approved JSON records with registered sources. Production review mode stays off. The browser sends questions and limited history to the API. The server has no persistent conversation or job database. Device history is optional.

When configured, the generation service receives a question and selected records. The server checks structured passages before emitting text and source events. Local fallback keeps evidence available if the provider fails. This adds latency before the first generated word. Model paraphrases still need human review. Job matching does not call the generation service.

CI exercises provider fixtures without secrets. A credentialed provider check and real-device speech checks are separate acceptance steps. Review source freshness before changing candidate claims. Test a cold start after hosting changes and confirm that the public API reports ready with review disabled.
