const witnesses = [
  {
    id: 'mara', mark: 'MV', title: 'Mara Vale', subtitle: 'Curator',
    account: 'I put the lens in the display at nine. At quarter past ten, I heard the loading bell. I assumed someone had taken it out to the street.'
  },
  {
    id: 'eli', mark: 'EM', title: 'Eli Mercer', subtitle: 'Night technician',
    account: 'I signed out the padded trolley for the roof crew. When I got back from the west hall, the glass case was already empty.'
  },
  {
    id: 'nora', mark: 'NF', title: 'Nora Finch', subtitle: 'Photographer',
    account: 'I asked to photograph the lens, but Mara said no. When I packed up, I saw the trolley turn toward the dry store. I never saw it reach the loading door.'
  }
];

const evidence = [
  {
    id: 'gate', mark: '01', title: 'Loading door log', subtitle: 'Security system',
    account: '22:15 — Loading bell activated. Door remained locked. No authorized opening between 21:00 and 22:30.',
    detail: 'The bell can ring while the door stays locked.'
  },
  {
    id: 'transfer', mark: '02', title: 'Transfer slip', subtitle: 'Dry store intake',
    account: '22:16 — Item received: Meridian Lens. Origin: Rotunda display. Delivered by: Eli Mercer. Container: padded trolley.',
    detail: 'This slip is signed by the dry store attendant.'
  },
  {
    id: 'leak', mark: '03', title: 'Maintenance alert', subtitle: 'Facilities dispatch',
    account: '22:12 — Water dripping above the rotunda display. Priority action: move the Meridian Lens to the dry store immediately.',
    detail: 'The alert was sent to the night technician.'
  },
  {
    id: 'photos', mark: '04', title: 'Contact sheet', subtitle: 'Photographer’s camera',
    account: '22:12–22:17 — Five photos from the west hall. The trolley is visible in the last frame. Its cargo is under a cover.',
    detail: 'The camera stayed in the hall. None of the photos reveal what was on the trolley.'
  }
];

const entries = [...witnesses, ...evidence];
const key = 'after-hours-vanishing-lens-v1';
const fresh = () => ({ read: [], pinned: [], active: '', suspect: '', motive: '', solved: false });
const byId = id => document.getElementById(id);

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Array.isArray(saved.read) && Array.isArray(saved.pinned)) {
      return {
        ...fresh(), ...saved,
        read: entries.filter(entry => saved.read.includes(entry.id)).map(entry => entry.id),
        pinned: evidence.filter(entry => saved.pinned.includes(entry.id)).map(entry => entry.id)
      };
    }
  } catch {
    // The case also works when browser storage is unavailable.
  }
  return fresh();
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch {}
}

let state = restore();
const dossier = byId('dossier');
const result = byId('result');
const form = byId('verdict-form');
const suspect = byId('suspect');
const motive = byId('motive');
suspect.value = state.suspect;
motive.value = state.motive;

function renderDirectory(id, group) {
  const list = byId(id);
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

function renderProgress() {
  const interviewed = witnesses.filter(entry => state.read.includes(entry.id)).length;
  const inspected = evidence.filter(entry => state.read.includes(entry.id)).length;
  const progress = state.solved ? 'Case closed' : interviewed + '/3 interviewed · ' + inspected + '/4 inspected';
  if (byId('progress').textContent !== progress) byId('progress').textContent = progress;
  for (const button of document.querySelectorAll('.item')) {
    const id = button.dataset.entry;
    button.setAttribute('aria-pressed', String(state.active === id));
    button.querySelector('.item-status').textContent = state.pinned.includes(id) ? 'Pinned'
      : state.read.includes(id) ? 'Read' : '';
  }
  const available = evidence.filter(entry => state.read.includes(entry.id)).length;
  form.querySelector('button[type="submit"]').disabled = state.solved || interviewed < witnesses.length ||
    available < 2 || state.pinned.length < 2;
  byId('verdict-hint').textContent = state.solved ? 'Case solved.' : interviewed < witnesses.length
    ? 'Interview all three witnesses before submitting.'
    : state.pinned.length < 2 ? 'Pin at least two evidence records.' : 'Ready to submit a verdict.';
  byId('pins').replaceChildren(...evidence.filter(entry => state.pinned.includes(entry.id)).map(entry => {
    const item = document.createElement('span');
    item.textContent = entry.title;
    return item;
  }));
}

function renderDossier() {
  const entry = entries.find(item => item.id === state.active);
  if (!entry) {
    dossier.innerHTML = '<p class="file-type">Case briefing</p><h3 tabindex="-1">The empty display</h3>' +
      '<p>The observatory closed to visitors at 22:00. At 22:18, the curator reported the Meridian Lens missing. ' +
      'Start with a witness, then compare their account with the records.</p>';
    return;
  }
  const isRecord = evidence.includes(entry);
  dossier.innerHTML = '<p class="file-type">' + (isRecord ? 'Record ' + entry.mark : 'Interview') +
    ' · ' + entry.subtitle + '</p><h3 tabindex="-1">' + entry.title + '</h3><blockquote>' + entry.account +
    '</blockquote>' + (isRecord ? '<p>' + entry.detail + '</p><button type="button" class="pin"></button>' : '');
  if (isRecord) {
    const pin = dossier.querySelector('.pin');
    updatePinButton(pin, entry);
    pin.addEventListener('click', () => {
      state.pinned = state.pinned.includes(entry.id) ? state.pinned.filter(id => id !== entry.id)
        : [...state.pinned, entry.id];
      updatePinButton(pin, entry);
      if (!state.solved) result.replaceChildren();
      renderProgress();
      save();
    });
  }
}

function updatePinButton(button, entry) {
  const pinned = state.pinned.includes(entry.id);
  button.setAttribute('aria-pressed', String(pinned));
  button.textContent = pinned ? 'Unpin evidence' : 'Pin evidence';
}

function openEntry(entry) {
  state.active = entry.id;
  if (!state.read.includes(entry.id)) state.read.push(entry.id);
  renderDossier();
  renderProgress();
  save();
  dossier.querySelector('h3').focus();
}

function feedback(kind, title, body) {
  result.dataset.kind = kind;
  const heading = document.createElement('strong');
  heading.textContent = title;
  result.replaceChildren(heading, document.createTextNode(' ' + body));
}

function showSolution() {
  feedback('solved', 'Case closed.', 'Eli moved the lens to protect it from the leak. The signed transfer slip places him at the dry store with the lens, and the maintenance alert explains why it had to be moved.');
}

form.addEventListener('change', () => {
  state.suspect = suspect.value;
  state.motive = motive.value;
  if (!state.solved) result.replaceChildren();
  save();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (form.querySelector('button[type="submit"]').disabled) return;
  if (suspect.value !== 'eli' || motive.value !== 'repair') {
    feedback('retry', 'The verdict doesn’t fit the records.', 'Look for one record that puts a name on the transfer and another that explains why it was urgent.');
  } else if (!state.pinned.includes('transfer') || !state.pinned.includes('leak')) {
    feedback('retry', 'Your case needs stronger evidence.', 'Pin the records that show who delivered the lens and why the transfer was ordered.');
  } else {
    state.solved = true;
    suspect.disabled = true;
    motive.disabled = true;
    showSolution();
    renderProgress();
    save();
  }
  result.focus();
});

byId('reset').addEventListener('click', () => {
  if (state.read.length && !window.confirm('Restart the case and clear your current progress?')) return;
  state = fresh();
  suspect.disabled = false;
  motive.disabled = false;
  form.reset();
  result.replaceChildren();
  renderDossier();
  renderProgress();
  save();
});

renderDirectory('witnesses', witnesses);
renderDirectory('evidence', evidence);
renderDossier();
renderProgress();
if (state.solved) {
  suspect.disabled = true;
  motive.disabled = true;
  showSolution();
}
