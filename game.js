let cloud = false;
if (location.port === "8798")
  fetch("/config")
    .then((r) => r.text())
    .then((v) => (cloud = v === "yes"))
    .catch(() => {});
function reaction(w, index) {
  return Object.keys(extra[w.id])[index];
}
function readLine(w, line) {
  speak(voices[w.id][line] || extra[w.id][line]);
}
const $ = (q) => document.querySelector(q),
  main = $("main"),
  foot = $("footer"),
  dlg = $("dialog"),
  stage = $("#stage");
const today = () => Math.floor(Date.now() / 86400000),
  rooms = ["Rotunda", "Control room", "Archives"];
let c,
  s,
  key,
  pick = -1,
  timer,
  seq = 0,
  modelPromise,
  vectors = new Map();
const btn = (title, action, cls = "") =>
  '<button class="' + cls + '" onclick="' + action + '">' + title + "</button>";
const face = (w, cls = "") =>
  '<span class="portrait ' + w.id + " " + cls + '"></span>';
function message(t) {
  $("#toast").textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#toast").textContent = ""), 3400);
}
function save() {
  localStorage.setItem(key, JSON.stringify(s));
}
function popup(html) {
  dlg.innerHTML = btn("✕", "dlg.close()", "close") + html;
  dlg.showModal();
  dlg.scrollTop = 0;
}
dlg.onclose = () => {
  track.pause();
  seq++;
};
function screen(html, nav = true) {
  seq++;
  track.pause();
  dlg.close();
  main.innerHTML = html;
  window.scrollTo(0, 0);
  document.body.className = "";
  foot.innerHTML = nav
    ? btn("Search · " + s.found.length + "/4", "search()") +
      btn("Witnesses · " + s.met.length + "/3", "interview()") +
      btn("Evidence board", "board()") +
      btn("Verdict", "verdict()", "primary")
    : "";
}
function home() {
  stage.className = "";
  const resume = localStorage.dcLast;
  screen(
    "<div class=hero><small>Meridian Observatory &nbsp; / &nbsp; Director’s Cut</small><h1>After<br><em>Hours.</em></h1><p>Every witness has a story. Only the evidence knows the truth.</p><div class=menu>" +
      (resume && !JSON.parse(localStorage[resume]).end
        ? btn(
            "Continue investigation →",
            "start(" + resume.slice(3) + ")",
            "primary",
          )
        : "") +
      [
        "The Vanishing Lens",
        "The Midnight Signal",
        "The Glass Archive",
        "Daily mystery",
      ]
        .map((v, i) =>
          btn(
            v +
              "<small>" +
              (i === 3
                ? new Date().toISOString().slice(5, 10) + " UTC"
                : i === 2
                  ? "Remix ↻"
                  : "File 0" + (i + 1)) +
              "</small>",
            "start(" + i + ")",
            !i && (!resume || JSON.parse(localStorage[resume]).end)
              ? "primary"
              : "",
          ),
        )
        .join("") +
      "</div></div>",
    false,
  );
}
function start(mode, reset = false) {
  key = "dc-" + mode;
  s = JSON.parse(localStorage[key] || "null");
  if (reset || !s || (mode === 3 && s.seed !== today()))
    s = {
      mode,
      seed:
        mode === 3
          ? today()
          : mode === 2
            ? ((s?.seed ?? Math.floor(Math.random() * 27)) + 1) % 27
            : mode,
      found: [],
      met: [],
      asked: {},
      room: 0,
      links: [],
      miss: 0,
      hints: 0,
    };
  localStorage.dcLast = key;
  save();
  c = cases[mode] || nightly(s.seed);
  if (mode >= 2) c.witnesses.sort((a, b) => a.title.localeCompare(b.title));
  pick = -1;
  if (s.end) return ending();
  search();
  popup(
    "<small>Incident report &nbsp; / &nbsp; " +
      c.time +
      "</small><h2>" +
      c.title +
      "</h2><p>" +
      c.premise +
      "</p><p>" +
      c.briefing +
      "</p><p>Search the glowing marks, then connect a record to a witness on the evidence board.</p>" +
      btn("Investigate →", "dlg.close()", "primary") +
      " " +
      btn("Restart", "restart()"),
  );
  speak("briefing-" + c.id + ".mp3");
}
function restart() {
  if (confirm("Reset this investigation?")) start(s.mode, true);
}
function locationOf(i) {
  return ([0, 2, 1, 2][i] + s.seed) % 3;
}
function search(room = s.room) {
  s.room = room;
  save();
  stage.className = "r" + room;
  const points = [
    [65, 50],
    [24, 59],
    [48, 65],
    [77, 42],
  ];
  screen(
    "<small>" +
      c.title +
      " / " +
      c.time +
      "</small><h2>" +
      rooms[room] +
      "</h2><div class=row>" +
      rooms
        .map((name, i) =>
          btn(name, "search(" + i + ")", room === i ? "chosen" : ""),
        )
        .join("") +
      btn("3D map", "mapView()") +
      "</div><p>" +
      (s.unlocked && !s.found.includes(1)
        ? "New lead → " + rooms[locationOf(1)]
        : s.found.length >= 3
          ? "Compare the records with witness accounts."
          : "Inspect the glowing marks in each room.") +
      "</p>" +
      points
        .map(([x, y], i) =>
          locationOf(i) === room && (i !== 1 || s.unlocked)
            ? '<button aria-label="Inspect record ' +
              (i + 1) +
              '" class="spot ' +
              (s.found.includes(i) ? "found" : "") +
              '" onclick="inspect(' +
              i +
              ')" style="left:calc(' +
              x +
              "% - 25px);top:" +
              y +
              '%">' +
              (s.found.includes(i) ? "✓" : "✧") +
              "</button>"
            : "",
        )
        .join(""),
  );
  document.body.className = "search";
  note(140 + room * 50, 1, 0.06, room - 1);
}
onpointermove = (e) => {
  document.querySelectorAll(".spot").forEach((el) => {
    const r = el.getBoundingClientRect();
    el.classList.toggle(
      "lit",
      Math.hypot(r.left + 25 - e.clientX, r.top + 25 - e.clientY) < 165,
    );
  });
  const l = $("#light");
  l.style.setProperty("--x", e.clientX + "px");
  l.style.setProperty("--y", e.clientY + "px");
};
async function inspect(i) {
  if (i === 1 && !s.unlocked) return;
  if (!s.found.includes(i)) {
    s.found.push(i);
    save();
    search();
    note(660);
  }
  const e = c.evidence[i];
  popup(
    "<small>Collected / 0" +
      (i + 1) +
      "</small><h3>" +
      e.title +
      "</h3><div class=paper>" +
      e.account +
      '</div><div id=model></div><input aria-label="Rotate evidence" id=turn type=range min=0 max=360 value=0><p>' +
      e.detail +
      "</p>" +
      btn("Evidence board", "board()", "primary") +
      " " +
      btn("Keep searching", "dlg.close()"),
  );
  const slider = $("#turn"),
    paper = $(".paper");
  slider.oninput = () =>
    (paper.style.transform =
      "rotate(" + Math.sin(slider.value * 0.01745) * 8 + "deg)");
  try {
    const T = await import("./three.module.min.js");
    if (!slider.isConnected) return;
    const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
      scene = new T.Scene(),
      cam = new T.PerspectiveCamera(36, 3, 0.1, 50);
    cam.position.z = 5;
    r.setSize(420, 140, false);
    $("#model").append(r.domElement);
    const texture = document.createElement("canvas");
    texture.width = 768;
    texture.height = 340;
    const pen = texture.getContext("2d");
    pen.fillStyle = "#e4c994";
    pen.fillRect(0, 0, 768, 340);
    pen.fillStyle = "#392e22";
    pen.font = "34px Georgia";
    pen.fillText(e.title, 40, 75);
    pen.font = "22px monospace";
    pen.fillText("MERIDIAN    /    FILE 0" + (i + 1), 40, 130);
    for (let y = 180; y < 315; y += 28) pen.fillRect(40, y, 640, 2);
    const map = new T.CanvasTexture(texture);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(
      new T.BoxGeometry(5.2, 2.3, 0.16),
      new T.MeshBasicMaterial({ map }),
    );
    scene.add(mesh);
    slider.oninput = () => {
      mesh.rotation.set(-0.25, (+slider.value * Math.PI) / 180, 0.08);
      r.render(scene, cam);
    };
    slider.oninput();
    r.domElement.onpointermove = (e) => {
      if (e.buttons) {
        slider.value = (+slider.value + e.movementX + 360) % 360;
        slider.oninput();
      }
    };
    dlg.addEventListener(
      "close",
      () => {
        map.dispose();
        mesh.material.dispose();
        mesh.geometry.dispose();
        r.dispose();
        r.forceContextLoss();
      },
      { once: true },
    );
  } catch {}
}
function interview() {
  screen(
    "<section class=panel><small>Statements / " +
      c.time +
      "</small><h2>Witnesses</h2><div class=grid>" +
      c.witnesses
        .map((w, i) =>
          btn(
            face(w) +
              w.title +
              "<br><small>" +
              w.subtitle +
              (s.met.includes(i) ? " ✓" : "") +
              "</small>",
            "talk(" + i + ")",
          ),
        )
        .join("") +
      "</div></section>",
  );
}
function talk(i) {
  const w = c.witnesses[i];
  if (!s.met.includes(i)) {
    s.met.push(i);
    save();
    foot.children[1].textContent = "Witnesses · " + s.met.length + "/3";
  }
  const line = s.unlocked && w.challenge ? w.challenge.reply : w.account;
  popup(
    face(w, "speaking") +
      "<small>" +
      w.subtitle +
      "</small><h3>" +
      w.title +
      "</h3><blockquote id=line>" +
      line +
      '</blockquote><div style="clear:both" class=row>' +
      w.topics
        .map((t, j) => btn(t.ask, "reply(" + i + "," + j + ")"))
        .join("") +
      '</div><form><input maxlength=200 required placeholder="Ask your own question…" aria-label="Question"><button>Ask</button></form><label><input id=ai type=checkbox ' +
      (localStorage.dcAI === "yes" ? "checked" : "") +
      "> Local AI · first use downloads a model</label>" +
      (cloud
        ? "<br><label><input id=gem type=checkbox> Send question and topics to Gemini</label>"
        : "") +
      "<p id=history></p>" +
      btn("Present evidence →", "board()", "primary"),
  );
  readLine(w, line);
  historyFor(i);
  $("#ai").onchange = (e) =>
    (localStorage.dcAI = e.target.checked ? "yes" : "no");
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const q = $("form input").value,
      token = ++seq;
    let topic = keywordMatch(q, w.topics);
    if ($("#gem")?.checked) {
      $("#line").textContent = "Matching the question…";
      try {
        const result = await fetch("/topic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: q,
            topics: w.topics.map((t) => t.ask),
          }),
          signal: AbortSignal.timeout(7000),
        });
        if (result.ok) topic = w.topics[await result.text()] || topic;
      } catch {}
      if (token !== seq || !dlg.open) return;
    } else if ($("#ai").checked) {
      $("#line").textContent = "Checking locally…";
      try {
        topic =
          (await Promise.race([
            modelMatch(q, w.topics),
            new Promise((r) => setTimeout(r, 7000)),
          ])) || topic;
      } catch {}
      if (token !== seq || !dlg.open) return;
    }
    if (topic) reply(i, w.topics.indexOf(topic));
    else {
      $("#line").textContent = reaction(w, 2);
      readLine(w, reaction(w, 2));
    }
  };
}
function historyFor(i) {
  $("#history").textContent = (s.asked[i] || [])
    .map((j) => "✓ " + c.witnesses[i].topics[j].ask)
    .join("  ");
}
function reply(i, j) {
  seq++;
  const w = c.witnesses[i],
    a = (s.asked[i] ??= []),
    t = w.topics[j].reply;
  const repeat = a.includes(j);
  $("#line").textContent = (repeat ? reaction(w, 1) + " " : "") + t;
  if (!a.includes(j)) a.push(j);
  save();
  historyFor(i);
  if (repeat && enabled) {
    readLine(w, reaction(w, 1));
    track.onended = () => readLine(w, t);
  } else readLine(w, t);
}
function keywordMatch(question, topics) {
  const words = new Set(question.toLowerCase().match(/[a-z]+/g));
  const [first, second] = topics.map(
    (topic) => topic.keys.filter((word) => words.has(word)).length,
  );
  return first === second ? undefined : topics[first > second ? 0 : 1];
}
async function loadModel() {
  const { env, pipeline } =
    await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
    device: "wasm",
    dtype: "q8",
  });
}
async function modelMatch(question, topics) {
  modelPromise ||= loadModel().catch((error) => {
    modelPromise = undefined;
    throw error;
  });
  const embed = await modelPromise;
  const options = { pooling: "mean", normalize: true };
  if (!vectors.has(topics))
    vectors.set(
      topics,
      (
        await embed(
          topics.map((topic) => topic.ask),
          options,
        )
      ).tolist(),
    );
  const vector = (await embed(question, options)).tolist()[0];
  const scores = vectors
    .get(topics)
    .map((candidate, index) => ({
      index,
      score: candidate.reduce(
        (sum, value, dim) => sum + value * vector[dim],
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  if (scores[0].score >= 0.55 && scores[0].score - scores[1].score >= 0.09)
    return topics[scores[0].index];
}

function board() {
  screen(
    "<section class=panel><small>Investigation / " +
      c.title +
      "</small><h2>Evidence board</h2><p>" +
      (s.unlocked
        ? "Lead unlocked · " +
          c.evidence[1].title +
          " in " +
          rooms[locationOf(1)]
        : "Drag a record to a witness, or tap a record and then a portrait.") +
      "</p><div class=board><div class=stack>" +
      (s.found
        .map(
          (i) =>
            '<button class="paper ' +
            (pick === i ? "chosen" : "") +
            '" draggable=true ondragstart="pick=' +
            i +
            ";event.dataTransfer.setData('text/plain','" +
            i +
            "')\" id=e" +
            i +
            ' onclick="choose(' +
            i +
            ')">' +
            c.evidence[i].title +
            "</button>",
        )
        .join("") || btn("Find records", "search()")) +
      "</div><div class=stack>" +
      c.witnesses
        .map(
          (w, j) =>
            "<button id=w" +
            j +
            ' ondragover="event.preventDefault()" ondrop="event.preventDefault();connect(' +
            j +
            ')" onclick="connect(' +
            j +
            ')">' +
            face(w) +
            w.title +
            "<br><small>" +
            (s.met.includes(j) ? "Interviewed" : "Talk") +
            "</small></button>",
        )
        .join("") +
      "</div><svg></svg></div><div id=detail></div>" +
      btn("Get a hint", "hint()") +
      "</section>",
  );
  draw();
  if (pick >= 0) detail();
}
function draw() {
  const svg = $("svg");
  if (!svg) return;
  const box = svg.getBoundingClientRect();
  svg.innerHTML = s.links
    .map(([i, j]) => {
      const a = $("#e" + i).getBoundingClientRect(),
        b = $("#w" + j).getBoundingClientRect();
      const x = a.right - box.left,
        y = a.top + a.height / 2 - box.top,
        u = b.left - box.left,
        v = b.top + b.height / 2 - box.top;
      return (
        '<path d="M' +
        x +
        " " +
        y +
        " Q" +
        (x + u) / 2 +
        " " +
        ((y + v) / 2 + 20) +
        " " +
        u +
        " " +
        v +
        '" stroke="#ff5649" stroke-width="3" fill="none"/>' +
        [
          [x, y],
          [u, v],
        ]
          .map(
            ([cx, cy]) =>
              '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#ff5649"/>',
          )
          .join("")
      );
    })
    .join("");
}
onresize = draw;
function choose(i) {
  pick = pick === i ? -1 : i;
  board();
}
function detail() {
  $("#detail").innerHTML = "<p>" + c.evidence[pick].account + "</p>";
}
function connect(j) {
  if (pick < 0) return talk(j);
  const w = c.witnesses[j],
    i = pick;
  if (!s.met.includes(j)) {
    talk(j);
    return;
  }
  pick = -1;
  const hit = w.challenge?.evidence === c.evidence[i].id;
  if (!s.links.some(([a, b]) => a === i && b === j)) s.links.push([i, j]);
  if (hit) s.unlocked = true;
  else s.miss++;
  save();
  board();
  const line = hit ? w.challenge.reply : reaction(w, 0);
  note(hit ? 550 : 120);
  readLine(w, line);
  popup(
    face(w, "speaking") +
      "<small>" +
      (hit ? "Contradiction found" : "Statement stands") +
      "</small><h3>" +
      w.title +
      "</h3><blockquote>" +
      line +
      '</blockquote><div style="clear:both">' +
      (hit
        ? btn(
            "Search " + rooms[locationOf(1)] + " →",
            "search(" + locationOf(1) + ")",
            "primary",
          )
        : btn("Try another connection", "dlg.close()")) +
      "</div>",
  );
}
function hint() {
  s.hints++;
  save();
  $("#detail").textContent = s.unlocked
    ? "Use the record you unlocked and the record that explains the motive."
    : "Compare " +
      c.evidence[0].title +
      " in " +
      rooms[locationOf(0)] +
      " with " +
      c.witnesses.find((w) => w.challenge).title +
      "’s account.";
}
function verdict() {
  const select = (name, opts) =>
    "<label>" +
    name +
    '<select required><option value="">Choose…</option>' +
    opts
      .map(([id, title]) => '<option value="' + id + '">' + title + "</option>")
      .join("") +
    "</select></label>";
  if (!s.unlocked || s.met.length < 3 || s.found.length < 4) {
    popup(
      "<h3>Before you file</h3><p>Collect all four records, interview all three witnesses and resolve a contradiction.</p>" +
        btn("Review board", "board()"),
    );
    return;
  }
  const records = s.found.map((i) => [c.evidence[i].id, c.evidence[i].title]);
  screen(
    "<section class=panel><small>Final report</small><h2>" +
      c.title +
      '</h2><form style="display:block">' +
      select(
        c.question[0],
        c.witnesses.map((w) => [w.id, w.title]),
      ) +
      select(c.question[1], c.motives) +
      select("Proof A", records) +
      select("Proof B", records) +
      btn("File verdict", "void 0", "primary") +
      "</form></section>",
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const [a, b, d, f] = [...document.querySelectorAll("select")].map(
      (x) => x.value,
    );
    if (d === f) return message("Choose two different records.");
    const correct = a === c.answer[0] && b === c.answer[1],
      proof = c.proof.every((x) => [d, f].includes(x));
    if (correct && proof) {
      s.end = "solved";
      save();
      ending();
      return;
    }
    s.miss++;
    save();
    popup(
      "<h3>" +
        (correct ? "Insufficient proof" : "Conflicting testimony") +
        "</h3><p>" +
        (correct
          ? "Which two records establish both identity and motive?"
          : "Your account conflicts with the records. Reconsider who acted and why.") +
        "</p>" +
        btn("Revise", "dlg.close()", "primary") +
        " " +
        btn("Close unsolved", "s.end='cold';save();ending()"),
    );
  };
}
function ending() {
  const solved = s.end === "solved",
    score = Math.max(0, 100 - s.hints * 10 - s.miss * 5);
  screen(
    "<div class=hero><small>" +
      (solved
        ? "Case solved · " +
          score +
          "/100 · " +
          (score >= 90
            ? "Chief inspector"
            : score >= 70
              ? "Detective"
              : "Investigator")
        : "Cold case") +
      "</small><h2>" +
      c.title +
      "</h2><div id=reel></div></div>",
    false,
  );
  const frames = solved
    ? [
        ...(s.mode === 1 ? [0, 2, 1, 3] : [2, 0, 1]).map((i) => [
          locationOf(i),
          c.evidence[i].account,
        ]),
        [0, c.solution],
      ]
    : [[0, "The report was withdrawn. The case remains open."]];
  const token = seq;
  function frame(n) {
    if (token !== seq) return;
    stage.className = "r" + frames[n][0];
    note([196, 247, 294, 392, 494][n], 3);
    const last = n === frames.length - 1;
    $("#reel").innerHTML =
      "<div class=panel><small>Reconstruction / 0" +
      (n + 1) +
      "</small><p>" +
      frames[n][1] +
      "</p>" +
      (last
        ? btn(
            s.mode === 2 ? "New variation" : "Replay",
            "start(" + s.mode + ",true)",
            "primary",
          ) +
          " " +
          btn("Case files", "home()")
        : btn("Skip →", "finishReel()")) +
      "</div>";
    if (!last) setTimeout(() => frame(n + 1), 4400);
  }
  window.finishReel = () => {
    frame(frames.length - 1);
    seq++;
  };
  frame(0);
}
home();
async function mapView() {
  popup(
    "<small>Meridian Observatory</small><h3>Choose a room</h3><div id=plan></div><div class=row>" +
      rooms
        .map((name, i) =>
          btn(name, "search(" + i + ")", s.room === i ? "chosen" : ""),
        )
        .join("") +
      "</div>",
  );
  try {
    const { plan } = await import("./plan.js");
    if ($("#plan")) plan($("#plan"), s.room, search);
  } catch {
    if ($("#plan")) $("#plan").hidden = true;
  }
}
