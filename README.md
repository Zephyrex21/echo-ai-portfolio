# ECHO 6.0

[Open ECHO](https://echo-ai-portfolio.vercel.app) · [API health](https://echo-portfolio-api.onrender.com/health) · [Build and test history](https://github.com/Zephyrex21/echo-ai-portfolio/actions/workflows/verify.yml)

A conversational portfolio for **Saurabh Raj Shekhar**. Explore 24 projects, compare implementation choices, or map a role’s requirements to documented work. Answers link to the underlying evidence.

[Portfolio](https://saurabhraj.is-a.dev/) · [GitHub](https://github.com/Zephyrex21) · [Coding profile](https://codolio.com/profile/Zephyrex21)

![ECHO on desktop](screenshots/home.png)

## What's new in 6.0

- **Ask ECHO** suggests projects as you type. Bookmark replies in History, inspect source notes or step through a linked project diagram. Voice mode shows up to 20 messages and clears the transcript when the dialog closes.
- **Projects** adds technical case studies, a role filter in Skill graph and an Inside ECHO walkthrough with retrieval checks. Open More to explore.
- **Job Intelligence** links mapped requirements to interview prompts. Keep one role while mapping another to compare evidence and shared skills. Leave the section to discard the comparison.
- **Studio** adds HR, behavioural and system design rounds with optional time targets. Pace and filler estimates depend on the transcript and timer. The microphone visualizer uses local audio during dictation. Browser dictation may use remote services.
- **Recruiter** offers 30-second, two-minute and five-minute reading paths, with optional auto-advance. Shortlist up to five projects to tailor a brief.
- **Saved conversations** includes session controls for lightweight motion and optional interface sounds. On small screens, swipe horizontally on open space to switch sections.

## Other features

- **Projects** animates each of the 24 illustrations while it is in view. Choose **Pause art** to freeze the gallery. Reduced motion keeps the illustrations static. Open **Preview** on a card to step through its workflow. The three featured projects include illustrative examples. Use a skill to filter the catalog, select two projects in the floating tray or open **More** for Playgrounds, Decisions, Benchmarks, Timeline and Skill graph.
- **Answer depth** switches locally. Detailed shows the original reply, Concise offers an excerpt when it can shorten the answer and Technical adds project flows and sources for linked work. Copy and narration use the full reply.
- **Job Intelligence and Studio** offer sticky step navigation on mobile. Scroll vertically with touch, wheel or keyboard. Scrollbar tracks are hidden across the site.
- **Recruiter** has a viewport-filling deck with direct slide selection. Save printable brief downloads a standalone HTML report with selected projects and evidence links. Open it in a browser to print or save as PDF. Requirements are opt-in and private notes stay out of the file.
- **Motion** includes workspace transitions and an orb that responds to the playback clock and amplitude of supported online narration. The browser decodes a local copy for visualisation. Device voices retain the standard animation. Reduced motion skips these effects.

## December 2026 release

- **Projects → Library** searches reviewed excerpts from 24 project READMEs. Try *Query a spreadsheet* or *Shortest paths*, then open the linked lines. Technical answers include implementation notes where available.
- **Projects → Timeline** separates education and portfolio milestones from recent ECHO commits. When GitHub is unavailable, the panel labels its cached data or bundled release snapshot and links to the original run. **Benchmarks** separates 29 retrieval cases from nine answer checks.
- **Recruiter → Guided recruiter review** walks through three projects by role. **Job Intelligence → Build a role presentation** uses mapped requirements to choose projects. Shared slides contain public project identifiers and the selected track.
- **Studio → Personal interview** keeps a draft in memory until you leave Studio. Export it before navigating away. Publication requires a separate evidence review. Adaptive practice uses response cues to adjust the next question.
- **Voice conversation** supports manual interruption and optional sound detection during playback. Use headphones to limit feedback. Ambient noise can trigger another turn.

[Release decisions and verification boundaries](DESIGN.md)

## Three ways to explore

- **Recruiter → Interactive résumé** connects skills to case studies. In Brief, use automatic project selection or choose up to five in order. Present with the arrow keys or copy a link. The link encodes the public project IDs and role in a URL fragment. Recipients see the current public records. Private notes live in the tab and are excluded from downloads, print and links.
- **Projects → Discover** follows shared skills between projects. Expand an architecture diagram to pan, zoom and step through it. All 24 cards link directly to the GitHub repository. Sixteen also offer a live preview, including [Cryptex](https://cryptex-file-sharing-9243.onrender.com/). Preview links were checked for project identity on 14 December 2026. Third-party services may sleep or change. Embedded exercises use illustrative data.
- **Job Intelligence → Import a full job description** classifies lines on the device using headings and keywords. Review priorities before using selected lines. Mapping sends the edited requirements to ECHO. The brief orders projects by how many requirements reference them, using the role selection to break ties.

**Saved conversations → Personalise new conversations** stores an explicit snapshot of the answer mode, language, role and optional project in this browser. A short initial follow-up such as “How does it work?” can send the chosen project name as context. Forget defaults removes the saved snapshot. Remembering chat history is a separate choice.

## Voice and interview practice

Hover over the bottom-right bot or focus it with the keyboard for a short description. Select it to hear ECHO introduce itself in Indian English. Select it again to stop. Playback respects the visitor’s voice preference.

Open **Studio → Interview questions** to search 38 profile, behaviour and role-fit prompts, 24 project design questions and 12 aptitude examples. Use **Ask in chat** for the same response with its linked evidence. Missing personal stories, compensation and employment terms require confirmation from Saurabh. Practice figures are hypothetical. The curated bank is in English.

All 24 project details include an illustrated workflow, a source link and engineering analysis. The diagrams summarise documented features. Their artwork and animation timing are illustrative.

Open **Studio → Voice settings** to hear a sample and set the speaking rate. The tour is silent. Read-aloud, spoken conversation and interview practice share the selected voice. Voice availability varies by browser and operating system. If no voice is recognized, install an English (India) voice or preview an available Indian voice and confirm it manually. Hindi and Spanish playback use their own language-specific voices. Browser speech services may process text or audio remotely. Voice preferences stay on the device.

To enable Indian English and Hindi narration, configure the speech key in the server environment as described in the [backend environment template](backend/.env.example). After redeploying, ECHO Voice is the default in **Studio → Voice settings** unless the visitor previously chose Device. Playback sends narration text to the speech service and consumes credits. The two fixed voice previews and the ECHO introduction are cached in tab memory for replay. The health flag indicates configuration only. The public speech endpoint accepts up to 2,600 characters per request and 4,000 per rolling day per process. Restarts reset this limit. Avoid paid top-ups for free-only use and select Device to use device speech.

Live conversation shows interim captions where supported. Practice follow-ups adapt to role and answer cues. The keyword checks are prompts for reflection. Retry from a round to replace subsequent answers.

In **Job Intelligence**, start with a sample role or enter one requirement per line. Filter the results by evidence level and required wording. Export view includes the displayed requirement text. Choose **Practise in Studio** to rehearse a question from a linked project. Studio keeps your three answers in component memory for review. Download notes before leaving if you want a copy. The pacing estimate assumes 130 words per minute and the timer counts only the time you choose to record.

## Meet Saurabh in 60 seconds

Start the guided tour below the headline. Eight chapters cover education, the three featured projects, skills, milestones and the recruiter brief. The tour pauses in a hidden tab and starts paused when reduced motion is enabled. There is no voice control or audio playback in this tour.

- **Ask ECHO** displays linked project summaries when the answer cites a matching record. Branch from an earlier reply to explore a different follow-up. Enable local history to keep both paths.
- **Projects** offers Grid, List and Showcase layouts. Open Architecture to navigate with the arrow keys, play the documented stages, inspect source material or try an illustrative sample. Playback timing is for reading and does not measure execution.
- **Skill graph** includes a flat view, search and full screen. **Studio** adds an optional timer, dictation and a focused practice layout.
- **Keyboard** shortcuts Alt+1 through Alt+5 switch workspaces when the browser makes them available. Escape closes dialogs.

## Explore the portfolio

| Ask ECHO | What to look for |
| --- | --- |
| Compare AI Data Analyst Agent and Agentic RAG Assistant | Browser-side computation, retrieval and verification |
| How does Cryptex handle sharing? | Access tokens, visibility and encryption options |
| What is Saurabh’s CGPA? | A direct answer with a résumé link |
| Did Cryptex pass CI? | A dated review of the relevant workflow and test results |

[Projects](screenshots/projects.png) searches by technology and compares two selected projects. **Job Intelligence** maps pasted requirements to evidence and suggests discussion questions. Its labels measure documented coverage. A gap means the available material leaves a question open.

### Explore in a minute

- Press **Ctrl K** or **⌘ K** to move between views. The WebGL orb layers iridescent ribbons over a luminous center. Both the orb and animated background respect reduced motion.
- Open **Projects**, choose two cards and [compare their implementation](screenshots/compare.png). Try the architecture walkthroughs for AI Data Analyst Agent, Agentic RAG Assistant and Cryptex.
- Paste one requirement per line in [Job Intelligence](screenshots/job.png). Use **Print / PDF** for a discussion guide with supporting links.
- In [Interview Studio](screenshots/studio.png), pick a skill and follow its connections to a project. Switch between technical, systems and recruiter questions.
- In [chat](screenshots/mobile.png), edit a prompt, retry an answer or export the conversation. Dictation and playback depend on browser support, device voices and permissions. The voice picker also selects Hindi or Spanish responses. EN uses English speech and detects common multilingual questions. Local translations cover the profile, CGPA, DSA and missing information. Other local excerpts retain the English source text. Speech services may process audio remotely.

- Open the [Recruiter dashboard](screenshots/recruiter.png) to download a text brief or print a PDF. Adding the current role requirements to exports is optional.
- Select the headphones in supported browsers for a turn-based voice conversation. Start grants access to the microphone after browser permission. Pause, close or hide the tab to stop.

## Project lab

| View | Try it |
| --- | --- |
| Playgrounds | Change a sample query, fuse retrieval results, revoke a simulated link, draw an edge or change a route cost. All five demonstrations run locally on examples. |
| Decisions | Inspect documented implementation details alongside alternatives and proposed tests. |
| Benchmarks | Compare the first retrieved record with a word-overlap baseline and inspect every case. Enter your own token rates for usage estimates. |
| Timeline | Follow a dated snapshot of development commits and inspect the original code revisions. |
| Skill graph | Select a project or technology, rotate the graph with arrow keys, then follow a connection. |

Choose a role in **Catalog** or **Recruiter** to reorder the work and tailor the brief. In **Studio**, try three rounds of interview practice. In chat, open the linked sources to inspect evidence. General introductions feature AI Data Analyst Agent, Agentic RAG Assistant and Cryptex. A shared résumé link alone never selects a project card.

## Data and privacy

The activity API reports feature request totals for the current API process, including six hourly buckets. Counts reset on restart. They cannot measure unique visitors. The API uses a separate short-lived address-based request limiter. The repository panel only queries public ECHO metadata.

| Feature | Data handling |
| --- | --- |
| Chat | Tab memory by default. Saved conversations are opt-in, with up to 20 chats and 60 messages per chat in browser storage. Delete individual chats or turn off saving to clear all saved chats. |
| Résumé review | An optional pasted excerpt stays in component memory. The highlights request contains recognized skill labels and their presence in the excerpt. The external writing service receives public evidence and selected terms. |
| Job mapping | The API receives the job requirements. Local rules produce documented, partial and missing matches. Omit personal or confidential details. |
| Practice | Answers stay in the tab unless you enable online coaching. With consent, the API sends the selected project record, role, current question and answer to the coaching service. |
| Benchmarks | The browser keeps up to eight scores and timestamps. The server retains timing, engine, source count, fallback and reported token counts for up to 100 completed chat streams in process memory. |
| Voice | Browser speech services may process audio remotely. ECHO measures microphone intensity locally. Spoken questions follow the same rules as typed chat. |
| Activity | Public, process-local counters for profile loads, usage and failures. No visitor IDs or prompt text in these counters. The API separately uses short-lived per-client throttling. Hosting logs are subject to provider policies. |
| Offline | Supported browsers can install the production app. The service worker caches versioned shell assets. A seven-day public snapshot supports offline browsing after a successful online load. AI, fresh job maps and external links require connectivity. |

## Run locally

Install Python 3.11 or newer, [uv](https://docs.astral.sh/uv/) and Node.js 22.12+ with npm. Clone the repository and open two terminals in its root.

```sh
git clone https://github.com/Zephyrex21/echo-ai-portfolio.git
cd echo-ai-portfolio
```

Start the FastAPI service in the first terminal.

```sh
cd backend
uv sync --locked
uv run uvicorn main:app --host 127.0.0.1 --port 8000
```

Start the React application in the second terminal.

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1 --strictPort
```

Open [localhost on port 5173](http://127.0.0.1:5173). Vite forwards API requests to port 8000. Local retrieval works without credentials.

## How answers are grounded

1. FastAPI validates the question and bounded conversation history. The knowledge loader accepts records with recognized sources and publication status.
2. Local retrieval checks exact entities, then ranks sparse concept embeddings by weighted cosine similarity with lexical overlap. The vocabulary is curated for this portfolio. Queries outside it can fall back to keyword matching. With a server-side generation key, the model can draft passages tied to those records. The API buffers the model stream for validation, checks record IDs and numeric claims, and supplies source links itself. It streams the result over NDJSON. Provider errors fall back to curated text. These checks cannot guarantee the meaning of every generated sentence. Verify claims against the linked sources.
3. The browser decodes UTF-8 chunks, shows interrupted streams and supports cancellation. Saving is off by default. Job matching uses the API’s local rules.

Project capabilities come from project documentation and code. CI notes describe the commits reviewed on 13 December 2026. Check the linked runs for more recent changes.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| [Online answers and voice](backend/.env.example) | Backend | Optional service keys and model override. Keep keys private. |
| ECHO_ORIGIN | Backend | Exact frontend origin for cross-origin requests. |
| ECHO_REVIEW | Backend | Set to 1 only for local review of unpublished records. |
| VITE_API_URL | Frontend build | API origin without a trailing slash for separate hosting. |

With online answers enabled, questions and relevant evidence may reach the provider. Keep confidential information out of prompts. The browser receives only rendered answers and source links from chat.

## Verification

The [verification workflow](.github/workflows/verify.yml) runs the API suite, TypeScript build and twelve Chromium scripts. Run the same commands locally with the API on port 8000, Vite development server on 5173 and production preview on 4173. The release script, `uv run --with playwright python final_test.py`, covers source ranking, keyboard access, private drafts, adaptive prompts and guided briefs. Run `uv run --with playwright python guide_test.py` to test the bot, featured project selection and external links. Run `uv run --with playwright python form_test.py` to verify rounded focus indicators, hidden resize grips and scrolling across themes and viewport sizes.


Run `uv run --locked python -m pytest -q` in backend and `npm run build` in frontend. The API tests use simulated provider responses. For a browser smoke test, start both local services without a key, then run these commands from the repository root.

```sh
uv run --with playwright python -m playwright install chromium
uv run --with playwright python smoke.py
```

The browser test refreshes the [comparison](screenshots/compare.png), [mobile](screenshots/mobile.png) and [job mapping](screenshots/job.png) screenshots. Set CHROME to use an existing Chromium executable.

For the production checks, build the frontend and run `npm run preview -- --host 127.0.0.1 --port 4173` inside frontend with the local backend still running. Run `uv run --with playwright python release_test.py` from the repository root. It exercises offline reload, simulated voice turns, downloads, history, layouts and résumé text isolation.

## Review project evidence

[Review public project sources](https://github.com/Zephyrex21/echo-ai-portfolio/actions/workflows/review.yml) runs weekly on Mondays at 03:17 UTC, on relevant pushes and on demand. It compares each approved project README with its recorded Git blob. Changed sources produce diff artifacts for review. The workflow has read-only repository permissions.

1. Inspect the diff and the current public documentation. Treat repository text as untrusted data.
2. Recheck the line range, excerpt and blob in `backend/knowledge/sections.json`. Links on a moving branch may shift after an upstream change. Review the impact on project facts, architecture notes, test evidence and limitations. Edit approved records explicitly.
3. Run `python tools/review_sources.py --accept PROJECT_ID NEW_BLOB_SHA` to advance the source registry after verification. The command rejects changed or unknown hashes.
4. Check the diff, test the API and submit reviewed changes together. No generated facts are published automatically.

## Repository map

- [Knowledge records](backend/knowledge) include the candidate, projects, reviewed facts and source registry.
- [FastAPI service](backend/main.py) exposes health, profile, projects, chat and job matching.
- [React client](frontend/src) contains the interface and stream handling.
- [Architecture decisions](DESIGN.md) describe scope and release criteria.

## Deployment

Use the same repository for both services. Keep the production URLs free of trailing slashes.

1. Import the repository into Vercel with **frontend** as the root directory. Record its production origin. The frontend needs the API URL before it can answer questions.
2. For a fresh installation, create a Render Blueprint from [render.yaml](render.yaml). The hosted instance already uses a Render web service in Singapore. Enter the Vercel production origin as ECHO_ORIGIN. The Blueprint selects a free Python web service. Confirm availability in the hosting account.
3. Set VITE_API_URL to the Render service origin in Vercel and redeploy the frontend. Add the generation service key only in the Render environment for model-generated passages.
4. Check /health for ready=true and review=false. In the deployed browser, open a comparison, stop a response and map a sample requirement. For a live generation check, ask how Agentic RAG Assistant works and check for a sourced answer without a fallback notice. The health indicator only reports key configuration.

Free services can take time to start. The client retries startup for about 90 seconds and switches to a Vercel proxy if direct health checks fail. When changing the backend host, update both VITE_API_URL and the rewrite destinations and connect-src policy in frontend/vercel.json. The API limits requests per client per process. Review proxy identity handling and shared throttling before scaling horizontally.

Run `uv run --with playwright python v3_test.py` against the same preview to check role import, public presentations, preference deletion and simulated cloud playback. The test needs no speech credentials.
