# Spiritual hub

A personal page for Vedic astrology, numerology and human design, with small widgets for Notion.

- `index.html` is the hub. `widgets/` holds one small page per widget.
- `js/personal.js` is empty here on purpose. Personal notes never go in this repository.
- `js/ask.js` is a chat that only works when the page is opened inside Claude.
- Everything is calculated in the browser. Nothing is sent anywhere.
- **No birth details belong in this repository.** They travel in the part of the link after `#`, which browsers do not send to the website. Anyone who has a full link can read them, so share links with care.
- To change any wording, edit `js/text.js`.
- `npm start` serves it locally, `npm test` checks the calculations against Swiss Ephemeris values.

The Notion widgets use their own look, in `css/brand-widgets.css`. It is always light. The greeting and weather widget lives in the personaldashboard repository.

Methods: Lahiri ayanamsa, whole sign houses, mean node, Vimshottari dasha with 365.25-day years. Human design uses the true node. Personal years start on 1 January.

Planet positions come from [Astronomy Engine](https://github.com/cosinekitty/astronomy) by Don Cross (MIT licence, in `js/vendor/astronomy.js`).
