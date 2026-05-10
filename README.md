# WebPage Summarizer AI - Browser Extension

A production-ready, professional browser extension that uses AI to summarize webpages, articles, and YouTube videos instantly.

![Logo](client/public/icons/icon128.png)

## Features

- **🚀 Instant Summarization**: Summarize any webpage with a single click.
- **📺 YouTube Support**: Automatically extracts transcripts from YouTube videos and summarizes them.
- **📄 Multiple Styles**: Choose from Short, Detailed, Bullet Points, Key Insights, ELI5, and more.
- **💬 AI Chat**: Ask questions about the current page in the Side Panel.
- **✨ Premium UI**: Modern glassmorphism design with dark/light mode support.
- **🖱️ Context Menu**: Summarize selected text directly from the right-click menu.
- **💾 History & Sync**: Access your previous summaries anytime.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Framer Motion.
- **Extension**: Chrome Extension Manifest V3, CRXJS.
- **Backend**: Node.js, Express, TypeScript, OpenAI API.
- **State**: Zustand + Chrome Storage API.

## Setup Instructions

### 1. Prerequisites
- Node.js (v18 or higher)
- OpenAI API Key

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Add your OPENAI_API_KEY to .env
npm run dev
```

### 3. Extension Setup
```bash
cd client
npm install
npm run build
```

### 4. Load Extension in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `client/dist` folder (after running build) or `client` folder (if using a dev server like Plasmo, but here we use Vite build).

## Usage
- Click the extension icon in the toolbar to open the **Popup Dashboard**.
- Use `Ctrl+Shift+S` (Command+Shift+S on Mac) to open the **Side Panel**.
- Right-click any selected text to summarize it.

## Deployment
- **Backend**: Deploy the `server` folder to Render, Railway, or Vercel.
- **Frontend**: Upload the `client/dist` bundle to the Chrome Web Store.

## Privacy
We do not store your browsing data. Content extraction happens locally on your machine, and only the text content is sent to the AI service for summarization.

---
Built with ✨ by Antigravity AI
