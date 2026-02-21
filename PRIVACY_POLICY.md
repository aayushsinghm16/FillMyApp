# Privacy Policy for FillMyApp

**Last updated:** February 2025

## Overview

FillMyApp is an open-source Chrome extension that helps auto-fill job application forms. Your privacy is important to us. This policy explains what data the extension handles and how.

## Data Storage

All user data (profile information, Q&A entries, settings) is stored **locally on your device** using Chrome's `chrome.storage.local` API. No data is stored on external servers controlled by us.

## Data Collected

The extension stores only data you explicitly provide:

- **Profile information**: Name, contact details, education, work experience, skills
- **Q&A entries**: Questions and answers for job applications
- **Settings**: Your preferences (auto-fill toggle, display options)
- **API key**: Your Anthropic API key (stored locally, never exported or transmitted to anyone other than Anthropic)

## External Services

The extension communicates with **one** external service:

- **Anthropic API** (`api.anthropic.com`): When you choose to generate AI answers or import a LinkedIn profile, your profile data and/or LinkedIn text is sent to the Anthropic API for processing. This happens only when you explicitly trigger these actions. Your API key is sent directly to Anthropic. We do not proxy, log, or intercept these requests.

## Data Sharing

- We do **not** collect, transmit, or share your data with any third party
- We do **not** use analytics, tracking, or telemetry
- We do **not** have any servers that receive your data
- The export feature explicitly strips your API key from exported files for security

## Permissions

The extension requests the following Chrome permissions:

- `storage`: To save your profile and settings locally
- `activeTab`: To access the current tab for form filling when you activate the extension
- `unlimitedStorage`: To store Q&A entries without hitting storage limits

## Content Scripts

The extension injects content scripts only on supported job application sites (Greenhouse, Lever, Ashby, Workable) to detect and fill form fields. It does not run on any other websites.

## Open Source

This extension is fully open source. You can review the complete source code at [https://github.com/aayushsinghm16/FillMyApp](https://github.com/aayushsinghm16/FillMyApp).

## Changes

If this privacy policy changes, the update will be reflected in this file in the repository with an updated date.

## Contact

For questions about this privacy policy, please open an issue on the [GitHub repository](https://github.com/aayushsinghm16/FillMyApp/issues).
