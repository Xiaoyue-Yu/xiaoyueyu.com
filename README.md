# xiaoyueyu.com

Personal website served at `xiaoyueyu.com`.

Buildless HTML, CSS, and JavaScript. No package installation or build step is required.

## Preview

From this directory, run `python -m http.server 4173 --bind 127.0.0.1`, then open
`http://127.0.0.1:4173/`. Stop the server with Ctrl+C.

The hash identifies a project view, for example `#pantherways`, `#llm-annotator`,
`#decimal-point`, or `#information`. Keep view IDs stable to preserve shared links.

## Content maintenance

- The downloadable CV and project PDFs live in `assets/documents/`.
- Keep completed work, planned studies, and manuscript statuses explicit.
- The 50 PantherWays cases are a self-designed development test set. The planned
  pilot targets 40 students and 4 advisors; those numbers are not outcome data.
- The LLM Annotator screenshots were extracted directly from the supplied portfolio.
- Gallery `.webp` files are resized web delivery copies; original images are retained.
- December 2026 content uses the owner’s supplied CV, project portfolios, and
  application statements. Institutional roles and dates follow the latest CV.

## Validation

`node --check scripts.js` checks JavaScript syntax. Browser review should cover
project navigation and browser history, mobile menu access, gallery keyboard
controls, dialog focus restoration, copy-email feedback, reduced motion, and
layouts from 320px to desktop widths. The site has no third-party runtime scripts.
