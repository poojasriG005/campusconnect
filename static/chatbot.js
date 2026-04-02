// ── CampusConnect AI Chatbot ─────────────────────────────────────────────────
(function () {
  // ── Inject CSS ──────────────────────────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    #cc-chat-btn {
      position: fixed; bottom: 28px; right: 28px; z-index: 9999;
      width: 58px; height: 58px; border-radius: 50%;
      background: linear-gradient(135deg, #4F46E5, #7C3AED);
      color: #fff; border: none; cursor: pointer;
      box-shadow: 0 4px 20px rgba(79,70,229,0.45);
      display: flex; align-items: center; justify-content: center;
      font-size: 24px; transition: transform 0.2s, box-shadow 0.2s;
      animation: cc-pulse 2.5s infinite;
    }
    #cc-chat-btn:hover {
      transform: scale(1.1);
      box-shadow: 0 8px 28px rgba(79,70,229,0.55);
    }
    @keyframes cc-pulse {
      0%, 100% { box-shadow: 0 4px 20px rgba(79,70,229,0.45); }
      50%       { box-shadow: 0 4px 32px rgba(79,70,229,0.7); }
    }
    #cc-chat-window {
      position: fixed; bottom: 100px; right: 28px; z-index: 9998;
      width: 370px; height: 520px;
      background: #ffffff; border-radius: 22px;
      box-shadow: 0 16px 56px rgba(26,26,46,0.18);
      display: none; flex-direction: column; overflow: hidden;
      animation: cc-slide-up 0.22s ease;
      border: 1px solid #EDECEA;
    }
    @keyframes cc-slide-up {
      from { opacity:0; transform:translateY(16px); }
      to   { opacity:1; transform:translateY(0); }
    }
    #cc-chat-window.open { display: flex; }
    .cc-header {
      background: linear-gradient(135deg, #4F46E5, #7C3AED);
      padding: 16px 18px; display: flex; align-items: center; gap: 12px;
      flex-shrink: 0;
    }
    .cc-header-avatar {
      width: 38px; height: 38px; border-radius: 50%;
      background: rgba(255,255,255,0.2);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; flex-shrink: 0;
    }
    .cc-header-info { flex: 1; }
    .cc-header-name { font-size: 15px; font-weight: 800; color: #fff; font-family: 'Plus Jakarta Sans', sans-serif; }
    .cc-header-status { font-size: 12px; color: rgba(255,255,255,0.75); font-family: 'DM Sans', sans-serif; display: flex; align-items: center; gap: 5px; }
    .cc-status-dot { width: 7px; height: 7px; border-radius: 50%; background: #4ade80; display: inline-block; }
    .cc-header-close {
      background: rgba(255,255,255,0.15); border: none; color: #fff;
      width: 30px; height: 30px; border-radius: 50%; font-size: 18px;
      cursor: pointer; display: flex; align-items: center; justify-content: center;
      transition: background 0.15s;
    }
    .cc-header-close:hover { background: rgba(255,255,255,0.25); }
    .cc-messages {
      flex: 1; overflow-y: auto; padding: 16px;
      display: flex; flex-direction: column; gap: 10px;
      background: #F7F6F3;
    }
    .cc-messages::-webkit-scrollbar { width: 4px; }
    .cc-messages::-webkit-scrollbar-thumb { background: #E0DDD9; border-radius: 4px; }
    .cc-msg { display: flex; gap: 8px; align-items: flex-end; max-width: 88%; }
    .cc-msg.user { align-self: flex-end; flex-direction: row-reverse; }
    .cc-msg.bot  { align-self: flex-start; }
    .cc-msg-avatar {
      width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; font-weight: 800;
    }
    .cc-msg.bot  .cc-msg-avatar { background: linear-gradient(135deg,#4F46E5,#7C3AED); color:#fff; }
    .cc-msg.user .cc-msg-avatar { background: #EEF2FF; color: #4F46E5; }
    .cc-bubble {
      padding: 10px 14px; border-radius: 16px;
      font-size: 14px; font-family: 'DM Sans', sans-serif; line-height: 1.55;
    }
    .cc-msg.bot  .cc-bubble { background: #fff; color: #1A1A2E; border-radius: 16px 16px 16px 4px; border: 1px solid #EDECEA; }
    .cc-msg.user .cc-bubble { background: linear-gradient(135deg,#4F46E5,#7C3AED); color: #fff; border-radius: 16px 16px 4px 16px; }
    .cc-typing {
      display: flex; gap: 4px; align-items: center;
      padding: 12px 14px; background: #fff; border-radius: 16px 16px 16px 4px;
      border: 1px solid #EDECEA; width: fit-content;
    }
    .cc-typing span {
      width: 7px; height: 7px; border-radius: 50%; background: #9CA3AF;
      animation: cc-bounce 1.2s infinite;
    }
    .cc-typing span:nth-child(2) { animation-delay: 0.2s; }
    .cc-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes cc-bounce {
      0%,80%,100% { transform: translateY(0); }
      40%          { transform: translateY(-6px); }
    }
    .cc-suggestions {
      display: flex; flex-wrap: wrap; gap: 6px;
      padding: 0 16px 10px; background: #F7F6F3; flex-shrink: 0;
    }
    .cc-suggestion {
      padding: 6px 12px; border-radius: 20px;
      border: 1.5px solid #EDECEA; background: #fff;
      font-size: 12px; font-weight: 600; cursor: pointer;
      font-family: 'Plus Jakarta Sans', sans-serif; color: #4F46E5;
      transition: all 0.15s; white-space: nowrap;
    }
    .cc-suggestion:hover { background: #EEF2FF; border-color: #4F46E5; }
    .cc-input-bar {
      padding: 12px 14px; border-top: 1px solid #EDECEA;
      display: flex; gap: 8px; background: #fff; flex-shrink: 0;
    }
    .cc-input {
      flex: 1; padding: 10px 14px;
      border: 1.5px solid #EDECEA; border-radius: 11px;
      font-size: 14px; font-family: 'DM Sans', sans-serif;
      outline: none; color: #1A1A2E; background: #F7F6F3;
      transition: border-color 0.15s;
    }
    .cc-input:focus { border-color: #C7C2FF; background: #fff; }
    .cc-send {
      width: 40px; height: 40px; border-radius: 11px;
      background: linear-gradient(135deg,#4F46E5,#7C3AED);
      border: none; color: #fff; font-size: 16px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: opacity 0.15s; flex-shrink: 0;
    }
    .cc-send:hover { opacity: 0.88; }
    .cc-send:disabled { opacity: 0.45; cursor: not-allowed; }
    @media (max-width: 480px) {
      #cc-chat-window { width: calc(100vw - 24px); right: 12px; bottom: 88px; }
      #cc-chat-btn { bottom: 20px; right: 16px; }
    }
  `;
  document.head.appendChild(style);

  // ── Build HTML ───────────────────────────────────────────────────────────────
  const btn = document.createElement('button');
  btn.id = 'cc-chat-btn';
  btn.title = 'Ask CampusBot';
  btn.innerHTML = '🎓';

  const win = document.createElement('div');
  win.id = 'cc-chat-window';
  win.innerHTML = `
    <div class="cc-header">
      <div class="cc-header-avatar">🤖</div>
      <div class="cc-header-info">
        <div class="cc-header-name">CampusBot</div>
        <div class="cc-header-status"><span class="cc-status-dot"></span>Always here to help</div>
      </div>
      <button class="cc-header-close" id="cc-close-btn">×</button>
    </div>
    <div class="cc-messages" id="cc-messages"></div>
    <div class="cc-suggestions" id="cc-suggestions">
      <button class="cc-suggestion" onclick="ccAsk('How do I upload notes?')">📄 Upload notes</button>
      <button class="cc-suggestion" onclick="ccAsk('How to raise a complaint?')">🚨 Raise complaint</button>
      <button class="cc-suggestion" onclick="ccAsk('How to join a club?')">🎭 Join a club</button>
      <button class="cc-suggestion" onclick="ccAsk('How do I message someone?')">✉️ Send message</button>
    </div>
    <div class="cc-input-bar">
      <input class="cc-input" id="cc-input" placeholder="Ask about your college…" />
      <button class="cc-send" id="cc-send-btn">➤</button>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(win);

  // ── State ────────────────────────────────────────────────────────────────────
  let isOpen    = false;
  let isWaiting = false;
  let history   = [];   // { role, content }

  const SYSTEM_PROMPT = `You are CampusBot, a helpful AI assistant for CampusConnect — a college social platform.

You help students with:
- How to use CampusConnect features (feed, notes, clubs, peer help, messages, profile, complaints)
- General college life advice (placements, academics, hostel, fees, exams, attendance)
- Understanding college processes (certificates, library, bus pass, ID card, scholarships)
- Peer help and study tips

Tone: Friendly, concise, encouraging. Use emojis occasionally. Keep answers short and clear.
If asked something outside college/campus topics, gently redirect to college-related help.
Never make up specific college rules — say "check with your college office" for policy specifics.`;

  // ── Toggle ───────────────────────────────────────────────────────────────────
btn.addEventListener('click', () => {
    window.location.href = '/chat/';
  });

  document.getElementById('cc-close-btn').addEventListener('click', () => {
    isOpen = false;
    win.classList.remove('open');
    btn.innerHTML = '🎓';
  });

  // ── Send ─────────────────────────────────────────────────────────────────────
  document.getElementById('cc-send-btn').addEventListener('click', sendMessage);
  document.getElementById('cc-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  window.ccAsk = function(text) {
    document.getElementById('cc-input').value = text;
    sendMessage();
  };

  async function sendMessage() {
    const input = document.getElementById('cc-input');
    const text  = input.value.trim();
    if (!text || isWaiting) return;

    input.value = '';
    document.getElementById('cc-suggestions').style.display = 'none';
    addMsg('user', text);
    history.push({ role: 'user', content: text });

    isWaiting = true;
    document.getElementById('cc-send-btn').disabled = true;

    const typingId = addTyping();

    try {
      const response = await fetch('/chatbot/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history })
      });

      const data = await response.json();
      removeTyping(typingId);

      const reply = data.reply
        ? data.reply
        : "Sorry, I couldn't get a response. Please try again!";

      history.push({ role: 'assistant', content: reply });
      addMsg('bot', reply);

    } catch (err) {
      removeTyping(typingId);
      addMsg('bot', "⚠️ Couldn't connect right now. Please check your internet and try again.");
    }

    isWaiting = false;
    document.getElementById('cc-send-btn').disabled = false;
    input.focus();
  }

  // ── Helpers ──────────────────────────────────────────────────────────────────
  function addMsg(role, text) {
    const container = document.getElementById('cc-messages');
    const avatarChar = role === 'bot' ? '🤖' : (window.__CC_AVATAR__ || 'U');
    const div = document.createElement('div');
    div.className = `cc-msg ${role}`;
    div.innerHTML = `
      <div class="cc-msg-avatar">${avatarChar}</div>
      <div class="cc-bubble">${escapeHtml(text)}</div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  function addTyping() {
    const container = document.getElementById('cc-messages');
    const id = 'cc-typing-' + Date.now();
    const div = document.createElement('div');
    div.className = 'cc-msg bot';
    div.id = id;
    div.innerHTML = `<div class="cc-msg-avatar">🤖</div><div class="cc-typing"><span></span><span></span><span></span></div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
  }

  function removeTyping(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  }

})();