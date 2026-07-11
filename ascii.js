const KEY_MAP = {
  '1': ['.', ',', '!', '?', '1'],
  '2': ['a', 'b', 'c', '2'],
  '3': ['d', 'e', 'f', '3'],
  '4': ['g', 'h', 'i', '4'],
  '5': ['j', 'k', 'l', '5'],
  '6': ['m', 'n', 'o', '6'],
  '7': ['p', 'q', 'r', 's', '7'],
  '8': ['t', 'u', 'v', '8'],
  '9': ['w', 'x', 'y', 'z', '9'],
  '0': [' '],
};

const CYCLE_TIMEOUT = 650;

let message = '';
let shiftOn = false;

let cycleKey = null;
let cycleIndex = 0;
let cycleTimer = null;

const messageEl = document.getElementById('message');
const pendingHintEl = document.getElementById('pendingHint');
const asciiBody = document.getElementById('asciiBody');
const shiftKey = document.getElementById('shiftKey');
const backspaceKey = document.getElementById('backspaceKey');
const clearBtn = document.getElementById('clearBtn');

function toHex2(n){ return n.toString(16).toUpperCase().padStart(2, '0'); }
function toBin8(n){ return n.toString(2).padStart(8, '0'); }

function renderScreen(){
  messageEl.innerHTML = (message.length ? escapeHtml(message) : '') + '<span class="caret"></span>';
  pendingHintEl.textContent = message.length
    ? `${message.length} character${message.length === 1 ? '' : 's'}`
    : 'Press a key to begin';
}

function escapeHtml(s){
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/ /g, '&nbsp;');
}

function renderTable(){
  asciiBody.innerHTML = '';
  if(message.length === 0){
    asciiBody.innerHTML = '<tr class="empty-row"><td colspan="4">No characters yet</td></tr>';
    return;
  }
  for(const ch of message){
    const code = ch.charCodeAt(0);
    const displayChar = ch === ' ' ? '␠' : ch;
    const row = document.createElement('tr');
    row.innerHTML = `<td class="char">${displayChar}</td><td>${code}</td><td>0x${toHex2(code)}</td><td>${toBin8(code)}</td>`;
    asciiBody.appendChild(row);
  }
  // auto scroll to bottom
  const wrap = asciiBody.parentElement.parentElement;
  wrap.scrollTop = wrap.scrollHeight;
}

function commitPendingIfAny(){
  cycleKey = null;
  cycleIndex = 0;
  clearTimeout(cycleTimer);
  document.querySelectorAll('.key.active-cycle').forEach(el => el.classList.remove('active-cycle'));
}

function pressDigit(key, btn){
  const letters = KEY_MAP[key];
  if(!letters) return;

  if(cycleKey === key){
    // continue cycling: remove last inserted char, insert next
    message = message.slice(0, -1);
    cycleIndex = (cycleIndex + 1) % letters.length;
  } else {
    // new key: commit any prior cycle, start fresh
    commitPendingIfAny();
    cycleKey = key;
    cycleIndex = 0;
    btn.classList.add('active-cycle');
  }

  let ch = letters[cycleIndex];
  if(shiftOn && /[a-z]/.test(ch)) ch = ch.toUpperCase();

  message += ch;
  renderScreen();
  renderTable();

  clearTimeout(cycleTimer);
  cycleTimer = setTimeout(() => {
    commitPendingIfAny();
  }, CYCLE_TIMEOUT);
}

document.querySelectorAll('.key[data-key]').forEach(btn => {
  btn.addEventListener('click', () => pressDigit(btn.dataset.key, btn));
});

shiftKey.addEventListener('click', () => {
  shiftOn = !shiftOn;
  shiftKey.classList.toggle('active-cycle', shiftOn);
});

backspaceKey.addEventListener('click', () => {
  commitPendingIfAny();
  message = message.slice(0, -1);
  renderScreen();
  renderTable();
});

clearBtn.addEventListener('click', () => {
  commitPendingIfAny();
  message = '';
  shiftOn = false;
  shiftKey.classList.remove('active-cycle');
  renderScreen();
  renderTable();
});

renderScreen();
renderTable();
