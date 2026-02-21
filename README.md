# FillMyApp

A Chrome extension that auto-fills job application forms using your stored profile data and AI-generated answers.

## Features

- **Auto-fill on page load** — Forms on supported job sites fill automatically when you visit them
- **Profile management** — Store your personal info, education, experience, and skills
- **AI-powered Q&A** — Generates answers to common application questions using your profile (via Anthropic Claude API)
- **LinkedIn PDF import** — Upload your LinkedIn "Save to PDF" export to populate your profile instantly
- **82 bundled questions** across 12 categories with direct profile mapping
- **Smart form detection** — Works with React, Angular, Vue, and vanilla HTML forms
- **Export/Import** — Back up and restore your data (API keys are never exported)

## Supported Job Sites

- Greenhouse (boards.greenhouse.io, job-boards.greenhouse.io)
- Lever (jobs.lever.co)
- Ashby (jobs.ashbyhq.com)
- Workable (apply.workable.com)

## Getting Started

### Install from Chrome Web Store

*(Coming soon)*

### Install from Source

1. Clone the repo:
   ```bash
   git clone https://github.com/aayushsinghm16/FillMyApp.git
   cd FillMyApp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build:
   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Go to `chrome://extensions/`
   - Enable **Developer mode** (top right)
   - Click **Load unpacked**
   - Select the `dist/` folder

### Development

```bash
npm run dev      # Build with watch mode
npm test         # Run tests
npm run build    # Production build
```

## Setup

1. Open the extension options (right-click extension icon > Options)
2. Go to **Settings** tab and add your [Anthropic API key](https://console.anthropic.com/)
3. Go to **Profile** tab and fill in your info (or import from LinkedIn PDF)
4. Optionally go to **Q&A Database** and click "Generate AI Answers"
5. Visit a supported job application page — fields auto-fill!

## Tech Stack

- React 19, TypeScript, Vite 7
- Tailwind CSS 4
- Chrome Manifest V3
- Anthropic Claude API (Haiku)
- pdf.js for LinkedIn PDF parsing
- Vitest + React Testing Library

## Privacy

- All data is stored locally in your browser via `chrome.storage.local`
- Your API key is never exported or shared
- No analytics, no tracking, no external servers (except Anthropic API calls you initiate)
- See [PRIVACY_POLICY.md](PRIVACY_POLICY.md) for full details

## License

[MIT](LICENSE)
