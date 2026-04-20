# VerifyMY

VerifyMY is a GovTech hackathon prototype for **flood relief document readiness pre-checking**. It helps citizens understand whether their submission appears complete **before** the case reaches manual officer review.

## What the prototype does

VerifyMY supports a simple public-service workflow:

1. Start from the landing page
2. Review the required document checklist
3. Upload available supporting documents
4. Run a readiness pre-check
5. View the citizen-facing results summary
6. View the officer-facing dashboard summary

The system checks document **presence and completeness**, then generates:

- uploaded vs missing document lists
- readiness score
- rule-based priority level
- recommendation
- AI-generated applicant-friendly summary using Google Gemini

## What the prototype does **not** do

This project is **not** a full document authenticity verification system.

It does **not** currently perform:

- OCR extraction
- document forgery detection
- database cross-checking with official government records
- officer approval workflow
- permanent backend case storage

That distinction matters. The current prototype proves a strong **pre-submission readiness layer**, not full formal verification.

## Problem statement

Flood relief applications are often delayed because applicants submit incomplete or unclear supporting documents. That creates:

- repeated follow-up with applicants
- slower early-stage review
- avoidable officer workload
- confusion for citizens who do not know what is missing

## Proposed solution

VerifyMY introduces an early digital screening flow that helps citizens prepare a more complete submission before formal review.

It improves the process by:

- showing required documents clearly
- checking which required files are present or missing
- turning completeness into a readiness score
- assigning a simple rule-based priority level
- producing a clear AI summary for the applicant
- producing a compact officer-side summary for triage

## Key features

- citizen-facing landing page
- required document checklist
- upload portal with file validation
- uploaded and missing document detection
- readiness score calculation
- rule-based priority assignment
- recommendation generation
- AI Assistant Summary powered by Gemini
- officer-facing dashboard view
- reset flow to start a new application

## Readiness and priority logic

### Readiness
Readiness is based on the number of required documents uploaded.

- 4 / 4 documents = 100%
- 3 / 4 documents = 75%
- 2 / 4 documents = 50%
- 1 / 4 documents = 25%
- 0 / 4 documents = 0%

### Priority
Priority is rule-based in this prototype:

- **Low**: all required documents uploaded
- **Medium**: exactly one document missing
- **High**: two or more documents missing

## Tech stack

- HTML
- CSS
- JavaScript
- browser `localStorage`
- Vercel Functions
- Google Gemini API

## Project structure

```text
verifymy-flood-relief-main/
├── api/
│   └── gemini.js
├── assets/
│   ├── fake-ic.jpg
│   ├── flood-damage.jpg
│   ├── support-letter.jpg
│   └── utility-bill.png
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── dashboard.js
│   ├── results.js
│   └── upload.js
├── screenshots/
├── checklist.html
├── dashboard.html
├── index.html
├── results.html
└── upload.html
```

## Project pages

- `index.html` – landing page
- `checklist.html` – required document checklist
- `upload.html` – citizen upload portal
- `results.html` – citizen-facing pre-check results
- `dashboard.html` – officer-facing summary dashboard
- `api/gemini.js` – server-side Gemini summary endpoint
- `js/app.js` – shared helpers and constants

## Live demo

[Open VerifyMY Live Demo](https://verifymy-flood-relief.vercel.app)

## Demo assets

The `assets` folder contains sample files for testing the upload flow:

- `fake-ic.jpg`
- `utility-bill.png`
- `flood-damage.jpg`
- `support-letter.jpg`

## Screenshots

### Home Page
![Home Page](screenshots/home-final.png)

### Checklist Page
![Checklist Page](screenshots/checklist-final.png)

### Upload Page – Complete Case
![Upload Complete](screenshots/upload-complete-final.png)

### Upload Page – Incomplete Case
![Upload Incomplete](screenshots/upload-incomplete-final.png)

### Results Page – Complete Case
![Results Complete](screenshots/results-complete-final.png)

### Results Page – Incomplete Case
![Results Incomplete](screenshots/results-incomplete-final.png)

### Officer Dashboard – Complete Case
![Dashboard Complete](screenshots/dashboard-complete-final.png)

### Officer Dashboard – Incomplete Case
![Dashboard Incomplete](screenshots/dashboard-incomplete-final.png)

## Local development

### Option 1: Quick static preview
This is the fastest way to preview the frontend pages.

1. Download or clone the repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser.
4. Move through the workflow from:
   - `index.html`
   - `checklist.html`
   - `upload.html`
   - `results.html`
   - `dashboard.html`

**Note:** In this mode, the frontend works, but the Gemini API route will not run unless the project is served through Vercel development tooling.

### Option 2: Run with Vercel for full AI support
To test the Gemini summary locally with the serverless function:

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```
2. In the project root, create a `.env.local` file.
3. Add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
4. Start local Vercel development:
   ```bash
   vercel dev
   ```
5. Open the local URL shown by Vercel.

## Environment variables

Create a `.env.local` file for local serverless testing:

```env
GEMINI_API_KEY=your_api_key_here
```

## Deployment

This prototype is structured for deployment on **Vercel**.

### Basic deployment flow
1. Push the project to a public GitHub repository.
2. Import the repository into Vercel.
3. Add `GEMINI_API_KEY` in the Vercel project environment variables.
4. Deploy.

## Public GitHub readiness checklist

Before submission, make sure the repository includes:

- clear project overview
- problem statement
- actual system workflow
- setup instructions
- deployment instructions
- screenshots
- limitations
- future enhancement list
- clean file structure

## Known limitations

- no persistent backend database
- no OCR or content extraction
- no real government system integration
- no officer comment workflow
- no user authentication
- no permanent document storage pipeline

## Future enhancements

- OCR-based document content checks
- document clarity and quality scoring
- multilingual support (English / Bahasa Malaysia)
- richer officer-side case management tools
- persistent database and case history
- integration with official public-service workflows

## Hackathon note

This project is designed as an **AI-assisted flood relief document readiness pre-check prototype**. It is intended to reduce avoidable incomplete submissions before manual officer review begins.
