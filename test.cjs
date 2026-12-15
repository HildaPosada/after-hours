const { chromium } = require("playwright"),
  assert = require("assert");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    await p.goto("http://127.0.0.1:8809/");
    const tap = (q) => p.locator(q).first().click(),
      run = (q) => p.evaluate(q);
    await p.waitForTimeout(1100);
    await p.screenshot({ path: "/tmp/ahhome.jpg" });
    await tap("#sound");
    await p.emulateMedia({ reducedMotion: "reduce" });
    for (const mode of [0, 1, 2, 3]) {
      if (mode === 1) await p.setViewportSize({ width: 390, height: 844 });
      await run("start(" + mode + ",true)");
      await tap(".close");
      if (!mode) {
        await run("mapView()");
        await p.waitForSelector("#plan canvas");
        await tap(".close");
      }
      for (const i of [0, 2, 3]) {
        await run("search(locationOf(" + i + "))");
        await tap('[aria-label="Inspect record ' + (i + 1) + '"]');
        if (i === 0 && mode === 0) await p.waitForSelector("#model canvas");
        await tap(".close");
      }
      await tap("footer button:nth-child(2)");
      for (let i = 0; i < 3; i++) {
        await tap(".grid button:nth-child(" + (i + 1) + ")");
        await p.fill(
          "form input",
          await run("c.witnesses[" + i + "].topics[0].ask"),
        );
        await tap("form button");
        await tap(".close");
      }
      await tap("footer button:nth-child(3)");
      if (!mode) await p.screenshot({ path: "/tmp/ahboard.jpg" });
      const j = await run("c.witnesses.findIndex(w=>w.challenge)");
      if (mode === 0) await p.dragAndDrop("#e0", "#w" + j);
      else {
        await tap("#e0");
        await tap("#w" + j);
      }
      await tap("dialog .primary");
      await tap('[aria-label="Inspect record 2"]');
      await tap(".close");
      await tap("footer .primary");
      const answers = await run("[...c.answer,...c.proof]");
      for (let i = 0; i < 4; i++)
        await p.locator("select").nth(i).selectOption(answers[i]);
      if (!mode) {
        await p.locator("select").first().selectOption("nora");
        await tap("form button");
        await tap("dialog button:last-child");
        assert(await run('s.end==="cold"'));
        await run("s.end=null;verdict()");
        for (let i = 0; i < 4; i++)
          await p.locator("select").nth(i).selectOption(answers[i]);
      }
      await tap("form button");
      await tap("#reel button");
      assert(await run('s.end==="solved"'));
      assert(await run("document.body.scrollWidth<=innerWidth"));
      console.log(mode, "passed");
    }
    assert(!errors.length);
  } finally {
    await b.close();
  }
})();
