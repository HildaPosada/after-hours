# After Hours · The Vanishing Lens

An original browser mystery set at Meridian Observatory. Confront a witness with a record, follow the lead they reveal, and prove your verdict with evidence. Solving **The Vanishing Lens** opens **The Midnight Signal**, where two conflicting accounts can both be true.

[Play After Hours](https://hildaposada.github.io/after-hours/)

## Run locally

From this directory, run `python3 -m http.server 8788 --bind 127.0.0.1` and open [localhost:8788](http://127.0.0.1:8788/). Interview all three witnesses, present an inspected record to Mara, then pin the two records that support your verdict. The browser saves progress separately for each case.

Suggested questions and typed keyword matching work without an account or API key. Players can enable semantic matching in an interview. The first use downloads a model and the browser processes each question locally. Both matching methods choose among authored replies. Revealing the hidden record requires presenting the right evidence.

## AI tools and models

| Tool | What it did |
| --- | --- |
| OpenAI Codex | Designed and implemented the deduction loop, authored and checked witness and evidence text, and wrote the automated playthrough. |
| Claude Code | Reviewed the interview mechanic for fairness. Its review informed the confidence threshold and the checks for premature clue disclosure. |
| OpenAI ImageGen | Generated the original Meridian Observatory artwork. |
| [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M), `am_michael` | Narrated the walkthrough video and the two optional case briefings. The repository ships the rendered audio. |
| [Transformers.js 3.8.1](https://github.com/huggingface/transformers.js) and [MiniLM](https://huggingface.co/Xenova/all-MiniLM-L6-v2) | Run optional browser-side semantic matching. The Apache 2.0 model maps open-ended questions to authored topics. |

The [three.js](https://github.com/mrdoob/three.js) floor plan is loaded on demand. The Web Audio API synthesizes optional confirmation cues. Both case briefings have on-screen text.

## Browser playtest

With Google Chrome installed and the local server running, run `npm install --no-save --no-package-lock playwright@1.59.0` and `node playtest.cjs`. The Playwright bot solves both cases and checks incorrect challenges, insufficient proof, saves, restart, AI download failure, mobile width, and Chrome DevTools Protocol diagnostics.
