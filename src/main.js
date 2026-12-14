import './styles.css';

const icon = (name, size = 18) => {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
    note: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cloud: '<path d="M20 16.2A4.5 4.5 0 0 0 18 7.5a6 6 0 0 0-11.6 1.8A4 4 0 0 0 7 17h12"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.grid}</svg>`;
};

const defaultWidgets = [
  { id: 1, type: 'checklist', title: 'Today\'s focus', color: 'violet', items: [{ text: 'Finish the project concept', done: true }, { text: 'Take a short break', done: false }, { text: 'Read for 20 minutes', done: false }] },
  { id: 2, type: 'note', title: 'Little reminder', color: 'amber', body: 'Make something useful.\nMake it yours.\nKeep going.' },
  { id: 3, type: 'clock', title: 'Local time', color: 'blue' },
  { id: 4, type: 'quote', title: 'A thought for today', color: 'green', body: 'Small steps every day add up to big changes.' }
];

let widgets = load('ow-widgets', defaultWidgets);
let activeView = 'overview';
let activeFilter = 'all';
let modalOpen = false;
let selectedType = 'checklist';

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? structuredClone(fallback); }
  catch { return structuredClone(fallback); }
}
function save() { localStorage.setItem('ow-widgets', JSON.stringify(widgets)); }
function esc(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function progress() {
  const tasks = widgets.filter(w => w.type === 'checklist').flatMap(w => w.items || []);
  return { done: tasks.filter(t => t.done).length, total: tasks.length };
}
function widgetCard(w) {
  const common = `<div class="widget-top"><span class="widget-kind">${w.type}</span><button class="icon-btn" data-delete="${w.id}" aria-label="Remove widget">${icon('dots', 18)}</button></div>`;
  if (w.type === 'checklist') {
    const done = w.items.filter(i => i.done).length;
    return `<article class="widget-card ${w.color}" data-widget="${w.id}">${common}<h3>${esc(w.title)}</h3><div class="task-progress"><span>${done} of ${w.items.length} completed</span><span>${w.items.length ? Math.round(done / w.items.length * 100) : 0}%</span></div><div class="progress-track"><span style="width:${w.items.length ? done / w.items.length * 100 : 0}%"></span></div><div class="task-list">${w.items.map((item, i) => `<label class="task-row ${item.done ? 'is-done' : ''}"><input type="checkbox" data-task="${w.id}" data-index="${i}" ${item.done ? 'checked' : ''}><span class="fake-check">${icon('check', 12)}</span><span>${esc(item.text)}</span></label>`).join('')}</div><button class="text-action" data-add-task="${w.id}">${icon('plus', 14)} Add a task</button></article>`;
  }
  if (w.type === 'note') return `<article class="widget-card ${w.color}" data-widget="${w.id}">${common}<h3>${esc(w.title)}</h3><p class="note-body">${esc(w.body).replace(/\n/g, '<br>')}</p><button class="text-action" data-edit-note="${w.id}">Edit note <span>↗</span></button></article>`;
  if (w.type === 'clock') return `<article class="widget-card ${w.color}" data-widget="${w.id}">${common}<h3>${esc(w.title)}</h3><div class="clock-face" id="clock">${new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</div><p class="muted center">${new Date().toLocaleDateString([], {weekday:'long', month:'long', day:'numeric'})}</p></article>`;
  return `<article class="widget-card ${w.color}" data-widget="${w.id}">${common}<h3>${esc(w.title)}</h3><p class="quote-body">“${esc(w.body)}”</p><span class="quote-mark">✳</span></article>`;
}
function render() {
  const p = progress();
  const shown = widgets.filter(w => activeFilter === 'all' || w.type === activeFilter);
  document.querySelector('#app').innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand"><div class="brand-mark"><span></span><span></span><span></span><span></span></div><div><strong>open<span>widgets</span></strong><small>MAKE YOUR DESKTOP YOURS</small></div></div>
        <div class="side-label">WORKSPACE</div>
        <nav>
          <button class="nav-item ${activeView === 'overview' ? 'active' : ''}" data-view="overview">${icon('grid')}<span>My widgets</span><b>${widgets.length}</b></button>
          <button class="nav-item ${activeView === 'discover' ? 'active' : ''}" data-view="discover">${icon('sun')}<span>Discover</span></button>
          <button class="nav-item ${activeView === 'settings' ? 'active' : ''}" data-view="settings">${icon('settings')}<span>Settings</span></button>
          <button class="nav-item" data-view="support">${icon("heart")}<span>Support project</span></button>
        </nav>
        <div class="sidebar-bottom"><div class="upgrade-card"><div class="sparkle">✳</div><strong>Your desktop, your rules.</strong><p>A little space for the things that matter.</p><button data-view="discover">Explore widgets <span>↗</span></button></div><div class="profile"><div class="avatar">O</div><div><strong>Open-Widgets</strong><small>Community edition</small></div><span class="online-dot"></span></div></div>
      </aside>
      <main class="main-content">
        <header class="topbar"><div class="breadcrumb">Workspace <span>/</span> <strong>${activeView === 'overview' ? 'My widgets' : activeView[0].toUpperCase()+activeView.slice(1)}</strong></div><div class="top-actions"><span class="status"><i></i> All changes saved</span><button class="icon-btn help-btn" title="About Open-Widgets" data-view="about">?</button><button class="avatar small">O</button></div></header>
        <section class="page">
          ${activeView === 'overview' ? overview(p, shown) : activeView === 'discover' ? discover() : activeView === 'settings' ? settings() : activeView === 'support' ? support() : about()}
        </section>
      </main>
    </div>
    ${modalOpen ? modal() : ''}
    <div class="toast" id="toast" role="status"></div>`;
  bind();
  updateClock();
}
function overview(p, shown) {
  return `<div class="page-heading"><div><div class="eyebrow"><span class="eyebrow-dot"></span> YOUR PERSONAL SPACE</div><h1>Good things start <em>small.</em></h1><p class="subheading">A little corner of the internet, right on your desktop.</p></div><button class="primary-btn" id="new-widget">${icon('plus', 17)} Create widget</button></div>
  <div class="welcome-banner"><div class="banner-copy"><span class="banner-kicker">A FRESH START</span><h2>Make room for<br><em>what matters.</em></h2><p>Build a desktop that feels like yours. Add a note, track a habit, or keep your day in view.</p><button class="banner-link" id="banner-add">Add your first idea <span>→</span></button></div><div class="banner-art"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="art-card art-note"><span class="art-pin"></span><small>NOTE TO SELF</small><strong>You've got<br>this. ✳</strong></div><div class="art-card art-check"><div class="art-check-title">TODAY</div><div class="art-check-line"><i></i><span></span></div><div class="art-check-line"><i class="checked">✓</i><span></span></div><div class="art-check-line"><i></i><span class="short"></span></div></div><div class="art-star">✳</div><div class="art-spark">✦</div></div></div>
  <div class="section-heading"><div><h2>Your widgets <span class="count-pill">${widgets.length}</span></h2><p>Small tools, big difference.</p></div><div class="filter-wrap"><button class="filter-btn ${activeFilter==='all'?'selected':''}" data-filter="all">All</button><button class="filter-btn ${activeFilter==='checklist'?'selected':''}" data-filter="checklist">Tasks</button><button class="filter-btn ${activeFilter==='note'?'selected':''}" data-filter="note">Notes</button><button class="filter-btn ${activeFilter==='clock'?'selected':''}" data-filter="clock">Time</button></div></div>
  <div class="widget-grid">${shown.map(widgetCard).join('')}${widgets.length === 0 ? '<div class="empty-state"><div>✳</div><h3>Your space is waiting</h3><p>Create your first widget and make it yours.</p><button class="primary-btn" id="empty-add">Create a widget</button></div>' : ''}<button class="add-widget-card" id="add-card"><span class="add-circle">${icon('plus', 20)}</span><strong>Add a little something</strong><small>Make a widget that works for you</small></button></div>
  <div class="bottom-note"><div class="mini-stat"><span class="stat-icon">${icon('check',16)}</span><div><strong>${p.done} / ${p.total}</strong><small>Tasks completed</small></div></div><div class="bottom-quote">“Great things are done by a series of small things brought together.” <span>— Vincent van Gogh</span></div></div>`;
}
function discover() {
  const types = [{id:'checklist',name:'Checklist',desc:'Keep your day on track.',symbol:'✓',color:'violet'},{id:'note',name:'Sticky note',desc:'A place for passing thoughts.',symbol:'✎',color:'amber'},{id:'clock',name:'Clock',desc:'A little reminder of now.',symbol:'◷',color:'blue'},{id:'quote',name:'Daily thought',desc:'A spark of inspiration.',symbol:'✳',color:'green'}];
  return `<div class="page-heading"><div><div class="eyebrow">WIDGET LIBRARY</div><h1>Find your <em>flow.</em></h1><p class="subheading">Pick a little helper to make your desktop feel more like you.</p></div></div><div class="discover-grid">${types.map(t=>`<article class="discover-card ${t.color}"><div class="discover-symbol">${t.symbol}</div><span class="widget-kind">DESKTOP WIDGET</span><h3>${t.name}</h3><p>${t.desc}</p><button class="secondary-btn" data-create-type="${t.id}">Add widget ${icon('plus',14)}</button></article>`).join('')}</div><div class="library-foot">More widget types are on the way. Have an idea? Help shape the project.</div>`;
}
function settings() {
  return `<div class="page-heading"><div><div class="eyebrow">MAKE IT YOURS</div><h1>Your <em>preferences.</em></h1><p class="subheading">A few little switches to make things feel right.</p></div></div><div class="settings-panel"><div class="setting-row"><div><strong>Appearance</strong><p>Choose the look of the Open-Widgets dashboard.</p></div><div class="theme-options"><button class="theme-choice active" data-theme="dark"><span class="theme-dot dark-dot"></span>Dark</button><button class="theme-choice" data-theme="light"><span class="theme-dot light-dot"></span>Light</button></div></div><div class="setting-row"><div><strong>Launch on startup</strong><p>Open-Widgets will be ready when you are.</p></div><label class="switch"><input type="checkbox" id="startup"><span></span></label></div><div class="setting-row"><div><strong>Save widget layout</strong><p>Your widgets are saved automatically on this device.</p></div><span class="saved-label"><i></i> Enabled</span></div><div class="setting-row"><div><strong>About Open-Widgets</strong><p>Free, open-source and made to be yours.</p></div><button class="secondary-btn" data-view="about">View details ↗</button></div></div>`;
}
function support() { return '<div class="page-heading"><div><div class="eyebrow">KEEP GOOD THINGS GROWING</div><h1>Support the <em>project.</em></h1><p class="subheading">Open-Widgets is free and open-source. Help keep development going.</p></div></div><div class="about-panel"><div class="about-logo">♡</div><h2>A little support goes a long way.</h2><p>Your voluntary contribution helps with development, testing and maintenance. Every feature stays free for everyone.</p><div class="about-actions"><a class="primary-btn" href="https://paypal.me/SimonWaltherDev" target="_blank" rel="noreferrer">♡ Support via PayPal ↗</a></div><small class="donate-note">Completely optional. No paywalls or locked features.</small></div><div class="support-values"><div><strong>Free for everyone</strong><p>Essential features remain free.</p></div><div><strong>Open source</strong><p>Ideas and contributions are welcome.</p></div><div><strong>Your choice</strong><p>Donate only if you want to.</p></div></div><p class="support-thanks">Thank you for supporting Open-Widgets · SimonWalther-Dev</p>'; }
function about() {
  return `<div class="page-heading"><div><div class="eyebrow">THE LITTLE THINGS MATTER</div><h1>Made with <em>purpose.</em></h1><p class="subheading">Open-Widgets is a free and open-source desktop customization project.</p></div></div><div class="about-panel"><div class="about-logo">✳</div><h2>Open-Widgets</h2><p>Make your desktop yours.</p><div class="about-meta"><span>Version 0.1.0 · Early preview</span><span>MIT License</span><span>Created by SimonWalther-Dev</span></div><div class="about-actions"><a class="secondary-btn" href="https://github.com/SimonWalther-Dev/Open-Widgets" target="_blank" rel="noreferrer">View on GitHub ↗</a><a class="primary-btn" href="https://paypal.me/SimonWaltherDev" target="_blank" rel="noreferrer">${icon('heart',15)} Support the project</a></div><small class="donate-note">Donations are completely optional. Open-Widgets will always be free.</small></div>`;
}
function modal() {
  return `<div class="modal-backdrop" id="modal-backdrop"><div class="modal"><div class="modal-head"><div><span class="eyebrow">A NEW LITTLE HELPER</span><h2>Create a widget</h2></div><button class="icon-btn" id="close-modal">${icon('close')}</button></div><label class="field-label">Choose a type</label><div class="type-picker"><button class="type-option ${selectedType==='checklist'?'chosen':''}" data-type="checklist"><span>✓</span>Checklist</button><button class="type-option ${selectedType==='note'?'chosen':''}" data-type="note"><span>✎</span>Note</button><button class="type-option ${selectedType==='clock'?'chosen':''}" data-type="clock"><span>◷</span>Clock</button><button class="type-option ${selectedType==='quote'?'chosen':''}" data-type="quote"><span>✳</span>Thought</button></div><label class="field-label" for="widget-title">Give it a name</label><input id="widget-title" class="text-input" maxlength="36" placeholder="${selectedType==='checklist'?'My next steps':'A little reminder'}" value="${selectedType==='checklist'?'My checklist':selectedType==='note'?'Quick note':selectedType==='clock'?'Local time':'Daily thought'}"><label class="field-label">Pick an accent</label><div class="color-picker"><button class="color-swatch violet selected" data-color="violet" aria-label="Violet"></button><button class="color-swatch amber" data-color="amber" aria-label="Amber"></button><button class="color-swatch blue" data-color="blue" aria-label="Blue"></button><button class="color-swatch green" data-color="green" aria-label="Green"></button></div><div class="modal-footer"><button class="secondary-btn" id="cancel-modal">Cancel</button><button class="primary-btn" id="create-confirm">Create widget ${icon('plus',15)}</button></div></div></div>`;
}
function bind() {
  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{activeView=b.dataset.view;render();}));
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;render();}));
  ['new-widget','banner-add','add-card','empty-add'].forEach(id=>document.getElementById(id)?.addEventListener('click',openModal));
  document.querySelectorAll('[data-create-type]').forEach(b=>b.addEventListener('click',()=>{selectedType=b.dataset.createType;openModal();}));
  document.querySelectorAll('[data-task]').forEach(input=>input.addEventListener('change',()=>{const w=widgets.find(x=>x.id===Number(input.dataset.task));if(w){w.items[Number(input.dataset.index)].done=input.checked;save();render();}}));
  document.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>{widgets=widgets.filter(w=>w.id!==Number(b.dataset.delete));save();render();toast('Widget removed');}));
  document.querySelectorAll('[data-add-task]').forEach(b=>b.addEventListener('click',()=>{const text=prompt('What would you like to do?');if(text?.trim()){const w=widgets.find(x=>x.id===Number(b.dataset.addTask));w.items.push({text:text.trim(),done:false});save();render();}}));
  document.querySelectorAll('[data-edit-note]').forEach(b=>b.addEventListener('click',()=>{const w=widgets.find(x=>x.id===Number(b.dataset.editNote));const body=prompt('Edit your note',w.body);if(body!==null){w.body=body;save();render();}}));
  document.querySelectorAll('[data-type]').forEach(b=>b.addEventListener('click',()=>{selectedType=b.dataset.type;render();openModal(false);}));
  document.querySelectorAll('[data-color]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-color]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');}));
  document.getElementById('close-modal')?.addEventListener('click',closeModal);
  document.getElementById('cancel-modal')?.addEventListener('click',closeModal);
  document.getElementById('modal-backdrop')?.addEventListener('click',e=>{if(e.target.id==='modal-backdrop')closeModal();});
  document.getElementById('create-confirm')?.addEventListener('click',createWidget);
  document.querySelectorAll('[data-theme]').forEach(b=>b.addEventListener('click',()=>{document.documentElement.dataset.theme=b.dataset.theme;localStorage.setItem('ow-theme',b.dataset.theme);document.querySelectorAll('[data-theme]').forEach(x=>x.classList.toggle('active',x===b));}));
}
function openModal(reset=true) { if(reset) selectedType='checklist';modalOpen=true;render(); }
function closeModal() { modalOpen=false;render(); }
function createWidget() {
  const title=document.getElementById('widget-title').value.trim()||'My widget';
  const color=document.querySelector('[data-color].selected')?.dataset.color||'violet';
  const w={id:Date.now(),type:selectedType,title,color};
  if(selectedType==='checklist')w.items=[{text:'Add your first task',done:false}];
  if(selectedType==='note')w.body='Write down a thought...';
  if(selectedType==='quote')w.body='One small step at a time.';
  widgets.unshift(w);save();activeView='overview';activeFilter='all';modalOpen=false;render();toast('Your new widget is ready ✨');
}
function toast(message){const el=document.querySelector('#toast');if(el){el.textContent=message;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200);}}
function updateClock(){const el=document.querySelector('#clock');if(el)el.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});}
document.documentElement.dataset.theme=localStorage.getItem('ow-theme')||'dark';
render();
setInterval(updateClock,15000);
