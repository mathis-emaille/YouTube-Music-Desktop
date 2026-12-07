---
name: ytm-ui
description: UI and text rules for YouTube Music Desktop. Load before changing ytm.js, ui/pip.html, ui/i18n.js or any displayed text.
---

# UI and text

## Characters

Forbidden in new text: `—`, `–`, `…`, `“ ” ‘ ’`. Use `:`, `,`, `...`, `"`, `'`.
Do not clean up existing text unless asked.

## Style

- The injected page must look native: YouTube Music colors and shapes.
- The mini player works at every size (`l-*` and `show-*` classes from `layout()`).
- Short labels. Explanations and shortcuts go in `title`.
- Action feedback with `toast(...)`. Confirm only destructive actions.

## Translations

- One line per string in `ui/i18n.js`: `[key, en, fr, es, de, pt-BR, zh-CN]`.
- Prefixes: `c.` shared, `p.` mini player, `y.` page.
- No hardcoded text in `ytm.js` or `pip.html`.
