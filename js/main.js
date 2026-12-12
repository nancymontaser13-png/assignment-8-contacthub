const $ = id => document.getElementById(id);
const form = $('form'), dialog = $('dialog');
let contacts = [];
let editId = null;

try { contacts = JSON.parse(localStorage.getItem('contacts')) || []; } catch {}

const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

function save() {
  try { localStorage.setItem('contacts', JSON.stringify(contacts)); } catch {}
  render();
}

function render() {
  const q = $('search').value.trim().toLowerCase();
  const shown = contacts.filter(c =>
    [c.name, c.phone, c.email].some(v => v.toLowerCase().includes(q)));

  $('count').textContent = contacts.length;

  $('list').innerHTML = shown.map(c => `
    <div class="card" data-id="${c.id}">
      <div>
        <strong>${esc(c.name)}</strong><br>
        <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a><br>
        <small>${esc(c.email)}</small>
      </div>
      <div>
        <button class="ghost ${c.fav ? 'on-fav' : ''}" data-act="fav" aria-label="Favorite"><i class="fa-solid fa-star"></i></button>
        <button class="ghost ${c.emg ? 'on-emg' : ''}" data-act="emg" aria-label="Emergency"><i class="fa-solid fa-heart-pulse"></i></button>
        <button class="ghost" data-act="edit" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
        <button class="ghost" data-act="del" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>`).join('') || `
    <div class="no-data">
      <span class="icon"><i class="fa-solid fa-address-book"></i></span>
      <p>No contacts found</p>
      <p>${contacts.length ? 'Try a different search' : 'Click "Add Contact" to get started'}</p>
    </div>`;

  side('favList', 'fav', 'No favorites yet');
  side('emgList', 'emg', 'No emergency contacts');
}

function side(id, key, emptyText) {
  $(id).innerHTML = contacts.filter(c => c[key]).map(c =>
    `<li><span>${esc(c.name)}</span><a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></li>`
  ).join('') || `<li class="empty">${emptyText}</li>`;
}

function openForm(contact) {
  form.reset();
  editId = contact?.id ?? null;
  $('formTitle').textContent = contact ? 'Edit Contact' : 'Add Contact';
  if (contact) {
    for (const k of ['name', 'phone', 'email']) form.elements[k].value = contact[k];
    form.elements.fav.checked = contact.fav;
    form.elements.emg.checked = contact.emg;
  }
  dialog.showModal();
}

$('addBtn').onclick = () => openForm();
$('cancel').onclick = () => dialog.close();
$('search').oninput = render;

form.onsubmit = e => {
  e.preventDefault();
  const el = form.elements;
  const name = el.name.value.trim();
  if (!name) return el.name.focus();
  const data = {
    id: editId ?? Date.now(),
    name,
    phone: el.phone.value.trim(),
    email: el.email.value.trim(),
    fav: el.fav.checked,
    emg: el.emg.checked
  };
  contacts = editId === null
    ? [...contacts, data]
    : contacts.map(c => c.id === editId ? data : c);
  dialog.close();
  save();
};

$('list').onclick = e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const c = contacts.find(x => x.id === Number(btn.closest('.card').dataset.id));
  const act = btn.dataset.act;
  if (act === 'edit') return openForm(c);
  if (act === 'del') {
    if (!confirm(`Delete ${c.name}?`)) return;
    contacts = contacts.filter(x => x !== c);
  } else {
    c[act] = !c[act];
  }
  save();
};

render();