const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:8809/");
    const results = await page.evaluate(() => {
      const combos = new Set();
      for (let seed = 0; seed < 9; seed++) {
        start(2, true);
        s.seed = seed;
        save();
        start(2);
        dlg.close();
        const culprit = c.witnesses.find((w) => w.id === c.answer[0]);
        if (
          !c.evidence[1].account.includes(culprit.title) ||
          !c.evidence[2].account.includes(culprit.title)
        )
          throw Error("identity mismatch");
        for (const w of c.witnesses)
          for (const text of [
            w.account,
            w.challenge?.reply,
            ...w.topics.map((t) => t.reply),
          ].filter(Boolean))
            if (!voices[w.id][text]) throw Error(text);
        for (const i of [0, 2, 3]) {
          inspect(i);
          dlg.close();
        }
        for (let i = 0; i < 3; i++) {
          talk(i);
          dlg.close();
        }
        board();
        choose(0);
        connect(c.witnesses.findIndex((w) => w.challenge));
        if (!s.unlocked) throw Error("contradiction");
        dlg.close();
        inspect(1);
        dlg.close();
        verdict();
        const answers = [...c.answer, ...c.proof];
        document
          .querySelectorAll("select")
          .forEach((el, i) => (el.value = answers[i]));
        $("form").requestSubmit();
        if (s.end !== "solved") throw Error("unsolvable");
        combos.add(c.answer.join("-"));
      }
      return [...combos];
    });
    assert.equal(results.length, 9);
    console.log(results);
  } finally {
    await browser.close();
  }
})();
