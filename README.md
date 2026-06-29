# BrieFeed 

BrieFeed is a high-end, minimal editorial RSS reader and news briefing console built using **Next.js**, **Three.js WebGL**, and **Prisma**. It is designed to deliver a premium, undistracted intelligence feed that filters clutter and focuses purely on high-fidelity information.

---

## Why BrieFeed?

Modern digital media is congested. Regular news sites are bloated with:
*   **Filler Content**: Endless paragraphs designed for SEO indexing rather than reader speed.
*   **Clickbait & Sensationalism**: Headlines that misrepresent facts to drive clicks.
*   **Visual Noise**: Auto-playing video ads, newsletter popups, tracking cookie banners, and cluttered sidebar widgets.

**BrieFeed** strips all of this away. It aggregates global intelligence across World, Nation, Business, Science, and Sports feeds and presents it in a unified, luxurious editorial template. With AI briefings that synthesize complex articles in under 30 seconds, it provides clean, objective, and dense information retrieval.

---

## Features

### 1. AI-Driven Speed Briefings
*   **Instant Synthesis**: Generates professional, multi-sentence briefings in under 30 seconds using OpenRouter LLM endpoints.
*   **Anti-Hallucination Guardrails**: Strict parser controls prevent the LLM from repeating headlines as summaries, falling back gracefully to clean notifications if sources lack context.

### 2. Time Machine (Historical & Archive Lookup)
*   **On This Day**: Access curated historical milestones for the current calendar date pulled dynamically from Wikipedia.
*   **Headline Lookup**: Fetch real archived headlines and summaries from any specific historical date.

### 3. Smooth Momentum Scrolling
*   Integrated **Lenis** smooth momentum scroll wrapper for buttery-smooth scrolling on trackpads and mousewheels.
*   Smart event filters bypass scroll interception inside Radix UI modals, enabling responsive native scrolling for modal cards.

---

## Technology Stack

*   **Framework**: Next.js (App Router, Turbopack, Server API endpoints)
*   **3D Graphics**: Three.js (WebGL renderer, dynamic buffers, custom CanvasTexture)
*   **Smooth Scroll**: Lenis Scroll Engine
*   **Animations**: Framer Motion & Radix UI
*   **Database**: Prisma ORM
*   **Styling**: Tailwind CSS & Custom CSS

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory and configure your credentials:
```env
DATABASE_URL="your-database-url"
OPENROUTER_API_KEY="your-openrouter-key"
```

### 3. Run Development Server
```bash
npm run dev
```
Currently deployed at https://briefeed.onrender.com
