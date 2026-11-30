# BolSaathi — Voice-First AI Career & Scholarship Assistant 🇮🇳

> **Project Status: Under Active Development (Working Prototype)**
>
> BolSaathi is not yet a production-ready platform. Core prototype features are implemented, while UI/UX improvements, workflow refinement, voice reliability testing, and integration of verified live opportunities are ongoing.

## Overview

BolSaathi is an offline-ready Progressive Web App (PWA) designed to help Indian students discover and understand **internships, apprenticeships, entry-level jobs, and scholarships** through multilingual voice and text interactions.

The platform focuses on students who face language barriers, limited career guidance, or difficulties navigating complex opportunity portals.

BolSaathi supports Hindi, Hinglish, English (India), Marathi, and Tamil.

## The Problem

Many Indian students struggle to find opportunities relevant to their education, skills, location, and financial circumstances.

- Opportunities are scattered across multiple websites.
- Eligibility requirements can be difficult to understand.
- Students may be less comfortable using English-only platforms.
- Application deadlines and required documents are easy to miss.
- Students often lack personalized career guidance.

## Our Solution

BolSaathi aims to simplify opportunity discovery through a voice-first, student-friendly experience.

Students can:

1. Speak or type their career goals.
2. Create and review their personal profiles.
3. Discover relevant opportunities.
4. Understand eligibility requirements.
5. Prepare application drafts.
6. Practice interview questions.
7. Save applications and track deadlines.
8. Follow a personalized career progression roadmap.

## Current Product Status

**Status: Working Prototype — Development in Progress**

An initial functional prototype is available with six main screens, deterministic eligibility matching, multilingual browser voice integration, demo opportunities, and sandbox application workflows.

However, BolSaathi is **not yet fully completed or publicly launched**.

### Development Priorities

- **UI/UX Improvements:** Refine visual design, navigation, accessibility, mobile responsiveness, and overall usability.
- **Workflow Improvements:** Improve the complete journey from student onboarding to opportunity discovery, application guidance, and tracking.
- **Voice Assistant:** Improve multilingual recognition, response quality, fallback handling, and real-device reliability.
- **Verified Opportunity Data:** Integrate genuine internships, apprenticeships, entry-level jobs, and scholarships from trusted sources.
- **AI Assistance:** Improve conversational guidance and interview preparation while maintaining privacy and cost controls.
- **Testing:** Expand functional, accessibility, performance, privacy, and user-acceptance testing.
- **Production Readiness:** Implement secure backend services, authenticated integrations, monitoring, and deployment safeguards where required.

**Important:** The current opportunity dataset contains 16 fictional demonstration listings. Sandbox submissions are not real applications.

## Key Features

### 1. Home — Voice Assistant
- Multilingual voice and text interactions
- Microphone interface with waveform animation
- Editable live transcription
- Spoken response playback
- Hindi, Hinglish, English, Marathi, and Tamil support
- Text input fallback
- Demonstration mode
- Optional AI-powered chat

### 2. Student Profile
- Educational qualification and field of study
- City, state, and age
- Study year and annual family income
- Preferred opportunity categories
- Stipend preferences
- Confirmation of uncertain information

### 3. Discover Opportunities
- Internships
- Apprenticeships
- Entry-level jobs
- Scholarships
- Deterministic eligibility matching
- Matched / Not Matched / Information Needed results
- Explanation of eligibility criteria
- Personalized Career Progression Roadmap

Current listings are clearly labelled:

**DEMO DATA – not a live opportunity.**

### 4. Application Assistance
- Application draft preparation
- Review of important details
- Explicit confirmation before sandbox submission
- Official portal guidance
- Safe external application links

Sandbox submissions are labelled:

**SANDBOX – no real application sent.**

### 5. My Applications
- User-maintained application tracking
- Document preparation checklist
- Deadline reminders
- Local calendar export using ICS
- Application status management

Application statuses are not automatically verified against employer portals.

### 6. Interview & Privacy
- One-question-at-a-time interview practice
- Feedback on clarity, relevance, and structure
- Optional OpenAI-powered interview coaching
- Local-storage consent controls
- JSON data export
- Local data deletion
- Guardian-consent placeholder requiring legal review

## Technology & Architecture

| Component | Technology |
|---|---|
| Frontend | React, Vite, TypeScript |
| Application Type | Progressive Web App |
| Speech Recognition | Browser Web Speech API |
| Text-to-Speech | Browser Speech Synthesis |
| AI Chat | Optional OpenAI or Groq integration |
| Eligibility Matching | Deterministic rule-based matching |
| Demo Data | Local JSON dataset |
| Local Persistence | Browser localStorage |
| Application Submission | MockSubmissionAdapter |
| Calendar Reminders | ICS file generation |
| Containerization | Docker and Docker Compose |

## Installation

### Requirements

- Node.js and npm
- Modern web browser
- Optional Docker installation
- Optional API credentials for online AI features

### Run Locally

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

### Run with Docker

```bash
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
npm run preview
```

## Optional AI Configuration

The core demo workflows do not require paid AI services or API keys.

For optional AI features:

1. Copy `.env.example` to `.env.local`.
2. Configure `OPENAI_API_KEY` for OpenAI-powered chat and optional interview coaching.
3. Configure `GROQ_API_KEY` in the server environment if using Groq.
4. Restart the development server.

The documented default OpenAI model is `gpt-4o-mini`, and the default Groq model is `openai/gpt-oss-120b`.

**Security:** Never commit API keys, secrets, or populated environment files to GitHub. Production AI requests require a secure server environment, authentication, and request limits.

## Offline Support and Limitations

- Local demonstration listings and rule-based matching can work without an online AI connection.
- Supported browser speech features may require connectivity and browser-specific services.
- Microphone availability varies by browser and device.
- Text input remains available when speech recognition is unsupported.
- Local data persistence requires appropriate consent.
- Full production offline reliability requires further device testing.

## Prototype Acceptance Tests

| Area | Reported Result |
|---|---|
| Vite build and initial bundle size | Pass |
| Six screens and anti-fraud notice | Pass |
| Multilingual provider interfaces | Pass |
| Unconfirmed profile field handling | Pass |
| Eligibility matching across 16 demo listings | Pass |
| Sandbox submission confirmation | Pass |
| Consent-gated local storage | Pass |
| Headless browser microphone hardware capture | Not verified |

These results describe prototype-level testing. Additional end-to-end testing on real devices is required before production launch.

## Future Development Roadmap

### Phase 1 — UI/UX and Core Workflows
- Improve dashboard and navigation
- Optimize the mobile experience
- Refine onboarding and student profiles
- Improve discovery, application, and tracking flows

### Phase 2 — Voice and AI Improvements
- Enhance multilingual conversations
- Improve speech recognition reliability
- Evaluate BHASHINI integration
- Improve interview coaching and personalized guidance

### Phase 3 — Verified Opportunities
- Integrate trusted internship and apprenticeship sources
- Integrate verified scholarship information
- Add employer career opportunities
- Validate source authenticity and listing expiry
- Improve eligibility filtering

### Phase 4 — Testing and Pilot Launch
- Complete functional and security testing
- Test on budget Android smartphones
- Run student usability sessions
- Collaborate with college placement cells
- Collect feedback and improve the product

### Phase 5 — Production Expansion
- Build secure production integrations
- Add scalable opportunity ingestion
- Improve monitoring and analytics
- Expand support for additional Indian languages
- Explore partnerships with educational institutions

## Initial Launch Plan

BolSaathi plans to begin with a 90-day campus pilot after the essential workflows and verified opportunity integrations are ready.

**Days 1–30:** Refine the product, test Hindi and Hinglish support, curate verified opportunities, and approach college placement cells.

**Days 31–60:** Conduct campus demonstrations, invite early student users, collect feedback, and measure successful opportunity matching.

**Days 61–90:** Improve the platform based on real user feedback, assess engagement, and explore expansion through participating colleges.

The initial proposed pilot targets three colleges, with up to 600 student invitations and a goal of 100 students reviewing an opportunity match. These are planning targets, not achieved user metrics.

## Safety and Privacy

BolSaathi is designed around student safety and transparency.

- Clearly distinguish demo data from real opportunities.
- Require confirmation before consequential actions.
- Avoid automatically submitting applications without permission.
- Explain eligibility rather than making unsupported guarantees.
- Provide data controls and privacy notices.
- Direct users to trusted official sources.

**Safety Notice: Real jobs and scholarships never ask you to pay.**

## Project Vision

Our vision is to make career and educational opportunities easier to discover, understand, and pursue for every Indian student, regardless of language, location, or technical confidence.

BolSaathi is being developed toward a future where students can simply ask for opportunities in their preferred language and receive clear, relevant, and actionable guidance.

---

**BolSaathi — Speak. Discover. Learn. Apply.**

*Built for Indian students. Currently under active development.*
