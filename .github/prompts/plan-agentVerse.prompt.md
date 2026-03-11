# Plan: AgentVerse — AI Developer Community & Agent Marketplace


## The Problem

There's an explosion of **vibe coders** — developers using AI coding tools (Claude, Cursor, Copilot, Bolt, Lovable, Replit Agent, etc.) to build incredible agents and agentic workflows. But three critical problems exist:

1. **No central place to share, discover, and monetize AI agents.** Thousands of cool agents are built every day but live in scattered GitHub repos, Twitter threads, and Discord servers with no visibility.
2. **AI-assisted development hits a wall.** Builders start with a great idea, get 60-70% done using AI, then the AI hits context limits, loses coherence, and the project stalls. There are **thousands of half-built, promising projects abandoned mid-development** because the original builder couldn't push past the AI's limitations alone.
3. **No bridge between idea people and execution people.** Managers, PMs, and junior devs have brilliant ideas. Senior developers have the skills to architect and finish projects. But there's no structured environment connecting them.

**AgentVerse solves all three.** It's the place where vibe-coded projects come to life — either as finished marketplace agents or as open projects seeking senior developers to take them to production.

---

## Core Vision
AgentVerse is a **community platform built exclusively for AI developers and AI users**. It combines an **agent marketplace** (deploy, discover, buy, run AI agents) with a **collaborative project board** (post half-built projects, get ranked, attract senior developers to finish them). Think **GitHub meets App Store meets Upwork, but only for AI agents**.

### Target Audience (ONLY)
- **AI Developers (Builders)** — build agents using any LLM (OpenAI, Claude, Gemini, DeepSeek, Qwen, Llama, Mistral, etc.), deploy code + workflows to the community, earn revenue
- **Vibe Coders (Starters)** — have great ideas, start building with AI tools, post their half-built projects to attract experienced developers to help finish and polish them
- **Senior Developers (Finishers)** — browse promising projects ranked by idea quality and development progress, pick up where vibe coders left off, earn co-builder credit and revenue share
- **AI Users** — discover and buy task-specific agents, run them via playground or API, rate and review

### What Makes This Different
- **Project Rescue Board** — the killer feature. Vibe coders post half-built projects with their idea, current progress, tech stack, and what's blocking them. The community ranks projects by idea quality + development maturity. Senior devs browse top-ranked projects like a "job board for interesting AI projects" and claim them to finish. Successfully completed projects can be deployed to the marketplace with shared credit.
- **Idea-to-Production Pipeline** — every project has a clear status: `💡 Idea` → `🚧 In Progress` → `🔍 Seeking Developer` → `👥 Claimed` → `🧪 In Review` → `🚀 Production Ready` → `📦 Listed on Marketplace`. The community can see and track this journey.
- **Community-Ranked Projects** — projects are ranked by: idea upvotes, code quality score (basic static analysis), development completion %, community reviews by senior devs, and production-readiness assessment. A new developer can browse the "Top Ideas Seeking Developers" leaderboard and pick their next project.
- **Code & Workflow Deployment** — sellers don't just list agents, they deploy actual code and workflow definitions to the platform
- **Multi-Model Support** — every major AI model is a first-class citizen: OpenAI (GPT-4o, o1), Anthropic (Claude 3.5/4), Google (Gemini 2.0), DeepSeek (V3, R1), Qwen (2.5), Meta (Llama 3.3), Mistral (Large), Cohere (Command R+)
- **Rankings & Leaderboards** — best agents ranked by sales, ratings, tasks completed, response quality — broken down by model, category, and time period. Plus project board rankings.
- **Community-Driven** — forums, challenges, builder profiles, reputation scores, project collaboration — the community IS the product

**TL;DR**: Build AgentVerse feature-by-feature, community + agent deployment + project board first. Mock JSON data, JWT-only auth, local dev. React+TS+Vite frontend, FastAPI backend. 15 phases, each independently verifiable.

---

## Phase 1: Project Scaffolding + Design System
1. **Frontend scaffold** — Vite + React + TS, install all deps (TailwindCSS, Redux Toolkit, Framer Motion, Lucide React, Recharts, etc.), configure cyberpunk dark theme (`#0a0a0f` bg, `#7c3aed` violet, `#06b6d4` cyan), Inter + JetBrains Mono fonts, path aliases
2. **Design system** — 10 reusable UI components: Button, Card (glassmorphism + backdrop-blur), Badge, Modal, Input, Avatar, StarRating, Tabs, Spinner, Tooltip — all with neon glow hover effects
3. **Layout components** — Navbar (sticky, search, auth buttons, notification bell), Sidebar (desktop), MobileNav (bottom tabs), Footer, PageWrapper
4. **Redux store + RTK Query base** — configureStore, typed hooks, base API config pointing to `localhost:8000`
5. **Router** — React Router v6 with `createBrowserRouter`, all route stubs with lazy-loaded pages, Suspense fallback
6. **Backend scaffold** — FastAPI app, CORS for localhost:5173, pydantic-settings config, JWT security utils (password hash with bcrypt, token create/verify with python-jose), health check
7. **Mock data layer** — MockDB class loading JSON at startup. Seed files:
   - `users.json` — 10 seed AI developers and users (mix of vibe coders, senior devs, and buyers)
   - `agents.json` — 20 seed agents across categories, each tagged with its underlying AI model (GPT-4o, Claude 3.5, Gemini 2.0, DeepSeek V3, Qwen 2.5, Llama 3.3, etc.)
   - `projects.json` — 12 seed projects at various stages: 3 ideas, 4 in-progress/seeking-developer, 2 claimed, 2 in-review, 1 production-ready — each with idea description, tech stack, completion %, blockers, upvotes
   - `categories.json` — AI-developer-focused categories (see Phase 3)
   - `models.json` — all supported AI models with metadata (provider, name, icon, capabilities, context window, pricing tier)
   - `reviews.json`, `discussions.json`, `leaderboard.json`

**Verify**: `npm run dev` shows dark-themed skeleton; `uvicorn` serves `/health`

---

## Phase 2: Authentication
1. Backend: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout` — JWT with 15min access + 7d refresh tokens, passwords hashed with bcrypt
2. Frontend: `authSlice` + `authApi` (RTK Query), Login page, Register page (role selection: buyer/seller/project-poster), `ProtectedRoute` wrapper, `useAuth` hook

**Verify**: Register → login → access protected routes → logout flow works end-to-end

---

## Phase 3: Agent CRUD + Listings
1. Backend: `GET/POST/PATCH/DELETE /agents`, with pagination, category/tag/price/rating/model filters and sort
2. Frontend:
   - `AgentCard` — avatar, name, tagline, **AI model badge** (e.g., "GPT-4o", "Claude 3.5"), category badge, tags, stars, pricing, tasks counter, sales count, verified badge
   - `AgentGrid`, `CategoryGrid`, `SearchBar`, `FilterPanel` (includes **model filter**: OpenAI / Claude / Gemini / DeepSeek / Qwen / Llama / Mistral / All)
   - `ModelBadge` — color-coded badge per AI provider (green=OpenAI, orange=Claude, blue=Gemini, purple=DeepSeek, red=Qwen, indigo=Llama)
3. Pages:
   - **Home** — hero section ("The Community for AI Developers"), search bar, dual CTA ("Deploy Your Agent" / "Find an Agent" + **"Rescue a Project"**), featured carousel, category grid, **Top Ranked Agents** section, **Most Sold This Week**, **🆘 Projects Seeking Developers** spotlight (top 3 stuck projects), live stats bar (total agents, tasks today, active developers, projects rescued)
   - **Explore** — full browse with filters (category, model, price, rating, sort by: most sold / top rated / trending / newest)
   - **Category** — filtered view per category
4. **AI-Developer-Focused Categories** (not generic business categories):
   - 🤖 **Code Assistants** — code review, bug fixing, refactoring, test generation
   - 📊 **Data & Analysis** — CSV/JSON analyzer, SQL generator, data pipeline agents
   - 📝 **Content Generation** — technical writing, documentation, README generator
   - 🔍 **RAG & Search** — document Q&A, knowledge base, semantic search agents
   - 🔗 **API & Integration** — API connector, webhook builder, MCP tools
   - 🛡️ **Security & Compliance** — vulnerability scanner, code auditor, SAST agents
   - ⚙️ **DevOps & Infra** — CI/CD helper, Dockerfile generator, K8s config agent
   - 🧠 **Research & Reasoning** — paper summarizer, math solver, multi-step reasoning
   - 🎨 **Multimodal** — image analysis, vision agents, audio transcription
   - 🔄 **Workflow & Orchestration** — multi-agent pipelines, A2A coordinators, agentic workflows

**Verify**: Home page renders all sections; Explore shows 20 agents with model badges; category/search/model filtering works

---

## Phase 4: Agent Detail Page + Deploy Flow
1. Full tabbed detail page:
   - **Overview Tab**: markdown description, **AI model used** (with model badge + link to model info), tech stack tags (`#langchain`, `#llamaindex`, `#crewai`, `#mcp`), screenshots
   - **Demo Tab**: live playground — chat-style input, run agent, see streamed response
   - **Code & Workflow Tab**: view the agent's code structure, workflow diagram (if multi-step), dependencies, environment requirements — this is what makes it a developer community (transparency)
   - **Pricing Tab**: free/pro/pay-per-task/enterprise tiers
   - **Reviews Tab**: star ratings + written reviews (placeholder, built in Phase 6)
   - **Metrics Tab**: uptime %, avg response time, tasks/day chart, total sales count, **model performance comparison** (if agent supports multiple models)
   - **API Docs Tab**: auto-generated endpoint docs for programmatic access
   - **Versions Tab**: changelog / version history
   - **Sidebar**: similar agents (same category + same model), creator's other agents, "Agents using same model" section
2. **Agent Playground** — chat-style input → `POST /agents/{id}/run` → mock response with typing effect, show token count + response time + model used
3. **Seller Deploy Flow** (key differentiator):
   - `POST /agents` accepts: name, description, category, **model** (dropdown of all supported models), code/workflow definition (text/JSON), pricing, tags
   - Sellers define their agent's workflow: single-prompt, multi-step chain, tool-using agent, multi-agent pipeline
   - The deploy form shows a preview of how the agent will appear in the marketplace
4. Backend: mock `/agents/{id}/run` endpoint (canned response per model type), `/agents/{id}/metrics` (mock data)

**Verify**: All tabs render; playground shows typed response with model badge; Code & Workflow tab shows agent structure; deploy form creates new agent

---

## Phase 5: Community Hub (PRIMARY FOCUS — THIS IS THE PRODUCT)
1. Backend: discussions CRUD, leaderboards, challenges, model rankings
2. **AI Developer Profiles** — `GET /users/{username}` public profile. Profile page:
   - Avatar, display name, bio, **"AI Stack"** (models they work with), GitHub link, skills badges
   - Agent portfolio grid (agents they've deployed)
   - Stats: total agents deployed, total sales, total tasks served, avg rating, **reputation score**, **projects posted**, **projects rescued**
   - Earned badges: "Top Builder", "100 Sales", "Community Helper", "Challenge Winner", **"Project Rescuer"** (completed 5+ stuck projects), **"Idea Machine"** (posted 10+ upvoted ideas)
   - Recent activity timeline
3. **Discussion Forums** — developer-to-developer discussions:
   - Thread categories: `General`, `Agent Building`, `Model Comparison`, `Bug Reports`, `Feature Requests`, `Show & Tell`, `Project Help` (linked from Project Board — devs ask technical questions about stuck projects)
   - Thread list with search, single thread with replies + code blocks, create thread form, reply form
   - Markdown support with syntax highlighting (developers posting code)
4. **Rankings & Leaderboards** (core feature):
   - **🏆 Most Sold Agents** — all time + this month + this week (the "App Store charts")
   - **⭐ Top Rated Agents** — by avg rating + review count
   - **🔥 Trending Agents** — fastest growing in tasks/sales
   - **🏅 Top Builders** — developers ranked by total sales + avg rating + agent count
   - **🦸 Top Rescuers** — senior devs ranked by projects completed (rescued from stuck state), quality of contributions, co-builder credits earned
   - **💡 Top Ideas** — projects ranked by idea score + community upvotes (discover the best unbuilt/half-built ideas)
   - **📊 Best by Model** — top agents per AI model (Best OpenAI Agent, Best Claude Agent, Best Gemini Agent, Best DeepSeek Agent, Best Qwen Agent, Best Llama Agent, etc.)
   - **📈 Model Popularity** — which AI models are most used across all agents (pie chart + trend)
   - Each leaderboard entry: rank, avatar/icon, name, key metric, trend arrow (↑↓), model badge
5. **Agent Challenges** — monthly community competitions:
   - Example: "Build the best RAG agent using Gemini 2.0" or "Best code reviewer under $5/mo"
   - Challenge cards: title, theme, deadline, prize, submissions count, required model (optional)
   - Detail page: rules, submissions gallery with voting, winner announcement
   - 3 mock challenges (1 active, 1 upcoming, 1 completed with winner)
6. **Model Hub** — dedicated page showing all supported AI models:
   - Model cards: provider logo, model name, capabilities, context window, speed tier
   - Per-model stats: how many agents use it, avg rating of agents on this model, top 3 agents
   - Model comparison table

**Verify**: Community hub renders all sections; discussions work with code blocks; leaderboards show "Most Sold", "Best by Model"; profiles show developer portfolios; Model Hub displays all models

---

## Phase 5.5: Project Rescue Board (THE DIFFERENTIATOR — SOLVES THE VIBE CODER PROBLEM)

This is the feature that makes AgentVerse unique. It addresses the #1 pain point: **vibe coders start great projects with AI, get stuck at 60-70% completion, and abandon them.** The Project Board gives these half-built projects a second life.

1. **Backend**: Full project CRUD + ranking system
   - `GET /projects` — list all projects with filters (status, category, model, completion %, sort by: top ideas / most upvoted / seeking developers / newest)
   - `POST /projects` — create a new project posting (requires auth). Fields: title, idea_description (markdown), current_status, tech_stack, ai_models_used, repo_url (optional), completion_percentage, blockers (what's stuck), screenshots, desired_skills
   - `PATCH /projects/{id}` — update project (owner or claimed developer only)
   - `DELETE /projects/{id}` — remove project (owner only)
   - `POST /projects/{id}/upvote` — upvote an idea (one per user)
   - `POST /projects/{id}/claim` — senior dev claims a project to work on (changes status to `claimed`)
   - `POST /projects/{id}/review` — community review: score the project's idea (1-5), code quality (1-5), production-readiness (1-5), and leave feedback
   - `GET /projects/{id}/reviews` — get all project reviews
   - `PATCH /projects/{id}/status` — update project status through the pipeline
   - `GET /projects/leaderboard` — ranked projects by composite score (idea_score × 0.3 + code_quality × 0.3 + completion × 0.2 + upvotes_normalized × 0.2)

2. **Project Status Pipeline** — every project moves through stages:
   - `💡 Idea` — just an idea posted, no code yet. Community votes on whether the idea is worth building.
   - `🚧 In Progress` — actively being built (by original poster or with AI tools)
   - `🔍 Seeking Developer` — the builder is stuck and needs help. This is the KEY status. Shows up prominently in the "Rescue Board."
   - `👥 Claimed` — a senior developer has claimed it and is working on it
   - `🧪 In Review` — development complete, under community review for production-readiness
   - `🚀 Production Ready` — reviewed and approved by community
   - `📦 Listed on Marketplace` — successfully deployed as a marketplace agent

3. **Frontend — Project Board Page** (`/projects`):
   - **Hero**: "Great Ideas Shouldn't Die. Finish What AI Started." — explains the concept
   - **Three-column layout** (or tabs on mobile):
     - **🔥 Top Ideas** — highest-voted ideas, sorted by community upvotes
     - **🆘 Seeking Developer** — projects stuck mid-development, ranked by idea score + completion %. This is the money column — senior devs browse here.
     - **🚀 Recently Completed** — success stories showing the idea → production journey
   - **Filters**: category, AI model used, tech stack, completion range (0-100% slider), status, sort by
   - **Project Card**: title, status badge (color-coded), completion % bar, idea score (stars), tech stack tags, AI model badges, upvote count, "X blockers", time posted, poster avatar
   - **"Post Your Project" CTA** button (prominent, for vibe coders)

4. **Frontend — Project Detail Page** (`/projects/:id`):
   - **Header**: title, status badge, completion % ring, poster info, upvote button, claim button (if seeking developer)
   - **Idea Tab**: full markdown description of the idea, the vision, target users
   - **Progress Tab**: what's been built so far, screenshots, current completion %, what AI tools were used (e.g., "Built with Claude + Cursor"), link to repo if public
   - **Blockers Tab**: detailed description of what's stuck — "AI lost context after 50 messages", "Authentication flow breaks", "Can't figure out the deployment pipeline", etc.
   - **Tech Stack Tab**: languages, frameworks, AI models, dependencies — so a senior dev can assess if they have the skills
   - **Reviews Tab**: community reviews with scores for idea quality, code quality, production-readiness
   - **Activity Timeline**: status changes, claims, reviews, comments — full history
   - **Sidebar**: similar projects, poster's other projects, "Projects using same tech stack"

5. **Frontend — Post Project Form** (`/projects/new`):
   - Step 1: Idea — title, description (rich markdown editor), category, target users
   - Step 2: Progress — current status, completion %, what's been built, repo URL, screenshots
   - Step 3: Tech Stack — AI models used, frameworks, languages, dependencies
   - Step 4: Help Needed — blockers description, desired skills in a finisher, revenue share offer (optional)
   - Preview before posting

6. **Project Ranking Algorithm** (displayed on leaderboard):
   - **Idea Score** (30%) — average of community idea ratings (1-5 stars)
   - **Code Quality Score** (30%) — average of community code quality ratings
   - **Completion Score** (20%) — higher completion = closer to production = higher score
   - **Community Interest** (20%) — normalized upvote count + number of reviews + number of claim attempts
   - Composite score displayed as a single number (0-100) with breakdown tooltip

7. **Integration with Marketplace** — when a project reaches `🚀 Production Ready`:
   - One-click "Deploy to Marketplace" converts the project into a full marketplace agent listing
   - Both the original idea poster and the finisher developer get co-builder credit
   - Revenue share is defined in the project terms (e.g., 60/40, 50/50)

8. **Mock Data**: `projects.json` with 12 seed projects showing the full lifecycle:
   - 3 at `💡 Idea` stage (just ideas with upvotes, no code)
   - 2 at `🚧 In Progress` (partially built, 30-50% complete)
   - 2 at `🔍 Seeking Developer` (stuck at 60-70%, detailed blockers listed)
   - 2 at `👥 Claimed` (a senior dev is working on them)
   - 2 at `🧪 In Review` (development done, under community review)
   - 1 at `🚀 Production Ready` (success story, about to be listed)

**Verify**: Project Board page renders three columns; can post a new project; upvoting works; claiming a project changes status; reviews with scoring work; leaderboard shows ranked projects; project detail page shows all tabs; filtering and sorting work

---

## Phase 6: Reviews & Ratings
1. Backend: `GET/POST /agents/{id}/reviews`, `PATCH /reviews/{id}/helpful` — one review per user per agent, recalculate avg_rating
2. Frontend: ReviewList, ReviewForm (star picker + text), ReviewSummary (rating distribution bars), helpful toggle

**Verify**: Submit review → appears in list → avg rating updates → helpful vote works

---

## Phase 7: Marketplace Search & Filters Enhancement
1. Backend: `GET /search` with keyword matching + all filters combined, `GET /categories`, `GET /trending`, `GET /featured`, `GET /models` (list all AI models)
2. Frontend: debounced search with suggestions dropdown, filters:
   - **Model filter** — multi-select: OpenAI, Claude, Gemini, DeepSeek, Qwen, Llama, Mistral, Cohere, Other
   - **Category filter** — all 10 AI-dev categories
   - **Price range** — slider
   - **Rating filter** — minimum stars
   - **Sort by** — Most Sold, Top Rated, Trending, Newest, Most Tasks
   - **Tag filter** — `#langchain`, `#llamaindex`, `#crewai`, `#mcp`, `#rag`, `#multimodal`, etc.
   - URL param sync (shareable filter URLs)
3. **Model-specific browse pages** — `/models/:slug` (e.g., `/models/openai`) shows all agents built on that model

**Verify**: Search + all filters work independently and combined; model browse pages work; URLs are shareable

---

## Phase 8: Buyer Dashboard
Tabs: My Agents, Credit Wallet (balance + history), Usage Analytics (per-agent charts), Wishlist (add/remove), Notifications
**Verify**: All tabs render with mock data; wishlist toggle works

---

## Phase 9: Seller (Developer) Dashboard
Tabs:
- **My Deployed Agents** — list of all agents with status (live/draft/under review), edit, publish/unpublish, delete
- **Deploy New Agent** — full deploy flow: name, description, category, **select AI model**, upload code/workflow definition, set pricing, tags, screenshots
- **Revenue** — earnings graph (line chart + period toggle), payout history, revenue by agent, revenue by model
- **Analytics** — views, clicks, purchases, tasks executed, churn rate, **which models drive most sales**
- **Reviews Manager** — all reviews on your agents, respond to reviews
- **Sales Rankings** — where your agents rank in leaderboards
- **My Projects** — projects you posted to the Project Board, their current status, who claimed them, reviews received
- **Claimed Projects** — projects you've claimed as a senior developer, your progress, co-builder agreements

**Verify**: Full agent deploy lifecycle through UI; charts render; review responses work; model selection works in deploy form; project management works

---

## Phase 10: Notifications
Backend: `GET /notifications`, `PATCH /notifications/{id}/read`, `PATCH /notifications/read-all`
Frontend: bell icon with unread badge, dropdown, full notifications page

---

## Phase 11: Payments & Credits (Mock)
Mock credit purchase flow (no Stripe), credit pack selection, credit deduction on playground runs, free tier limit (10/day), transaction history

---

## Phase 12: Admin Panel
Admin-only panel: user management (role/ban), agent moderation (verify/reject), category CRUD, revenue overview

---

## Phase 13: Real-Time (WebSocket)
WebSocket at `ws://localhost:8000/ws/{user_id}`, live notifications, live stats bar, live credit updates

---

## Phase 14: Polish & Animations
Framer Motion page transitions, hero particles, card hover glows, skeleton loading states, responsive at all breakpoints, 404 page, empty states

---

## Supported AI Models (First-Class Citizens)

| Provider | Models | Badge Color |
|----------|--------|-------------|
| **OpenAI** | GPT-4o, GPT-4o-mini, o1, o1-mini, o3-mini | `#10b981` green |
| **Anthropic** | Claude 4 Opus, Claude 4 Sonnet, Claude 3.5 Sonnet, Claude 3.5 Haiku | `#f59e0b` orange |
| **Google** | Gemini 2.0 Flash, Gemini 2.0 Pro, Gemini 1.5 Pro | `#3b82f6` blue |
| **DeepSeek** | DeepSeek V3, DeepSeek R1, DeepSeek Coder V2 | `#8b5cf6` purple |
| **Alibaba** | Qwen 2.5, Qwen 2.5-Coder, Qwen-VL | `#ef4444` red |
| **Meta** | Llama 3.3 70B, Llama 3.1 405B, Code Llama | `#6366f1` indigo |
| **Mistral** | Mistral Large, Mistral Medium, Codestral | `#ec4899` pink |
| **Cohere** | Command R+, Command R | `#14b8a6` teal |
| **Custom/Open** | Any self-hosted or fine-tuned model | `#6b7280` gray |

Each agent in the marketplace is tagged with its underlying model. Users can filter, compare, and browse by model.

---

## Relevant Files
- **Frontend** (~75 files): `tailwind.config.ts`, `src/store/`, `src/routes/`, `src/components/ui/*` (10), `src/components/layout/*` (5), `src/components/agent/*`, `src/components/community/*`, `src/components/models/*` (ModelBadge, ModelCard, ModelHub), `src/components/projects/*` (ProjectCard, ProjectBoard, ProjectForm, ProjectStatusBadge, ProjectScoreRing), `src/features/{auth,agents,community,models,projects}/*`, `src/pages/*` (19 pages incl. ModelHub, ModelDetail, ProjectBoard, ProjectDetail, PostProject)
- **Backend** (~40 files): `app/main.py`, `app/core/{config,security}.py`, `app/db/memory.py`, `app/data/*.json` (10 mock data files incl. `models.json`, `projects.json`), `app/api/v1/endpoints/*` (13 route files incl. models, projects), `app/models/*`, `app/services/*`

## Decisions
- **No database** — all data in-memory from JSON; swap `db/memory.py` for SQLAlchemy later
- **No OAuth** — JWT email/password only; add Google OAuth later
- **No Stripe** — mock payments; add Stripe integration later
- **Community + rankings + project board first** — Phases 5-5.5 before Phases 8-11
- **Project Board is the differentiator** — this solves a real, unserved pain point (stuck vibe-coded projects). Prioritize it.
- **All major AI models** — OpenAI, Claude, Gemini, DeepSeek, Qwen, Llama, Mistral, Cohere all represented in mock data and UI
- **AI developers only** — categories, UI copy, features all oriented toward developers building and using AI agents
- **Code transparency** — sellers deploy code/workflows that buyers can inspect (builds trust)
- **Co-builder model** — when a senior dev rescues a project, both original poster and finisher get credit + revenue share
- **15% commission model** defined but not enforced until Stripe is real
- **Feature isolation** — each phase is a complete, verifiable unit

## Further Considerations
1. **Persistence across restarts**: Mock data resets on backend restart. Option A: accept it (simpler) / Option B: write back to JSON on mutations (more realistic). **Recommend A for now.**
2. **Estimated file count**: ~115 files total. Each phase adds 5-15 files. Phase 1 is the largest (~35 files).
3. **Testing**: No tests planned initially to keep pace. Can add pytest (backend) + vitest (frontend) as a dedicated phase later.
4. **Future: Real model execution**: When ready, the playground can call actual LLM APIs (OpenAI, Anthropic, Google, etc.) instead of mock responses. The model selection infrastructure is already in place.
5. **Future: GitHub Integration**: Connect to GitHub repos for automatic progress tracking, commit history, and code quality assessment on Project Board projects.
6. **Future: AI-Assisted Project Matching**: Use AI to match stuck projects with the right senior developers based on skills, tech stack, and past rescue history.
7. **Anti-abuse on Project Board**: Rate-limit project postings (max 3 active per user), require minimum description quality, community flagging for low-effort posts. Implement in a future moderation phase.
