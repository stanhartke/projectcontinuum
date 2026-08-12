# Project Continuum — Website

A complete, production-quality single-page website for **Project Continuum** by Stan Hartke.

**A Practice of Returning**  
Remembering • Living • Becoming

## Overview

This site translates the philosophy of the book into a quiet, cinematic digital experience. It is built to feel unmistakably like the Continuum — not a generic wellness, coaching, or journaling product.

### Core Framework

- **Remembering** — The person we were. Learning from yesterday without becoming trapped there.
- **Living** — The person we are. Returning attention to the only place life can actually be lived.
- **Becoming** — The person we are moving toward. Building tomorrow through small choices.

These are not three separate identities. They exist within one continuous life. The Continuum is the conversation between them.

## Features

- Full responsive design (desktop → mobile)
- Interactive continuum visualization (Remembering → Living → Becoming)
- Local-only journaling practice (“Today’s Continuum”)
  - Save to browser storage
  - Export as plain text
  - Print
  - Clear
  - No accounts, no server storage, no data collection
- Author origin story grounded in the manuscript
- Book section with placeholder purchase CTA
- Carefully selected quotations from the book
- Accessibility: semantic HTML, focus states, reduced-motion support, keyboard navigation
- Performance-conscious: minimal JS, no heavy animation libraries

## Tech

- Vanilla HTML, CSS, JavaScript
- Google Fonts: Cormorant Garamond (display) + Inter (body)
- Local storage only for journal demo
- No build step required

## Structure

```
project-continuum/
├── index.html
├── css/styles.css
├── js/main.js
├── images/
│   ├── logo.png          (original)
│   ├── logo-web.png      (optimized)
│   └── logo-sm.png       (header/favicon size)
└── README.md
```

## Running locally

```bash
cd project-continuum
python3 -m http.server 8000
# open http://localhost:8000
```

## Notes for future updates

- Replace the “Get the Book” placeholder with the live Amazon (or other) URL.
- Social links can be added in the footer when available.
- The journal intentionally stays client-side. Do not add backend storage without explicit privacy design and consent.

## Source of truth

All philosophy, terminology, quotations, and the personal origin story are drawn from the Project Continuum manuscript (V1.03). No invented claims, testimonials, or statistics.

---

© Stan Hartke  
Project Continuum — A Practice of Returning
