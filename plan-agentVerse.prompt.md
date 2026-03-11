# Plan: AgentVerse — AI Developer Community & Agent Marketplace

## Core Vision
AgentVerse is a **community platform built exclusively for AI developers and AI users**. Developers build, deploy, and sell AI agents — users discover, buy, and run them for specific tasks. Think **GitHub meets App Store, but only for AI agents**.

### Target Audience (ONLY)
- **AI Developers** — build agents using any LLM (OpenAI, Claude, Gemini, DeepSeek, Qwen, Llama, Mistral, etc.), deploy code + workflows to the community, earn revenue
- **AI Users** — discover and buy task-specific agents, run them via playground or API, rate and review

### What Makes This Different
- **Code & Workflow Deployment** — sellers don't just list agents, they deploy actual code and workflow definitions to the platform
- **Multi-Model Support** — every major AI model is a first-class citizen: OpenAI (GPT-4o, o1), Anthropic (Claude 3.5/4), Google (Gemini 2.0), DeepSeek (V3, R1), Qwen (2.5), Meta (Llama 3.3), Mistral (Large), Cohere (Command R+)
- **Rankings & Leaderboards** — best agents ranked by sales, ratings, tasks completed, response quality — broken down by model, category, and time period
- **Community-Driven** — forums, challenges, builder profiles, reputation scores — the community IS the product

**TL;DR**: Build AgentVerse feature-by-feature, community + agent deployment first. Mock JSON data, JWT-only auth, local dev. React+TS+Vite frontend, FastAPI backend. 14 phases, each independently verifiable.

---

## Phase 1: Project Scaffolding + Design System
1. **Frontend scaffold** — Vite + React + TS, install all deps (TailwindCSS, Redux Toolkit, Framer Motion, Lucide React, Recharts, etc.), configure cyberpunk dark theme (`#0a0a0f` bg, `#7c3aed` violet, `#06b6d4` cyan), Inter + JetBrains Mono fonts, path aliases
2. **Design system** — 10 reusable UI components: Button, Card (glassmorphism + backdrop-blur), Badge, Modal, Input, Avatar, StarRating, Tabs, Spinner, Tooltip — all with neon glow hover effects
3. **Layout components** — Navbar (sticky, search, auth buttons, notification bell), Sidebar (desktop), MobileNav (bottom tabs), Footer, PageWrapper
4. **Redux store + RTK Query base** — configureStore, typed hooks, base API config pointing to `localhost:8000`
5. **Router** — React Router v6 with `createBrowserRouter`, all route stubs with lazy-loaded pages, Suspense fallback
6. **Backend scaffold** — FastAPI app, CORS for localhost:5173, pydantic-settings config, JWT security utils (password hash with bcrypt, token create/verify with python-jose), health check
7. **Mock data layer** — MockDB class loading JSON at startup. Seed files:
   - `users.json` — 10 seed AI developers and users
   - `agents.json` — 20 seed agents across categories, each tagged with its underlying AI model (GPT-4o, Claude 3.5, Gemini 2.0, DeepSeek V3, Qwen 2.5, Llama 3.3, etc.)
   - `categories.json` — AI-developer-focused categories (see Phase 3)
   - `models.json` — all supported AI models with metadata (provider, name, icon, capabilities, context window, pricing tier)
   - `reviews.json`, `discussions.json`, `leaderboard.json`

**Verify**: `npm run dev` shows dark-themed skeleton; `uvicorn` serves `/health`

---

## Phase 2: Authentication
1. Backend: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `GET /auth/me`, `POST /auth/logout` — JWT with 15min access + 7d refresh tokens, passwords hashed with bcrypt
2. Frontend: `authSlice` + `authApi` (RTK Query), Login page, Register page (role selection: buyer/seller), `ProtectedRoute` wrapper, `useAuth` hook

**Verify**: Register → login → access protected routes → logout flow works end-to-end

---

## Phase 3: Agent CRUD + Listings
1. Backend: `GET/POST/PATCH/DELETE /agents`, with pagination, category/tag/price/rating/model filters and sort
2. Frontend:
   - `AgentCard` — avatar, name, tagline, **AI model badge** (e.g., "GPT-4o", "Claude 3.5"), category badge, tags, stars, pricing, tasks counter, sales count, verified badge
   - `AgentGrid`, `CategoryGrid`, `SearchBar`, `FilterPanel` (includes **model filter**: OpenAI / Claude / Gemini / DeepSeek / Qwen / Llama / Mistral / All)
   - `ModelBadge` — color-coded badge per AI provider (green=OpenAI, orange=Claude, blue=Gemini, purple=DeepSeek, red=Qwen, indigo=Llama)
3. Pages:
   - **Home** — hero section ("The Community for AI Developers"), search bar, CTA ("Deploy Your Agent" / "Find an Agent"), featured carousel, category grid, **Top Ranked Agents** section, **Most Sold This Week**, live stats bar (total agents, tasks today, active developers)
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
   - Stats: total agents deployed, total sales, total tasks served, avg rating, **reputation score**
   - Earned badges: "Top Builder", "100 Sales", "Community Helper", "Challenge Winner"
   - Recent activity timeline
3. **Discussion Forums** — developer-to-developer discussions:
   - Thread categories: `General`, `Agent Building`, `Model Comparison`, `Bug Reports`, `Feature Requests`, `Show & Tell`
   - Thread list with search, single thread with replies + code blocks, create thread form, reply form
   - Markdown support with syntax highlighting (developers posting code)
4. **Rankings & Leaderboards** (core feature):
   - **🏆 Most Sold Agents** — all time + this month + this week (the "App Store charts")
   - **⭐ Top Rated Agents** — by avg rating + review count
   - **🔥 Trending Agents** — fastest growing in tasks/sales
   - **🏅 Top Builders** — developers ranked by total sales + avg rating + agent count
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

**Verify**: Full agent deploy lifecycle through UI; charts render; review responses work; model selection works in deploy form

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
- **Frontend** (~65 files): `tailwind.config.ts`, `src/store/`, `src/routes/`, `src/components/ui/*` (10), `src/components/layout/*` (5), `src/components/agent/*`, `src/components/community/*`, `src/components/models/*` (ModelBadge, ModelCard, ModelHub), `src/features/{auth,agents,community,models}/*`, `src/pages/*` (16 pages incl. ModelHub, ModelDetail)
- **Backend** (~35 files): `app/main.py`, `app/core/{config,security}.py`, `app/db/memory.py`, `app/data/*.json` (9 mock data files incl. `models.json`), `app/api/v1/endpoints/*` (12 route files incl. models), `app/models/*`, `app/services/*`

## Decisions
- **No database** — all data in-memory from JSON; swap `db/memory.py` for SQLAlchemy later
- **No OAuth** — JWT email/password only; add Google OAuth later
- **No Stripe** — mock payments; add Stripe integration later
- **Community + rankings first** — Phases 5-6 before Phases 8-11
- **All major AI models** — OpenAI, Claude, Gemini, DeepSeek, Qwen, Llama, Mistral, Cohere all represented in mock data and UI
- **AI developers only** — categories, UI copy, features all oriented toward developers building and using AI agents
- **Code transparency** — sellers deploy code/workflows that buyers can inspect (builds trust)
- **15% commission model** defined but not enforced until Stripe is real
- **Feature isolation** — each phase is a complete, verifiable unit

## Further Considerations
1. **Persistence across restarts**: Mock data resets on backend restart. Option A: accept it (simpler) / Option B: write back to JSON on mutations (more realistic). **Recommend A for now.**
2. **Estimated file count**: ~100 files total. Each phase adds 5-15 files. Phase 1 is the largest (~35 files).
3. **Testing**: No tests planned initially to keep pace. Can add pytest (backend) + vitest (frontend) as a dedicated phase later.
4. **Future: Real model execution**: When ready, the playground can call actual LLM APIs (OpenAI, Anthropic, Google, etc.) instead of mock responses. The model selection infrastructure is already in place.
