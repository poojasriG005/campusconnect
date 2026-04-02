const API = 'http://127.0.0.1:8000/api';
let currentUser = null;
let activeChatStudent = null;

// ── HELPERS ────────────────────────────────────────────────────────

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.display = 'block';
  setTimeout(() => t.style.display = 'none', 2800);
}

async function api(path, method = 'GET', body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(API + path, opts);
  return res.json();
}

function avatar(student, size = 32) {
  const color = student.color || '#4F46E5';
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${size*0.38}px;background:${color}18;color:${color};border:2px solid ${color}22">${student.avatar || student.name[0]}</div>`;
}

function deptChip(dept) {
  const map = { CSE:'cse', ECE:'ece', IT:'it', MECH:'mech', EEE:'eee' };
  return `<span class="chip chip-${map[dept]||'default'}">${dept}</span>`;
}

function openModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('open');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

// ── AUTH ───────────────────────────────────────────────────────────

function showTab(tab) {
  document.querySelectorAll('.auth-tab').forEach((t, i) => t.classList.toggle('active', (i === 0) === (tab === 'login')));
  document.getElementById('login-form').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('register-form').style.display = tab === 'register' ? 'block' : 'none';
}

async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const data = await api('/login/', 'POST', { email, password });
  if (data.error) { document.getElementById('auth-error').textContent = data.error; return; }
  setUser(data.student);
}

async function register() {
  const body = {
    name: document.getElementById('reg-name').value,
    email: document.getElementById('reg-email').value,
    password: document.getElementById('reg-password').value,
    dept: document.getElementById('reg-dept').value,
    year: document.getElementById('reg-year').value,
    role: document.getElementById('reg-role').value,
    bio: document.getElementById('reg-bio').value,
  };
  if (!body.name || !body.email || !body.password || !body.dept || !body.year) {
    document.getElementById('auth-error').textContent = 'Please fill all required fields.'; return;
  }
  const data = await api('/register/', 'POST', body);
  if (data.error) { document.getElementById('auth-error').textContent = data.error; return; }
  setUser(data.student);
}

function setUser(student) {
  currentUser = student;
  document.getElementById('auth-screen').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  document.getElementById('nav-name').textContent = student.name;
  document.getElementById('nav-avatar').textContent = student.avatar;
  document.getElementById('nav-avatar').style.background = student.color + '18';
  document.getElementById('nav-avatar').style.color = student.color;
  loadTab('feed');
}

function logout() {
  currentUser = null;
  document.getElementById('auth-screen').style.display = 'flex';
  document.getElementById('app').style.display = 'none';
}

// ── NAVIGATION ─────────────────────────────────────────────────────

function switchTab(name, btn) {
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  loadTab(name);
}

function loadTab(name) {
  if (name === 'feed') loadFeed();
  else if (name === 'notes') loadNotes();
  else if (name === 'help') loadHelp();
  else if (name === 'clubs') loadClubs();
  else if (name === 'students') loadStudents();
  else if (name === 'messages') loadMessages();
}

// ── FEED ───────────────────────────────────────────────────────────

async function loadFeed() {
  const [notesData, questionsData, studentsData] = await Promise.all([
    api(`/notes/?current_id=${currentUser.id}`),
    api('/questions/'),
    api(`/students/?current_id=${currentUser.id}`),
  ]);

  const notes = notesData.notes.slice(0, 2);
  const qs = questionsData.questions.slice(0, 2);
  const toFollow = studentsData.students.filter(s => !s.is_following && s.id !== currentUser.id).slice(0, 3);

  let html = `
    <div class="feed-grid">
      <div>
        <div style="font-size:20px;font-weight:800;letter-spacing:-0.03em;margin-bottom:16px">
          Good day ☀️ <em style="font-family:serif;color:var(--indigo);font-weight:400">${currentUser.dept} · ${currentUser.year}</em>
        </div>
        ${notes.map(n => `
          <div class="card card-click mb-12" onclick="openNoteModal(${n.id})">
            <div class="flex-center gap-8 mb-8">${deptChip(n.dept)}<span class="text-sm" style="margin-left:auto">📄 Notes</span></div>
            <div class="fw-700" style="font-size:15px;margin-bottom:8px">${n.subject}</div>
            <div class="flex-center gap-8" style="justify-content:space-between">
              <div class="flex-center gap-8">${avatar(n.by,26)}<span class="text-sm">${n.by.name}</span></div>
              <div class="flex-center gap-10"><span class="text-sm">❤️ ${n.likes}</span><span class="text-sm">💬 ${n.comments.length}</span></div>
            </div>
          </div>
        `).join('')}
        ${qs.map(q => `
          <div class="card card-click mb-12" onclick="openQuestionModal(${q.id})">
            <div class="flex-center gap-8 mb-8"><span class="chip chip-green">${q.subject}</span><span class="text-sm" style="margin-left:auto">💬 Peer Help</span></div>
            <div class="fw-700" style="font-size:14px;margin-bottom:8px;line-height:1.5;font-family:'DM Sans',sans-serif">${q.q}</div>
            <div class="flex-center gap-8" style="justify-content:space-between">
              <div class="flex-center gap-8">${avatar(q.user,26)}<span class="text-sm">${q.user.name}</span></div>
              <span style="font-size:12px;color:var(--green);font-weight:600">↩ ${q.answers.length} answers</span>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="feed-sidebar">
        <div class="card">
          <div class="fw-700" style="font-size:14px;margin-bottom:14px">👥 People to Follow</div>
          ${toFollow.map(s => `
            <div class="flex-center gap-10 mb-12">
              ${avatar(s, 34)}
              <div style="flex:1"><div style="font-size:13px;font-weight:700">${s.name}</div><div class="text-sm">${s.dept} · ${s.year}</div></div>
              <button class="btn btn-ghost btn-sm" onclick="toggleFollow(${s.id}, this)">Follow</button>
            </div>
          `).join('')}
          ${toFollow.length === 0 ? '<div class="text-muted" style="font-size:12px">You\'re following everyone!</div>' : ''}
        </div>
      </div>
    </div>`;
  document.getElementById('page-feed').innerHTML = html;
}

// ── NOTES ──────────────────────────────────────────────────────────

async function loadNotes() {
  const data = await api(`/notes/?current_id=${currentUser.id}`);
  let html = `
    <div class="page-header">
      <div><div class="page-label" style="color:var(--indigo)">📄 Notes Vault</div><div class="page-title">Senior Notes Library</div></div>
      <button class="btn btn-indigo" onclick="openUploadNoteModal()">+ Upload Notes</button>
    </div>
    <div class="notes-grid">
      ${data.notes.map(n => `
        <div class="card card-click" onclick="openNoteModal(${n.id})">
          <div class="flex-center gap-8 mb-12">${deptChip(n.dept)}<span class="text-sm" style="margin-left:auto">${n.pages} pages</span></div>
          <div class="fw-700" style="font-size:15px;margin-bottom:4px">${n.subject}</div>
          <div class="text-sm mb-12">${n.code}</div>
          <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;align-items:center;justify-content:space-between">
            <div class="flex-center gap-8">${avatar(n.by,26)}<span class="text-sm">${n.by.name}</span></div>
            <div class="flex-center gap-10"><span class="text-sm">❤️ ${n.likes}</span><span class="text-sm">💬 ${n.comments.length}</span></div>
          </div>
        </div>
      `).join('')}
    </div>`;
  document.getElementById('page-notes').innerHTML = html;
}

// ── PEER HELP ──────────────────────────────────────────────────────

async function loadHelp() {
  const data = await api('/questions/');
  let html = `
    <div class="page-header">
      <div><div class="page-label" style="color:var(--green)">💬 Peer Help Desk</div><div class="page-title">Ask · Answer · Learn</div></div>
      <button class="btn btn-dark" onclick="openAskModal()">+ Ask a Question</button>
    </div>
    <div class="question-list">
      ${data.questions.map(q => `
        <div class="card card-click" onclick="openQuestionModal(${q.id})">
          <div class="question-card-inner">
            <div class="q-votes"><div class="q-vote-num">${q.votes}</div><div class="q-vote-label">votes</div></div>
            <div style="flex:1">
              <div class="fw-700" style="font-size:15px;margin-bottom:8px;line-height:1.4">${q.q}</div>
              <div class="flex-center gap-10" style="flex-wrap:wrap">
                <span class="chip chip-green">${q.subject}</span>
                <div class="flex-center gap-8">${avatar(q.user,20)}<span class="text-sm">${q.user.name} · ${q.time}</span></div>
                <span style="font-size:11px;color:${q.answers.length?'var(--green)':'var(--muted)'};font-weight:600;margin-left:auto">${q.answers.length ? `✓ ${q.answers.length} answers` : 'No answers yet'}</span>
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>`;
  document.getElementById('page-help').innerHTML = html;
}

// ── CLUBS ──────────────────────────────────────────────────────────

async function loadClubs() {
  const data = await api(`/clubs/?current_id=${currentUser.id}`);
  let html = `
    <div class="page-header">
      <div><div class="page-label" style="color:var(--amber)">🎭 Fun & Talent Hub</div><div class="page-title">Clubs & Communities</div></div>
      <button class="btn btn-dark" onclick="openCreateClubModal()">+ Create Club</button>
    </div>
    <div class="clubs-grid">
      ${data.clubs.map(c => `
        <div class="card" style="cursor:pointer" onclick="openClubModal(${c.id})">
          <div class="flex-center gap-12 mb-12">
            <div style="width:50px;height:50px;border-radius:14px;background:var(--amber-bg);display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0">${c.emoji}</div>
            <div style="flex:1">
              <div class="fw-700" style="font-size:15px">${c.name}</div>
              <div class="text-sm">${c.type} · ${c.members.length} members</div>
            </div>
            <button class="btn btn-sm ${c.is_member ? 'btn-success' : c.open ? 'btn-dark' : 'btn-ghost'}"
              onclick="event.stopPropagation();toggleClub(${c.id},this)">
              ${c.is_member ? '✓ Joined' : c.open ? 'Join' : 'Full'}
            </button>
          </div>
          <div class="club-members-row">
            ${c.members.slice(0,5).map((m,i) => `<div style="margin-left:${i>0?'-6px':'0'}">${avatar(m,28)}</div>`).join('')}
            <span class="text-sm" style="margin-left:8px">${c.members.length} members</span>
          </div>
          ${c.posts[0] ? `<div class="club-post-preview"><strong style="color:var(--text)">${c.posts[0].user.name}:</strong> ${c.posts[0].text}</div>` : ''}
        </div>
      `).join('')}
    </div>`;
  document.getElementById('page-clubs').innerHTML = html;
}

// ── STUDENTS ───────────────────────────────────────────────────────

async function loadStudents() {
  const data = await api(`/students/?current_id=${currentUser.id}`);
  const students = data.students.filter(s => s.id !== currentUser.id);
  let html = `
    <div class="page-header">
      <div><div class="page-label" style="color:#8B5CF6">👥 Directory</div><div class="page-title">Find Students & Seniors</div></div>
    </div>
    <div class="students-grid">
      ${students.map(s => `
        <div class="card">
          <div class="flex-center gap-12 mb-12">
            ${avatar(s, 44)}
            <div style="flex:1">
              <div class="fw-700" style="font-size:15px">${s.name}</div>
              <div class="text-sm">${s.year}</div>
              ${deptChip(s.dept)}
            </div>
          </div>
          <p style="font-size:12px;color:#6B7280;font-family:'DM Sans',sans-serif;line-height:1.55;margin-bottom:4px">${s.bio || 'No bio yet.'}</p>
          <div class="student-card-actions">
            <button class="btn btn-sm ${s.is_following ? 'btn-success' : 'btn-dark'}" onclick="toggleFollow(${s.id},this)">${s.is_following ? '✓ Following' : 'Follow'}</button>
            <button class="btn btn-sm btn-ghost" onclick="openProfileModal(${s.id})">View Profile</button>
            <button class="btn btn-sm btn-ghost" onclick="goToChat(${s.id})">💬</button>
          </div>
        </div>
      `).join('')}
    </div>`;
  document.getElementById('page-students').innerHTML = html;
}

// ── MESSAGES ───────────────────────────────────────────────────────

async function loadMessages() {
  const data = await api(`/students/?current_id=${currentUser.id}`);
  const students = data.students.filter(s => s.id !== currentUser.id);

  let sidebarHtml = students.map(s => `
    <div class="msg-item ${activeChatStudent?.id === s.id ? 'active' : ''}" id="msg-item-${s.id}" onclick="openChat(${s.id})">
      ${avatar(s, 36)}
      <div style="flex:1;min-width:0">
        <div class="msg-item-name">${s.name}</div>
        <div class="msg-item-preview">${s.dept} · ${s.year}</div>
      </div>
    </div>
  `).join('');

  let chatHtml = activeChatStudent
    ? await buildChatArea(activeChatStudent)
    : `<div class="chat-empty"><div style="font-size:36px">💬</div><div class="fw-700" style="font-size:14px">Select a conversation</div><div class="text-muted" style="font-size:12px">Choose a student from the left</div></div>`;

  document.getElementById('page-messages').innerHTML = `
    <div class="messages-layout">
      <div class="msg-sidebar">
        <div class="msg-sidebar-header">💬 Messages</div>
        <div class="msg-list">${sidebarHtml}</div>
      </div>
      <div class="chat-area" id="chat-area">${chatHtml}</div>
    </div>`;
}

async function buildChatArea(student) {
  const data = await api(`/messages/${student.id}/?current_id=${currentUser.id}`);
  const msgs = data.messages || [];
  return `
    <div class="chat-header">
      ${avatar(student, 36)}
      <div style="flex:1"><div class="chat-header-name">${student.name}</div><div class="chat-header-sub">${student.dept} · ${student.year}</div></div>
      <button class="btn btn-sm btn-ghost" onclick="openProfileModal(${student.id})">Profile</button>
    </div>
    <div class="chat-messages" id="chat-messages">
      ${msgs.length === 0 ? `<div class="empty-state"><div class="empty-icon">👋</div>No messages yet. Say hi to ${student.name}!</div>` : ''}
      ${msgs.map(m => `
        <div>
          <div class="${m.from_id === currentUser.id ? 'bubble-me' : 'bubble-them'}">${m.text}
            <div class="bubble-time" style="text-align:${m.from_id === currentUser.id ? 'right' : 'left'}">${m.time}</div>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="chat-input-row">
      <input class="input" id="chat-input" placeholder="Message ${student.name}…" onkeydown="if(event.key==='Enter')sendMessage(${student.id})"/>
      <button class="btn btn-indigo" onclick="sendMessage(${student.id})">Send →</button>
    </div>`;
}

async function openChat(studentId) {
  const data = await api(`/students/${studentId}/?current_id=${currentUser.id}`);
  activeChatStudent = data;
  document.querySelectorAll('.msg-item').forEach(el => el.classList.remove('active'));
  document.getElementById('msg-item-' + studentId)?.classList.add('active');
  document.getElementById('chat-area').innerHTML = await buildChatArea(data);
  scrollChat();
}

async function sendMessage(receiverId) {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  const data = await api('/messages/send/', 'POST', { sender_id: currentUser.id, receiver_id: receiverId, text });
  const msgs = document.getElementById('chat-messages');
  msgs.innerHTML += `<div><div class="bubble-me">${data.message.text}<div class="bubble-time" style="text-align:right">Just now</div></div></div>`;
  scrollChat();
}

function scrollChat() {
  const msgs = document.getElementById('chat-messages');
  if (msgs) msgs.scrollTop = msgs.scrollHeight;
}

function goToChat(studentId) {
  activeChatStudent = null;
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === 'messages'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-messages').classList.add('active');
  loadMessages().then(() => openChat(studentId));
}

// ── NOTE MODAL ─────────────────────────────────────────────────────

async function openNoteModal(noteId) {
  const data = await api(`/notes/?current_id=${currentUser.id}`);
  const note = data.notes.find(n => n.id === noteId);
  if (!note) return;
  openModal(`
    <div class="flex-center gap-8 mb-12">${deptChip(note.dept)}</div>
    <div class="modal-title">${note.subject}</div>
    <div class="modal-sub">${note.code} · ${note.pages} pages</div>
    <div class="flex-center gap-10 mb-12">
      ${avatar(note.by, 36)}
      <div style="flex:1">
        <div style="font-size:13px;font-weight:700;color:var(--indigo);cursor:pointer" onclick="closeModal();openProfileModal(${note.by.id})">${note.by.name}</div>
        <div class="text-sm">${note.by.year} · ${note.by.dept}</div>
      </div>
      <button class="btn btn-ghost btn-sm" onclick="closeModal();goToChat(${note.by.id})">💬 Message</button>
    </div>
    <div class="modal-divider"></div>
    <div class="fw-700 mb-8">💬 Comments (${note.comments.length})</div>
    ${note.comments.map(c => `
      <div class="comment-item">
        ${avatar(c.user, 30)}
        <div class="comment-bubble">
          <div class="comment-name">${c.user.name} <span style="font-weight:400;color:var(--muted);font-size:11px">· ${c.time}</span></div>
          <div class="comment-text">${c.text}</div>
        </div>
      </div>`).join('')}
    <div class="flex-center gap-10 mt-8">
      ${avatar(currentUser, 30)}
      <input class="input" id="note-comment-input" placeholder="Write a comment…" style="margin-bottom:0;flex:1" onkeydown="if(event.key==='Enter')submitComment(${note.id})"/>
    </div>
  `);
}

async function submitComment(noteId) {
  const input = document.getElementById('note-comment-input');
  const text = input.value.trim();
  if (!text) return;
  await api(`/notes/${noteId}/comment/`, 'POST', { student_id: currentUser.id, text });
  toast('Comment posted! 💬');
  closeModal();
  openNoteModal(noteId);
}

// ── QUESTION MODAL ─────────────────────────────────────────────────

async function openQuestionModal(qId) {
  const data = await api('/questions/');
  const q = data.questions.find(q => q.id === qId);
  if (!q) return;
  openModal(`
    <span class="chip chip-green">${q.subject}</span>
    <div class="modal-title mt-8">${q.q}</div>
    <div class="flex-center gap-8 mt-8 mb-12">
      ${avatar(q.user, 22)}
      <span class="text-sm">Asked by ${q.user.name} · ${q.time}</span>
      <button class="btn btn-ghost btn-sm" style="margin-left:auto" onclick="closeModal();goToChat(${q.user.id})">💬 Message</button>
    </div>
    <div class="modal-divider"></div>
    <div class="fw-700 mb-12">✅ ${q.answers.length} Answers</div>
    ${q.answers.map(a => `
      <div class="answer-card ${a.accepted ? 'accepted' : ''}">
        ${a.accepted ? '<div class="answer-accepted-tag">✓ Accepted Answer</div>' : ''}
        <div class="flex-center gap-10 mb-8">${avatar(a.user,28)}<div><div style="font-size:12px;font-weight:700">${a.user.name}</div><div class="text-sm">${a.time}</div></div></div>
        <div class="answer-text">${a.text}</div>
        <button class="btn btn-ghost btn-sm" onclick="upvoteAnswer(${a.id}, ${q.id}, this)">▲ Upvote · ${a.votes}</button>
      </div>`).join('')}
    ${q.answers.length === 0 ? '<div class="empty-state"><div class="empty-icon">🙋</div>No answers yet. Be the first!</div>' : ''}
    <div class="modal-divider"></div>
    <div class="fw-700 mb-8">Write your answer</div>
    <textarea class="input" id="answer-input" rows="3" placeholder="Share your knowledge…"></textarea>
    <button class="btn btn-indigo mt-8" onclick="submitAnswer(${q.id})">Post Answer →</button>
  `);
}

async function submitAnswer(qId) {
  const text = document.getElementById('answer-input').value.trim();
  if (!text) return;
  await api(`/questions/${qId}/answer/`, 'POST', { student_id: currentUser.id, text });
  toast('Answer posted! 🙌');
  closeModal();
  openQuestionModal(qId);
}

async function upvoteAnswer(answerId, qId, btn) {
  const data = await api(`/answers/${answerId}/upvote/`, 'POST', {});
  btn.textContent = `▲ Upvote · ${data.votes}`;
  toast('Upvoted! 👍');
}

// ── ASK QUESTION MODAL ─────────────────────────────────────────────

function openAskModal() {
  openModal(`
    <div class="modal-title">Ask a Question</div>
    <div class="modal-sub">Get help from students who've been there</div>
    <textarea class="input" id="q-text" rows="3" placeholder="What do you need help with?"></textarea>
    <select class="input" id="q-subject">
      <option value="">Select Subject</option>
      <option>DSA</option><option>DBMS</option><option>OS</option><option>Networks</option>
      <option>ECE</option><option>EEE</option><option>MECH</option><option>Math</option><option>Other</option>
    </select>
    <button class="btn btn-dark" style="width:100%;margin-top:4px" onclick="submitQuestion()">Post Question →</button>
  `);
}

async function submitQuestion() {
  const text = document.getElementById('q-text').value.trim();
  const subject = document.getElementById('q-subject').value;
  if (!text || !subject) { toast('Please fill all fields'); return; }
  await api('/questions/create/', 'POST', { student_id: currentUser.id, text, subject });
  toast('Question posted! 🙌');
  closeModal();
  loadHelp();
}

// ── UPLOAD NOTE MODAL ──────────────────────────────────────────────

function openUploadNoteModal() {
  openModal(`
    <div class="modal-title">Upload Notes</div>
    <div class="modal-sub">Share your knowledge with juniors</div>
    <input class="input" id="note-subject" placeholder="Subject name (e.g. Data Structures)" />
    <input class="input" id="note-code" placeholder="Subject code (e.g. CS301)" />
    <select class="input" id="note-dept">
      <option value="">Department</option>
      <option>CSE</option><option>ECE</option><option>IT</option><option>MECH</option><option>EEE</option>
    </select>
    <input class="input" id="note-pages" type="number" placeholder="Number of pages" />
    <button class="btn btn-indigo" style="width:100%;margin-top:4px" onclick="submitNote()">Upload Notes →</button>
  `);
}

async function submitNote() {
  const subject = document.getElementById('note-subject').value.trim();
  const code = document.getElementById('note-code').value.trim();
  const dept = document.getElementById('note-dept').value;
  const pages = document.getElementById('note-pages').value;
  if (!subject || !code || !dept) { toast('Please fill all fields'); return; }
  await api('/notes/create/', 'POST', { student_id: currentUser.id, subject, code, dept, pages: parseInt(pages) || 0 });
  toast('Notes uploaded! 📄');
  closeModal();
  loadNotes();
}

// ── CLUB MODAL ─────────────────────────────────────────────────────

async function openClubModal(clubId) {
  const data = await api(`/clubs/?current_id=${currentUser.id}`);
  const club = data.clubs.find(c => c.id === clubId);
  if (!club) return;
  openModal(`
    <div class="flex-center gap-12 mb-12">
      <div style="width:48px;height:48px;border-radius:14px;background:var(--amber-bg);display:flex;align-items:center;justify-content:center;font-size:24px">${club.emoji}</div>
      <div style="flex:1"><div class="modal-title" style="margin-bottom:2px">${club.name}</div><div class="text-sm">${club.type} · ${club.members.length} members</div></div>
      <button class="btn btn-sm ${club.is_member ? 'btn-success' : club.open ? 'btn-dark' : 'btn-ghost'}"
        onclick="toggleClub(${club.id},this);this.closest('#modal-content').querySelector('.club-reload')?.click()">
        ${club.is_member ? '✓ Joined' : club.open ? 'Join Club' : 'Full'}
      </button>
    </div>
    <div class="club-members-row mb-12">
      ${club.members.slice(0,6).map((m,i) => `<div style="margin-left:${i>0?'-6px':'0'}">${avatar(m,28)}</div>`).join('')}
      <span class="text-sm" style="margin-left:8px">${club.members.length} members</span>
    </div>
    ${club.is_member ? `
      <textarea class="input" id="club-post-text" rows="2" placeholder="Share something with the club…"></textarea>
      <button class="btn btn-dark btn-sm mb-12" onclick="submitClubPost(${club.id})">Post 📣</button>
    ` : ''}
    <div class="modal-divider"></div>
    <div class="fw-700 mb-12">📢 Club Posts</div>
    ${club.posts.map(p => `
      <div style="background:var(--light);border-radius:12px;padding:14px 16px;margin-bottom:12px">
        <div class="flex-center gap-10 mb-8">
          ${avatar(p.user,30)}
          <div style="flex:1"><span style="font-size:13px;font-weight:700">${p.user.name}</span> <span class="text-sm">· ${p.time}</span></div>
          <button class="btn btn-ghost btn-sm" onclick="closeModal();goToChat(${p.user.id})">💬</button>
        </div>
        <p style="font-size:13px;color:#374151;font-family:'DM Sans',sans-serif;line-height:1.6">${p.text}</p>
        <div class="text-sm mt-8">❤️ ${p.likes} likes</div>
      </div>`).join('')}
    ${club.posts.length === 0 ? '<div class="empty-state"><div>No posts yet. Be the first!</div></div>' : ''}
  `);
}

async function submitClubPost(clubId) {
  const text = document.getElementById('club-post-text').value.trim();
  if (!text) return;
  await api(`/clubs/${clubId}/post/`, 'POST', { student_id: currentUser.id, text });
  toast('Posted to club! 📣');
  closeModal();
  openClubModal(clubId);
}

function openCreateClubModal() {
  openModal(`
    <div class="modal-title">Create a Club</div>
    <div class="modal-sub">Bring students together around a shared interest</div>
    <input class="input" id="club-name" placeholder="Club name (e.g. Rhythm Crew)" />
    <input class="input" id="club-type" placeholder="Club type (e.g. Dance, Music, Tech)" />
    <input class="input" id="club-emoji" placeholder="Emoji (e.g. 💃)" />
    <button class="btn btn-dark" style="width:100%;margin-top:4px" onclick="submitCreateClub()">Create Club →</button>
  `);
}

async function submitCreateClub() {
  const name = document.getElementById('club-name').value.trim();
  const type = document.getElementById('club-type').value.trim();
  const emoji = document.getElementById('club-emoji').value.trim() || '⭐';
  if (!name || !type) { toast('Please fill all fields'); return; }
  await api('/clubs/create/', 'POST', { student_id: currentUser.id, name, type, emoji });
  toast('Club created! 🎉');
  closeModal();
  loadClubs();
}

// ── PROFILE MODAL ──────────────────────────────────────────────────

async function openProfileModal(studentId) {
  const s = await api(`/students/${studentId}/?current_id=${currentUser.id}`);
  const ds = {CSE:'cse',ECE:'ece',IT:'it',MECH:'mech',EEE:'eee'};
  openModal(`
    <div class="profile-center">
      ${avatar(s, 72)}
      <div style="font-size:22px;font-weight:800;letter-spacing:-0.02em;margin-top:10px">${s.name}</div>
      <div class="text-sm mt-8">${s.year}</div>
      <div class="mt-8"><span class="chip chip-${ds[s.dept]||'default'}">${s.dept}</span></div>
    </div>
    <p style="font-size:13px;color:#6B7280;font-family:'DM Sans',sans-serif;text-align:center;line-height:1.6;margin-bottom:16px">${s.bio || 'No bio yet.'}</p>
    <div class="profile-stats">
      <div class="profile-stat"><div class="profile-stat-num">${s.followers}</div><div class="profile-stat-label">Followers</div></div>
      <div class="profile-stat"><div class="profile-stat-num">${s.following}</div><div class="profile-stat-label">Following</div></div>
    </div>
    <div class="modal-divider"></div>
    <div style="display:flex;gap:10px">
      <button class="btn ${s.is_following ? 'btn-success' : 'btn-dark'} btn-sm" style="flex:1" onclick="toggleFollow(${s.id},this)">
        ${s.is_following ? '✓ Following' : 'Follow'}
      </button>
      <button class="btn btn-ghost btn-sm" style="flex:1" onclick="closeModal();goToChat(${s.id})">💬 Message</button>
    </div>
  `);
}

// ── ACTIONS ────────────────────────────────────────────────────────

async function toggleFollow(studentId, btn) {
  const data = await api(`/students/${studentId}/follow/`, 'POST', { follower_id: currentUser.id });
  if (data.following) {
    btn.textContent = '✓ Following';
    btn.className = btn.className.replace('btn-dark', 'btn-success');
    toast('Now following! 🎉');
  } else {
    btn.textContent = 'Follow';
    btn.className = btn.className.replace('btn-success', 'btn-dark');
    toast('Unfollowed');
  }
}

async function toggleClub(clubId, btn) {
  const data = await api(`/clubs/${clubId}/join/`, 'POST', { student_id: currentUser.id });
  if (data.member) {
    btn.textContent = '✓ Joined';
    btn.className = 'btn btn-sm btn-success';
    toast('Joined the club! 🎉');
  } else {
    btn.textContent = 'Join';
    btn.className = 'btn btn-sm btn-dark';
    toast('Left the club');
  }
  loadClubs();
}