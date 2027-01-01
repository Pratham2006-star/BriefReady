# BriefReady

> **From vague request to agreed brief.**\
> *Nothing assumed. Everything traceable.*

BriefReady is a web application that helps freelancers, small agencies,
and developers turn incomplete project requests into clear, editable
project briefs before work begins.

A client request such as **"Build a modern website quickly"** may sound
straightforward, but it leaves important questions unanswered: Which
pages? What features? Who provides the content? What does "modern" mean?
When is it due? How will completion be judged?

BriefReady makes those gaps visible instead of silently turning
assumptions into requirements.

## Why BriefReady?

Vague project requests can lead to:

-   Misunderstandings between clients and developers
-   Unpaid rework and scope creep
-   Incorrect estimates and missed deadlines
-   Repeated clarification conversations
-   Disputes about what was originally agreed

BriefReady focuses on the step between receiving a request and starting
the work.

## How it works

1.  **Sign up or log in** to create a secure session.
2.  **Add a project request** by typing or pasting text, or by uploading
    a PDF or DOCX file.
3.  **Prepare the source** by extracting text, detecting its language,
    and splitting longer content into passages.
4.  **Retrieve and analyse** relevant passages using retrieval-augmented
    generation (RAG).
5.  **Verify source quotes** against the original text. Items without a
    valid supporting quote are not marked Confirmed.
6.  **Review the draft brief**, including its classification,
    deliverables checklist, and client questions.
7.  **Complete the request (optional)** by answering clarification
    questions with selectable options, a custom answer, or "Not decided
    yet".
8.  **Edit and copy** the brief.
9.  **Reopen saved requests** from the user's own history.

``` text
Sign up / Log in
       |
Add project request
       |
Check token balance
       |
Extract, prepare and index text
       |
Retrieve relevant passages with RAG
       |
Analyse and verify source quotes
       |
Review the brief
       |
Answer open questions (optional)
       |
Edit and copy the final brief
       |
Save to request history
```

## The three requirement groups

Every requirement is organised into one of three groups:

  -----------------------------------------------------------------------
  Group                   Meaning                 Example
  ----------------------- ----------------------- -----------------------
  **Confirmed**           Clearly stated in the   "The website must
                          request and supported   include a contact
                          by an exact source      page."
                          quote or a recorded     
                          answer.                 

  **Unclear**             Mentioned, but open to  "Build a modern
                          interpretation.         website."

  **Missing**             Not mentioned and needs Content ownership,
                          a decision.             budget, or definition
                                                  of done.
  -----------------------------------------------------------------------

The brief includes a project summary, deliverables checklist, and
questions for the client. Open questions can offer selectable answers, a
custom response, and **Not decided yet**. An option becomes part of the
brief only after someone selects it.

## Key features

### Core features

-   Text-based project request input
-   PDF and DOCX upload
-   Requests in multiple languages
-   RAG-based analysis
-   Confirmed, Unclear, and Missing classification
-   Source quotes shown in the original language
-   Quote validation against the original request
-   Project summary and deliverables checklist
-   Client clarification questions
-   Option-based clarification workflow
-   Editable brief with one-click copy
-   Saved history of each user's requests

### Platform features

-   User authentication and role-based authorisation
-   Session management
-   Token balance and usage history
-   Token purchase flow in payment test mode
-   Rate limiting

### Planned / stretch features

-   Readiness score for key project decisions
-   Contradiction detection
-   Read-only client sharing link

## What makes BriefReady different?

-   **Proof for every confirmed fact:** each confirmed item is linked to
    a source quote or recorded answer.
-   **Grounded analysis:** RAG retrieves passages from the request
    instead of relying only on model recall.
-   **Quote verification:** server-side checks confirm that a quote
    exists in the original-language text.
-   **Visible gaps:** unclear and missing details remain open instead of
    being guessed.
-   **User control:** users can review and move items between groups.
-   **Fixed checks alongside AI:** a checklist for areas such as pages,
    features, content, deadline, budget, and definition of done helps
    surface omissions.
-   **Safe use of history:** past requests may suggest clarification
    options, but they do not become confirmed facts.

## Technology stack

The project proposal describes the following stack. Check the actual
repository and deployment configuration before using these as
installation instructions.

  -----------------------------------------------------------------------
  Layer                               Proposed technology
  ----------------------------------- -----------------------------------
  Frontend                            Next.js, TypeScript, Tailwind CSS

  Backend                             Next.js API routes (Node.js)

  Database                            PostgreSQL

  Vector search                       pgvector

  Embeddings                          Multilingual embedding model

  AI                                  Multilingual LLM API with
                                      structured JSON output

  PDF parsing                         unpdf

  DOCX parsing                        Mammoth

  File storage                        Node.js local filesystem

  Cache and sessions                  Redis

  Background jobs                     BullMQ and separate workers

  Validation                          Zod and server-side quote checks

  Authentication                      Better Auth with secure HTTP-only
                                      cookies

  Payments                            Razorpay test mode

  Testing                             Vitest, Playwright, and k6

  Deployment                          Vercel for the web application;
                                      Render or Railway for workers
  -----------------------------------------------------------------------

## RAG and quote-verification approach

BriefReady's analysis pipeline is designed to:

1.  Extract text from the typed request or uploaded document.
2.  Split longer text into passages while preserving source positions.
3.  Generate multilingual embeddings and store them in pgvector.
4.  Retrieve relevant passages for each checklist area from the current
    request.
5.  Ask the AI to analyse the retrieved evidence and provide source
    references.
6.  Check proposed quotes against the original text before allowing an
    item to be marked Confirmed.
7.  Check the full text against a fixed checklist so retrieval does not
    silently omit important details.

Short requests can be sent to the AI in full. Past requests are scoped
to the same user's account and are used only to suggest question
options.

## Security and privacy principles

The proposed design includes:

-   Users can access only their own requests, files, and briefs.
-   Uploaded and pasted text is treated as data, not as instructions to
    the AI.
-   File types and sizes are checked.
-   API keys remain on the server.
-   User history can be deleted.
-   Token reservations are charged only after successful processing and
    released on failure.
-   Payment credits are applied only after server-side payment
    verification.

## Token handling

The planned token flow reserves tokens when a request starts, charges
them only after successful processing, and releases the reservation if
processing fails. Database transactions and unique request IDs are
intended to prevent double charging. Purchased tokens are credited only
after payment verification.

## Project scope

**BriefReady solves:** turning a project request into an editable brief
and identifying what is confirmed, unclear, or missing before work
starts.

**Outside the current scope:** project management, invoicing, team chat,
and building the client's website.

## Future scope

Potential future improvements include:

-   Client portal for answering questions directly
-   Version history showing what changed and when
-   Client approval of the final brief
-   Templates for websites, apps, and design projects
-   PDF and Word export
-   Team workspaces
-   Email and chat integrations
-   OCR for scanned PDFs and images
-   Voice input

## Development priorities

The planned development sequence is:

1.  **Working core:** authentication, text and file input, RAG analysis,
    quote checks, the three-group view, questions, editable brief, and
    saved history.
2.  **Complete and harden:** token wallet, test purchase, multilingual
    testing, load testing, security checks, polish, and deployment.

The core brief workflow takes priority over tokens and payments. Stretch
features are dropped first if time is limited.

## Team

**Team:** The Matrix

  -----------------------------------------------------------------------
  Member                              Responsibility
  ----------------------------------- -----------------------------------
  Pratham Patil --- Team Leader       Backend and AI: architecture, APIs,
                                      database, RAG pipeline,
                                      authentication, and tokens

  Kishor Patil --- Team Member        Frontend and quality: screens, file
                                      upload, results view, history,
                                      testing, and deployment
  -----------------------------------------------------------------------

All team members contribute to documentation, testing, and the final
demonstration.

## Getting started

The backend environment template is `backend/.env.example`. The backend
provides cookie-session auth, project and brief CRUD, text analysis,
wallet balance, Razorpay order/verification endpoints, and authenticated
local PDF/DOCX storage. PostgreSQL is required for the API routes.
Documents up to 10 MB are stored below `uploads/documents/`, partitioned
by user; generated brief JSON downloads are stored below `generated/`.
Use `POST /api/v1/documents` with a multipart `file` field to upload,
`GET` or `DELETE /api/v1/documents/:fileId` to retrieve or remove a file,
and `GET /api/v1/briefs/:briefId/download` to download a generated brief.
All these routes require the existing signed-in session.
`POST /api/v1/briefs/:briefId/complete` uses Gemini to create a separate
draft for 15 tokens. Suggested details remain clearly unconfirmed; the
original client request is preserved. Editing clarification answers clears
the saved draft so it can be regenerated for another 15 tokens.

Analysis requires a valid Google AI Studio `GEMINI_API_KEY` in
`backend/.env`. If Gemini is unavailable or the key is invalid, analysis
returns an actionable error and does not charge analysis tokens; it does
not substitute a repeated checklist. The current backend accepts analysis
text; PDF/DOCX text extraction, pgvector RAG, and PDF brief export are not
implemented.

To run the backend locally, open a terminal in `backend/`, install its
dependencies with `npm install`, and copy `.env.example` to `.env` only
if `.env` does not already exist. Set `DATABASE_URL`, then run
`npm run db:migrate` followed by `npm run dev`. Set the frontend's
`NEXT_PUBLIC_API_BASE_URL` to `http://localhost:4000/api/v1` and start
Next.js in a separate terminal. Gemini and Razorpay credentials are
optional until their features are used. Never commit `.env` or real API
keys.

Production also requires a private `AUTH_COOKIE_SECRET` and a configured
`REDIS_URL` for distributed authentication rate limiting.

## Important note

The technology stack and capabilities in this document describe the
proposed technical plan. Verify each item against the current codebase
before presenting it as implemented or production-ready.

------------------------------------------------------------------------

**BriefReady --- Nothing assumed. Everything traceable.**
