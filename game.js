const byId = id => document.getElementById(id);
const storageKey = 'after-hours-cases-v2';
const fresh = () => ({read: [], pinned: [], active: '', suspect: '', motive: '', challenged: false, solved: false});
const dossier = byId('dossier');
const result = byId('result');
const form = byId('verdict-form');
const suspect = byId('suspect');
const motive = byId('motive');
const submit = form.querySelector('button[type="submit"]');

function normalize(value, mystery) {
  const saved = value || {};
  const challenged = saved.challenged === true || saved.solved === true;
  const hidden = mystery.witnesses.find(entry => entry.challenge).challenge.unlock;
  const available = mystery.evidence.filter(entry => challenged || entry.id !== hidden);
  const entries = [...mystery.witnesses, ...available];
  const read = entries.filter(entry => saved.read?.includes?.(entry.id)).map(entry => entry.id);
  return {
    ...fresh(), ...saved, challenged, read,
    solved: saved.solved === true,
    active: read.includes(saved.active) ? saved.active : '',
    pinned: available.filter(entry => read.includes(entry.id) && saved.pinned?.includes?.(entry.id)).map(entry => entry.id)
  };
}

function restore() {
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(storageKey)) || {
      lens: JSON.parse(localStorage.getItem('after-hours-vanishing-lens-v1'))
    };
  } catch {
    // The game works with browser storage disabled.
  }
  const lens = normalize(saved.lens, cases[0]);
  const secondUnlocked = saved.secondUnlocked === true || lens.solved;
  return {
    lens, signal: normalize(saved.signal, cases[1]), secondUnlocked,
    active: secondUnlocked && saved.active === 'signal' ? 'signal' : 'lens',
    sound: saved.sound === true
  };
}
const notebook = restore();
let current = cases.find(mystery => mystery.id === notebook.active);
let state = notebook[current.id];
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(notebook)); } catch {}
}

function visibleEvidence() {
  const hidden = current.witnesses.find(entry => entry.challenge).challenge.unlock;
  return current.evidence.filter(entry => state.challenged || entry.id !== hidden);
}

function renderDirectory(id, group) {
  const list = byId(id);
  list.replaceChildren();
  for (const entry of group) {
    const button = document.createElement('button');
    button.className = 'item';
    button.type = 'button';
    button.dataset.entry = entry.id;
    button.innerHTML = '<span aria-hidden="true">' + entry.mark + '</span><span><strong>' + entry.title +
      '</strong><small>' + entry.subtitle + '</small></span><span class="item-status"></span>';
    button.addEventListener('click', () => openEntry(entry));
    list.append(button);
  }
}

function renderCases() {
  const nav = byId('case-select');
  nav.replaceChildren();
  for (const mystery of cases) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = mystery.title;
    button.disabled = mystery.id === 'signal' && !notebook.secondUnlocked;
    button.setAttribute('aria-current', String(current === mystery));
    if (button.disabled || notebook[mystery.id].solved) {
      const label = document.createElement('span');
      label.className = 'case-locked';
      label.textContent = button.disabled ? 'Unlock by solving the first case' : 'Case closed';
      button.append(label);
    }
    button.addEventListener('click', () => {
      notebook.active = mystery.id;
      loadCase(mystery);
      nav.querySelector('[aria-current="true"]').focus();
      save();
    });
    nav.append(button);
  }
}

function renderProgress() {
  const interviewed = current.witnesses.filter(entry => state.read.includes(entry.id)).length;
  const inspected = visibleEvidence().filter(entry => state.read.includes(entry.id)).length;
  byId('progress').textContent = state.solved ? 'Case closed' :
    interviewed + '/3 interviewed · ' + inspected + '/' + visibleEvidence().length + ' inspected';
  for (const button of document.querySelectorAll('.item')) {
    const id = button.dataset.entry;
    button.setAttribute('aria-pressed', String(state.active === id));
    button.querySelector('.item-status').textContent = state.pinned.includes(id) ? 'Pinned'
      : state.read.includes(id) ? 'Read' : '';
  }
  submit.disabled = state.solved || interviewed < current.witnesses.length || !state.challenged || state.pinned.length < 2;
  byId('verdict-hint').textContent = state.solved ? 'Case solved.' :
    interviewed < current.witnesses.length ? 'Interview all three witnesses before submitting.' :
    !state.challenged ? 'Bring a record that contradicts Mara’s assumption back to her.' :
    state.pinned.length < 2 ? 'Pin at least two evidence records.' : 'Ready to submit a verdict.';
  byId('pins').replaceChildren(...visibleEvidence().filter(entry => state.pinned.includes(entry.id)).map(entry => {
    const pin = document.createElement('span');
    pin.textContent = entry.title;
    return pin;
  }));
}

function openEntry(entry) {
  state.active = entry.id;
  if (!state.read.includes(entry.id)) state.read.push(entry.id);
  renderDossier();
  renderProgress();
  save();
  dossier.querySelector('h3').focus();
}

function renderDossier() {
  const entry = [...current.witnesses, ...visibleEvidence()].find(item => item.id === state.active);
  if (!entry) {
    dossier.innerHTML = '<p class="file-type">Case briefing</p><h3 tabindex="-1">' +
      current.title + '</h3><p>' + current.briefing + '</p><p class="briefing-audio">Listen to the briefing</p><audio controls preload="none" src="briefing-' +
      current.id + '.mp3" aria-label="Listen to the case briefing"></audio>';
    return;
  }
  const isRecord = !entry.topics;
  dossier.innerHTML = '<p class="file-type">' + (isRecord ? 'Record ' + entry.mark : 'Interview') +
    ' · ' + entry.subtitle + '</p><h3 tabindex="-1">' + entry.title + '</h3><blockquote>' + entry.account +
    '</blockquote>' + (isRecord ? '<p>' + entry.detail + '</p><button type="button" class="pin"></button>' : '');
  if (!isRecord) {
    renderInterview(entry);
    if (entry.challenge) renderChallenge(entry.challenge);
    return;
  }
  const pin = dossier.querySelector('.pin');
  const update = () => {
    const pinned = state.pinned.includes(entry.id);
    pin.setAttribute('aria-pressed', String(pinned));
    pin.textContent = pinned ? 'Unpin evidence' : 'Pin evidence';
  };
  update();
  pin.addEventListener('click', () => {
    if (state.pinned.includes(entry.id)) state.pinned = state.pinned.filter(id => id !== entry.id);
    else {
      state.pinned.push(entry.id);
      playCue([392]);
    }
    update();
    if (!state.solved) result.replaceChildren();
    renderProgress();
    save();
  });
}

function renderInterview(entry) {
  const section = document.createElement('section');
  section.className = 'follow-up';
  section.innerHTML = '<h4>Follow up</h4><div class="prompt-list"></div>' +
    '<form class="question-row"><label>Ask in your own words<input name="question" maxlength="180" required autocomplete="off"></label>' +
    '<button type="submit" class="pin interview-action">Ask</button></form>' +
    '<label class="model-switch"><input type="checkbox"> Enable AI matching (first use downloads a model)</label>' +
    '<div class="reply-output" role="status"></div>';
  dossier.append(section);
  const prompts = section.querySelector('.prompt-list');
  const reply = section.querySelector('.reply-output');
  const model = section.querySelector('input[type="checkbox"]');
  model.checked = aiEnabled;
  model.addEventListener('change', () => { aiEnabled = model.checked; });
  let request = 0;
  for (const topic of entry.topics) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = topic.ask;
    button.addEventListener('click', () => {
      request += 1;
      delete reply.dataset.mode;
      reply.textContent = topic.reply;
    });
    prompts.append(button);
  }
  section.querySelector('form').addEventListener('submit', async event => {
    event.preventDefault();
    const question = new FormData(event.currentTarget).get('question').trim();
    if (!question) return;
    const turn = ++request;
    let topic = keywordMatch(question, entry.topics);
    let modelUnavailable = false;
    const useModel = model.checked;
    delete reply.dataset.mode;
    if (useModel) {
      reply.textContent = 'Matching the question to this witness’s account…';
      try {
        topic = await modelMatch(question, entry.topics) || topic;
      } catch {
        modelUnavailable = true;
      }
    }
    if (turn !== request || !section.isConnected) return;
    reply.textContent = (topic?.reply || 'I can’t add anything about that. Try a suggested follow-up.') +
      (modelUnavailable ? ' AI matching is unavailable. Suggested questions still work.' : '');
    reply.dataset.mode = useModel && !modelUnavailable ? 'model' : 'authored';
  });
}

function renderChallenge(challenge) {
  const section = document.createElement('section');
  section.className = 'challenge';
  const unlocked = current.evidence.find(entry => entry.id === challenge.unlock);
  const inspected = visibleEvidence().filter(entry => state.read.includes(entry.id));
  section.innerHTML = '<h4>Challenge the account</h4>' + (state.challenged
    ? '<p>' + challenge.reply + '</p><button class="unlock" type="button">Open ' + unlocked.title.toLowerCase() + '</button>'
    : inspected.length
      ? '<form class="challenge-row"><label>Choose an inspected record<select name="record" required></select></label>' +
        '<button class="pin interview-action" type="submit">Present evidence</button></form><div class="challenge-output" role="status"></div>'
      : '<p>Inspect a record before you present it to Mara.</p>');
  dossier.append(section);
  if (state.challenged) {
    section.querySelector('.unlock').addEventListener('click', () => openEntry(unlocked));
    return;
  }
  if (!inspected.length) return;
  const select = section.querySelector('select');
  select.add(new Option('Choose a record', ''));
  for (const entry of inspected) select.add(new Option(entry.title, entry.id));
  section.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    if (select.value !== challenge.evidence) {
      section.querySelector('.challenge-output').textContent = 'That record doesn’t challenge my assumption. What does it actually show?';
      return;
    }
    state.challenged = true;
    playCue([330, 440, 587]);
    renderDirectory('evidence', visibleEvidence());
    renderDossier();
    renderProgress();
    save();
    dossier.querySelector('.unlock').focus();
  });
}

function feedback(kind, title, body) {
  result.dataset.kind = kind;
  const heading = document.createElement('strong');
  heading.textContent = title;
  result.replaceChildren(heading, document.createTextNode(' ' + body));
}

function showSolution() {
  feedback('solved', 'Case closed.', current.solution);
  if (current.id === 'lens') {
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'unlock next-case';
    next.textContent = 'Open The Midnight Signal';
    next.addEventListener('click', () => {
      notebook.active = 'signal';
      loadCase(cases[1]);
      save();
      byId('case-select').querySelector('[aria-current="true"]').focus();
    });
    result.append(next);
  }
}

function fillSelect(control, choices, value) {
  control.replaceChildren(new Option('Choose an answer', ''),
    ...choices.map(([id, name]) => new Option(name, id)));
  control.value = choices.some(([id]) => id === value) ? value : '';
  control.disabled = state.solved;
}

function loadCase(mystery) {
  current = mystery;
  state = notebook[current.id];
  byId('case-id').textContent = current.title.toUpperCase();
  byId('case-time').textContent = current.time;
  byId('case-time').dateTime = current.time;
  byId('case-title').innerHTML = current.heading[0] + '<br><em>' + current.heading[1] + '</em>';
  byId('premise').textContent = current.premise;
  byId('suspect-label').textContent = current.question[0];
  byId('motive-label').textContent = current.question[1];
  fillSelect(suspect, current.witnesses.map(entry => [entry.id, entry.title]), state.suspect);
  fillSelect(motive, current.motives, state.motive);
  renderCases();
  renderDirectory('witnesses', current.witnesses);
  renderDirectory('evidence', visibleEvidence());
  renderDossier();
  renderProgress();
  result.replaceChildren();
  if (state.solved) showSolution();
  document.dispatchEvent(new CustomEvent('casechange', {detail: current.id}));
}

form.addEventListener('change', () => {
  state.suspect = suspect.value;
  state.motive = motive.value;
  if (!state.solved) result.replaceChildren();
  save();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (submit.disabled || !form.reportValidity()) return;
  if (suspect.value !== current.answer[0] || motive.value !== current.answer[1]) {
    feedback('retry', 'The verdict doesn’t fit the records.', 'Look for one record that names the person and another that explains why they acted.');
  } else if (!current.proof.every(id => state.pinned.includes(id))) {
    feedback('retry', 'Your case needs stronger evidence.', 'Pin the records that directly support who acted and why.');
  } else {
    state.solved = true;
    if (current.id === 'lens') notebook.secondUnlocked = true;
    suspect.disabled = true;
    motive.disabled = true;
    renderCases();
    renderProgress();
    showSolution();
    save();
    playCue([392, 523, 659, 784]);
  }
  result.focus();
});

byId('reset').addEventListener('click', () => {
  if (state.read.length && !window.confirm('Restart the case and clear its progress?')) return;
  notebook[current.id] = fresh();
  loadCase(current);
  save();
});

let aiEnabled = false;
let modelPromise;
const vectors = new WeakMap();
function keywordMatch(question, topics) {
  const words = new Set(question.toLowerCase().match(/[a-z]+/g));
  const [first, second] = topics.map(topic => topic.keys.filter(word => words.has(word)).length);
  return first === second ? undefined : topics[first > second ? 0 : 1];
}
async function loadModel() {
  const {env, pipeline} = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
  env.allowLocalModels = false;
  env.backends.onnx.wasm.numThreads = 1;
  return pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', {device: 'wasm', dtype: 'q8'});
}
async function modelMatch(question, topics) {
  modelPromise ||= loadModel().catch(error => {
    modelPromise = undefined;
    throw error;
  });
  const embed = await modelPromise;
  const options = {pooling: 'mean', normalize: true};
  if (!vectors.has(topics)) vectors.set(topics, (await embed(topics.map(topic => topic.ask), options)).tolist());
  const vector = (await embed(question, options)).tolist()[0];
  const scores = vectors.get(topics).map((candidate, index) => ({
    index, score: candidate.reduce((sum, value, dim) => sum + value * vector[dim], 0)
  })).sort((a, b) => b.score - a.score);
  if (scores[0].score >= .55 && scores[0].score - scores[1].score >= .09) return topics[scores[0].index];
}

const sound = byId('sound');
let soundContext;
function updateSound() {
  sound.setAttribute('aria-pressed', String(notebook.sound));
  sound.textContent = 'Sound ' + (notebook.sound ? 'on' : 'off');
}
sound.addEventListener('click', () => {
  notebook.sound = !notebook.sound;
  updateSound();
  save();
  playCue([440, 587]);
});
async function playCue(notes) {
  if (!notebook.sound || !window.AudioContext) return;
  try {
    soundContext ||= new AudioContext();
    await soundContext.resume();
    const start = soundContext.currentTime;
    notes.forEach((frequency, index) => {
      const time = start + index * .095;
      const tone = soundContext.createOscillator();
      const gain = soundContext.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.001, time);
      gain.gain.exponentialRampToValueAtTime(.055, time + .025);
      gain.gain.exponentialRampToValueAtTime(.001, time + .23);
      tone.connect(gain).connect(soundContext.destination);
      tone.start(time);
      tone.stop(time + .235);
    });
  } catch {
    // Audio is optional.
  }
}
updateSound();
loadCase(current);
