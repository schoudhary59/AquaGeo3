/* ============================================================
   AQUAGEO — AI Chatbot + WhatsApp Widget
   v3.0 — Production ready, zero dependencies
   ============================================================ */
(function () {
  'use strict';

  /* ────────────────────────────────────────────────────────
     CONFIG  — UPDATE BEFORE GOING LIVE
  ──────────────────────────────────────────────────────── */
  var CFG = {
    wa_number  : '919876543210',   // WhatsApp: country code + number, NO + or spaces
    wa_message : 'Hi! I\u2019d like to discuss a groundwater project with Aquageo.',
    badge_delay: 4000              // ms before unread badge appears (first visit)
  };

  /* ────────────────────────────────────────────────────────
     STATE
  ──────────────────────────────────────────────────────── */
  var history  = [];   // [{role:'user'|'assistant', content:'...'}]
  var busy     = false;
  var greeted  = false;
  var isOpen   = false;

  /* ────────────────────────────────────────────────────────
     INJECT CSS  (self-contained, no external file needed)
  ──────────────────────────────────────────────────────── */
  function injectCSS() {
    var s = document.createElement('style');
    s.id  = 'aq-widget-styles';
    s.textContent = [
      /* ── FLOATING CLUSTER ── */
      '.aq-wrap{position:fixed;bottom:28px;right:28px;z-index:9999;display:flex;flex-direction:column;align-items:center;gap:12px}',

      /* ── WHATSAPP ── */
      '.aq-wa{width:52px;height:52px;background:#25D366;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(37,211,102,.45);cursor:pointer;transition:all .25s;text-decoration:none;position:relative;flex-shrink:0}',
      '.aq-wa:hover{background:#1ead54;transform:translateY(-3px) scale(1.07);box-shadow:0 8px 28px rgba(37,211,102,.5)}',
      '.aq-wa svg{width:30px;height:30px}',
      '.aq-wa-tip{position:absolute;right:60px;top:50%;transform:translateY(-50%);background:#111;color:#fff;font-size:12px;font-weight:500;padding:5px 11px;border-radius:7px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s;font-family:"DM Sans",sans-serif}',
      '.aq-wa-tip::after{content:"";position:absolute;right:-5px;top:50%;transform:translateY(-50%);border:5px solid transparent;border-right:none;border-left-color:#111}',
      '.aq-wa:hover .aq-wa-tip{opacity:1}',

      /* ── CHAT TOGGLE ── */
      '.aq-toggle{width:52px;height:52px;background:linear-gradient(135deg,#0D5C6E,#2EC4B6);border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 20px rgba(13,92,110,.4);transition:all .25s;position:relative;flex-shrink:0}',
      '.aq-toggle:hover{transform:translateY(-3px) scale(1.07);box-shadow:0 8px 28px rgba(46,196,182,.45)}',
      '.aq-toggle .ico{position:absolute;transition:all .25s}',
      '.aq-toggle .ico-open{opacity:1;transform:scale(1) rotate(0)}',
      '.aq-toggle .ico-close{opacity:0;transform:scale(.5) rotate(-90deg)}',
      '.aq-toggle.is-open .ico-open{opacity:0;transform:scale(.5) rotate(90deg)}',
      '.aq-toggle.is-open .ico-close{opacity:1;transform:scale(1) rotate(0)}',
      '.aq-badge{position:absolute;top:-4px;right:-4px;width:20px;height:20px;background:#e74c3c;border-radius:50%;font-size:11px;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:center;font-family:"DM Sans",sans-serif;animation:aq-pulse 2s infinite;border:2px solid #fff;transition:all .2s}',
      '.aq-badge.hidden{display:none}',
      '@keyframes aq-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}',
      '.aq-toggle-tip{position:absolute;right:60px;top:50%;transform:translateY(-50%);background:#111;color:#fff;font-size:12px;font-weight:500;padding:5px 11px;border-radius:7px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s;font-family:"DM Sans",sans-serif}',
      '.aq-toggle-tip::after{content:"";position:absolute;right:-5px;top:50%;transform:translateY(-50%);border:5px solid transparent;border-right:none;border-left-color:#111}',
      '.aq-toggle:hover .aq-toggle-tip{opacity:1}',

      /* ── CHAT WINDOW ── */
      '.aq-window{position:fixed;bottom:96px;right:28px;width:380px;max-height:600px;background:#fff;border-radius:20px;box-shadow:0 20px 60px rgba(0,0,0,.18),0 4px 20px rgba(0,0,0,.08);display:flex;flex-direction:column;z-index:9998;overflow:hidden;transform:translateY(24px) scale(.96);opacity:0;pointer-events:none;transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .25s ease;transform-origin:bottom right}',
      '.aq-window.is-open{transform:translateY(0) scale(1);opacity:1;pointer-events:all}',

      /* ── HEADER ── */
      '.aq-head{background:linear-gradient(135deg,#073847,#0D5C6E);padding:15px 18px;display:flex;align-items:center;gap:12px;flex-shrink:0}',
      '.aq-head-av{width:42px;height:42px;background:rgba(46,196,182,.2);border:2px solid rgba(46,196,182,.45);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:700;color:#2EC4B6;font-family:"Playfair Display",serif;flex-shrink:0;position:relative}',
      '.aq-online{position:absolute;bottom:1px;right:1px;width:10px;height:10px;background:#2EC4B6;border-radius:50%;border:2px solid #073847;animation:aq-blink 2.5s infinite}',
      '@keyframes aq-blink{0%,100%{opacity:1}50%{opacity:.4}}',
      '.aq-head-info{flex:1;min-width:0}',
      '.aq-head-name{font-size:14px;font-weight:600;color:#fff;font-family:"DM Sans",sans-serif;letter-spacing:-.1px}',
      '.aq-head-sub{font-size:11px;color:rgba(255,255,255,.55);font-family:"DM Sans",sans-serif;margin-top:1px}',
      '.aq-head-close{width:28px;height:28px;background:rgba(255,255,255,.12);border:none;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.7);transition:all .2s;flex-shrink:0}',
      '.aq-head-close:hover{background:rgba(255,255,255,.22);color:#fff}',

      /* ── MESSAGES ── */
      '.aq-msgs{flex:1;overflow-y:auto;padding:18px 14px;display:flex;flex-direction:column;gap:10px;background:#f8f6f2;scroll-behavior:smooth}',
      '.aq-msgs::-webkit-scrollbar{width:3px}',
      '.aq-msgs::-webkit-scrollbar-thumb{background:#ccc;border-radius:2px}',
      '.aq-msg{display:flex;gap:8px;align-items:flex-end;max-width:88%;animation:aq-msg-in .28s ease both}',
      '@keyframes aq-msg-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}',
      '.aq-msg.bot{align-self:flex-start}',
      '.aq-msg.user{align-self:flex-end;flex-direction:row-reverse}',
      '.aq-msg-av{width:28px;height:28px;background:linear-gradient(135deg,#0D5C6E,#2EC4B6);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;flex-shrink:0;margin-bottom:2px}',
      '.aq-bwrap{display:flex;flex-direction:column}',
      '.aq-bubble{padding:10px 14px;border-radius:16px;font-size:13.5px;line-height:1.55;font-family:"DM Sans",sans-serif;word-break:break-word}',
      '.bot .aq-bubble{background:#fff;color:#1a2535;border-bottom-left-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.07)}',
      '.user .aq-bubble{background:linear-gradient(135deg,#0D5C6E,#094A59);color:#fff;border-bottom-right-radius:4px}',
      '.aq-time{font-size:10px;color:#bbb;margin-top:3px;font-family:"DM Sans",sans-serif}',
      '.bot .aq-time{text-align:left}',
      '.user .aq-time{text-align:right}',

      /* ── TYPING ── */
      '.aq-typing{display:flex;gap:8px;align-items:flex-end;align-self:flex-start}',
      '.aq-tbubble{background:#fff;border-radius:16px;border-bottom-left-radius:4px;padding:12px 14px;display:flex;gap:4px;align-items:center;box-shadow:0 1px 4px rgba(0,0,0,.07)}',
      '.aq-tdot{width:6px;height:6px;background:#ccc;border-radius:50%;animation:aq-tdot 1.2s ease-in-out infinite}',
      '.aq-tdot:nth-child(2){animation-delay:.2s}',
      '.aq-tdot:nth-child(3){animation-delay:.4s}',
      '@keyframes aq-tdot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}',

      /* ── CHIPS ── */
      '.aq-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%;padding-left:36px}',
      '.aq-chip{background:#fff;border:1.5px solid #d0e8ec;border-radius:100px;padding:6px 13px;font-size:12px;color:#0D5C6E;cursor:pointer;transition:all .2s;font-family:"DM Sans",sans-serif;font-weight:500;white-space:nowrap;line-height:1}',
      '.aq-chip:hover{background:#0D5C6E;color:#fff;border-color:#0D5C6E;transform:translateY(-1px)}',

      /* ── INPUT AREA ── */
      '.aq-input-area{padding:12px 14px;background:#fff;border-top:1px solid #ede9e1;display:flex;gap:8px;align-items:flex-end;flex-shrink:0}',
      '.aq-input{flex:1;border:1.5px solid #e5e0d8;border-radius:12px;padding:10px 13px;font-size:13.5px;font-family:"DM Sans",sans-serif;color:#1a2535;resize:none;outline:none;max-height:96px;min-height:40px;line-height:1.45;transition:border-color .2s;background:#faf9f6;overflow-y:auto}',
      '.aq-input:focus{border-color:#2EC4B6;box-shadow:0 0 0 3px rgba(46,196,182,.1)}',
      '.aq-input::placeholder{color:#b5afa5}',
      '.aq-send{width:40px;height:40px;background:linear-gradient(135deg,#0D5C6E,#2EC4B6);border:none;border-radius:11px;cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;transition:all .2s;flex-shrink:0}',
      '.aq-send:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 4px 14px rgba(46,196,182,.4)}',
      '.aq-send:disabled{opacity:.4;cursor:not-allowed}',

      /* ── FOOTER ── */
      '.aq-foot{padding:7px 14px;background:#faf9f6;border-top:1px solid #f0ede8;text-align:center;font-size:10px;color:#ccc;font-family:"DM Sans",sans-serif;flex-shrink:0;line-height:1.5}',
      '.aq-foot a{color:#2EC4B6;text-decoration:none}',

      /* ── RESPONSIVE ── */
      '@media(max-width:480px){',
      '.aq-window{width:calc(100vw - 20px);right:10px;bottom:88px;max-height:72vh}',
      '.aq-wrap{bottom:18px;right:14px}',
      '}'
    ].join('');
    document.head.appendChild(s);
  }

  /* ────────────────────────────────────────────────────────
     BUILD DOM
  ──────────────────────────────────────────────────────── */
  function buildDOM() {
    /* Wrapper with both buttons */
    var wrap = document.createElement('div');
    wrap.className = 'aq-wrap';
    wrap.setAttribute('role', 'complementary');
    wrap.setAttribute('aria-label', 'Chat and contact widgets');

    /* WhatsApp */
    var wa = document.createElement('a');
    wa.className    = 'aq-wa';
    wa.href         = 'https://wa.me/' + CFG.wa_number + '?text=' + encodeURIComponent(CFG.wa_message);
    wa.target       = '_blank';
    wa.rel          = 'noopener noreferrer';
    wa.setAttribute('aria-label', 'Chat on WhatsApp');
    wa.innerHTML    = [
      '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
      '<circle cx="16" cy="16" r="16" fill="#25D366"/>',
      '<path d="M22.5 9.5C21 8 19 7 16.8 7c-4.8 0-8.7 3.9-8.7 8.7 0 1.6.4 3.1 1.2 4.4L8 24.1l4.2-1.2c1.2.7 2.6 1.1 4 1.1 4.8 0 8.7-3.9 8.7-8.7 0-2.2-1-4.3-2.4-5.8zm-5.7 13c-1.3 0-2.5-.4-3.6-1l-.3-.2-2.9.8.8-2.7-.2-.3c-.7-1.2-1.1-2.5-1.1-3.9 0-3.6 2.9-6.5 6.5-6.5 1.7 0 3.3.7 4.6 1.9 1.2 1.2 1.9 2.8 1.9 4.6-.1 3.6-3 6.3-5.7 6.3zm3.2-5.6c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.5.1l-.6.8c-.1.1-.2.2-.4.1-.2-.1-.9-.4-1.7-1.1-.6-.6-1-1.3-1.2-1.5-.1-.2 0-.3.1-.4l.3-.4.2-.3V13l-.1-.4c-.1-.5-.6-1.8-.8-2.2-.2-.4-.4-.3-.5-.3h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.2.9 2.3c.1.2 1.5 2.3 3.6 3.1 2.1.8 2.1.5 2.5.5s1.3-.5 1.5-1 .2-1 .1-1.1-.2-.2-.4-.3z" fill="white"/>',
      '</svg>',
      '<span class="aq-wa-tip">WhatsApp Us</span>'
    ].join('');

    /* Chat toggle button */
    var toggle = document.createElement('button');
    toggle.className = 'aq-toggle';
    toggle.id        = 'aqToggle';
    toggle.setAttribute('aria-label', 'Open AI chat assistant');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'aqWindow');
    toggle.innerHTML = [
      '<svg class="ico ico-open" xmlns="http://www.w3.org/2000/svg" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      '<svg class="ico ico-close" xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      '<span class="aq-badge" id="aqBadge" aria-label="1 unread message">1</span>',
      '<span class="aq-toggle-tip">Chat with Aqua</span>'
    ].join('');

    wrap.appendChild(wa);
    wrap.appendChild(toggle);
    document.body.appendChild(wrap);

    /* Chat window */
    var win = document.createElement('div');
    win.className = 'aq-window';
    win.id        = 'aqWindow';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'Aquageo AI Assistant — Aqua');
    win.setAttribute('aria-modal', 'false');
    win.innerHTML = [
      /* Header */
      '<div class="aq-head">',
      '  <div class="aq-head-av">A<span class="aq-online" aria-hidden="true"></span></div>',
      '  <div class="aq-head-info">',
      '    <div class="aq-head-name">Aqua \u2014 Aquageo Assistant</div>',
      '    <div class="aq-head-sub">\u25cf Online \u00b7 Powered by Claude AI</div>',
      '  </div>',
      '  <button class="aq-head-close" id="aqClose" aria-label="Close chat">',
      '    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
      '  </button>',
      '</div>',
      /* Messages */
      '<div class="aq-msgs" id="aqMsgs" aria-live="polite" aria-atomic="false"></div>',
      /* Input */
      '<div class="aq-input-area">',
      '  <textarea class="aq-input" id="aqInput"',
      '    placeholder="Ask about CGWA NOC, groundwater surveys, dewatering\u2026"',
      '    rows="1" maxlength="600" aria-label="Your message"></textarea>',
      '  <button class="aq-send" id="aqSend" aria-label="Send message" disabled>',
      '    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
      '  </button>',
      '</div>',
      /* Footer */
      '<div class="aq-foot">Powered by Claude AI \u00b7 <a href="contact.html">Prefer a call? Contact us \u2192</a></div>'
    ].join('');

    document.body.appendChild(win);
  }

  /* ────────────────────────────────────────────────────────
     HELPERS
  ──────────────────────────────────────────────────────── */
  function timeNow() {
    return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function safeFmt(text) {
    /* Escape HTML then restore intentional formatting */
    var e = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return e
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
  }

  function scrollBottom() {
    var el = document.getElementById('aqMsgs');
    if (el) el.scrollTop = el.scrollHeight;
  }

  /* ────────────────────────────────────────────────────────
     RENDER MESSAGE
  ──────────────────────────────────────────────────────── */
  function addMsg(who, text, chips) {
    var box = document.getElementById('aqMsgs');
    if (!box) return;

    var div = document.createElement('div');
    div.className = 'aq-msg ' + who;   // who = 'bot' | 'user'

    var avatarHTML = (who === 'bot')
      ? '<div class="aq-msg-av" aria-hidden="true">A</div>'
      : '';

    div.innerHTML = avatarHTML + [
      '<div class="aq-bwrap">',
      '  <div class="aq-bubble">' + safeFmt(text) + '</div>',
      '  <div class="aq-time">' + timeNow() + '</div>',
      '</div>'
    ].join('');

    box.appendChild(div);

    /* Quick-reply chips */
    if (chips && chips.length) {
      var row = document.createElement('div');
      row.className = 'aq-chips';
      chips.forEach(function (label) {
        var btn = document.createElement('button');
        btn.className   = 'aq-chip';
        btn.textContent = label;
        btn.addEventListener('click', function () {
          row.remove();
          if (label === 'Contact Form') {
            window.location.href = 'contact.html';
          } else if (label === 'WhatsApp Us') {
            window.open('https://wa.me/' + CFG.wa_number + '?text=' + encodeURIComponent(CFG.wa_message), '_blank');
          } else {
            sendMsg(label);
          }
        });
        row.appendChild(btn);
      });
      box.appendChild(row);
    }

    scrollBottom();
  }

  /* ────────────────────────────────────────────────────────
     TYPING INDICATOR
  ──────────────────────────────────────────────────────── */
  function showTyping() {
    var box = document.getElementById('aqMsgs');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'aq-typing';
    el.id        = 'aqTyping';
    el.innerHTML = [
      '<div class="aq-msg-av" aria-hidden="true">A</div>',
      '<div class="aq-tbubble" aria-label="Aqua is typing">',
      '  <div class="aq-tdot"></div>',
      '  <div class="aq-tdot"></div>',
      '  <div class="aq-tdot"></div>',
      '</div>'
    ].join('');
    box.appendChild(el);
    scrollBottom();
  }

  function hideTyping() {
    var el = document.getElementById('aqTyping');
    if (el) el.remove();
  }

  /* ────────────────────────────────────────────────────────
     SMART CHIP SUGGESTIONS
  ──────────────────────────────────────────────────────── */
  function getChips(reply) {
    var r = reply.toLowerCase();
    var t = history.length;
    /* First bot response — show topic starters */
    if (t <= 2) {
      return ['CGWA NOC / HIA', 'Groundwater Survey', 'Dewatering Study', 'Water Quality Testing'];
    }
    /* Lead-qualified — push contact */
    if (r.match(/contact|form|quote|team|email|call|reach|speak/)) {
      return ['Contact Form', 'WhatsApp Us'];
    }
    /* Service-specific */
    if (r.match(/noc|cgwa|hia|approval/)) {
      return ['What documents do I need?', 'How long does it take?', 'Get a quote'];
    }
    if (r.match(/survey|ert|pumping|aquifer/)) {
      return ['How long does a survey take?', 'What does ERT mean?', 'Request a survey'];
    }
    if (r.match(/dew|tunnel|basem|mine|seep/)) {
      return ['What is MODFLOW?', 'Do you monitor during construction?', 'Get a quote'];
    }
    if (r.match(/quality|contamin|fluoride|arsenic|nabl/)) {
      return ['What parameters do you test?', 'Is the data legally valid?', 'Get a quote'];
    }
    return [];
  }

  /* ────────────────────────────────────────────────────────
     API CALL  → /api/chat  (Vercel serverless proxy)
  ──────────────────────────────────────────────────────── */
  function callAPI(userText, callback) {
    history.push({ role: 'user', content: userText });

    fetch('/api/chat', {
      method : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body   : JSON.stringify({ messages: history })
    })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (data) {
      var reply = data.reply || "I\u2019m having a moment \u2014 please try again.";
      history.push({ role: 'assistant', content: reply });
      callback(null, reply);
    })
    .catch(function (err) {
      console.error('[Aquageo chat]', err);
      callback(err, null);
    });
  }

  /* ────────────────────────────────────────────────────────
     SEND MESSAGE
  ──────────────────────────────────────────────────────── */
  function sendMsg(text) {
    var inp = document.getElementById('aqInput');
    var btn = document.getElementById('aqSend');
    var msg = (text || (inp && inp.value) || '').trim();
    if (!msg || busy) return;

    /* Clear text input (when user typed, not chip) */
    if (!text && inp) {
      inp.value = '';
      inp.style.height = 'auto';
    }
    if (btn) btn.disabled = true;

    addMsg('user', msg);
    busy = true;
    showTyping();

    callAPI(msg, function (err, reply) {
      hideTyping();
      busy = false;
      if (btn) btn.disabled = !(inp && inp.value.trim());

      if (err || !reply) {
        addMsg('bot',
          "I\u2019m having a brief connection issue.\n\nPlease contact us directly:\n\u{1F4E7} consult@aquageo.in\n\u{1F4DE} +91 1800-AQUAGEO",
          ['Contact Form', 'WhatsApp Us']
        );
      } else {
        addMsg('bot', reply, getChips(reply));
      }
    });
  }

  /* ────────────────────────────────────────────────────────
     OPEN / CLOSE
  ──────────────────────────────────────────────────────── */
  function openChat() {
    if (isOpen) return;
    isOpen = true;
    var win    = document.getElementById('aqWindow');
    var toggle = document.getElementById('aqToggle');
    var badge  = document.getElementById('aqBadge');
    var inp    = document.getElementById('aqInput');
    if (win)    { win.classList.add('is-open'); win.removeAttribute('aria-hidden'); }
    if (toggle) { toggle.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); }
    if (badge)  { badge.classList.add('hidden'); }
    /* Greeting — once per session */
    if (!greeted) {
      greeted = true;
      setTimeout(function () {
        addMsg('bot',
          "\uD83D\uDC4B Hi! I\u2019m **Aqua**, Aquageo\u2019s AI assistant.\n\nI can help you with **CGWA NOC applications**, groundwater surveys, dewatering studies, water quality testing, and more.\n\nWhat\u2019s your project about?",
          ['CGWA NOC / HIA', 'Groundwater Survey', 'Dewatering Study', 'Water Quality Testing', 'Something else']
        );
      }, 350);
    }
    setTimeout(function () { if (inp) inp.focus(); }, 400);
  }

  function closeChat() {
    if (!isOpen) return;
    isOpen = false;
    var win    = document.getElementById('aqWindow');
    var toggle = document.getElementById('aqToggle');
    if (win)    { win.classList.remove('is-open'); win.setAttribute('aria-hidden', 'true'); }
    if (toggle) { toggle.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  }

  /* ────────────────────────────────────────────────────────
     WIRE EVENTS
  ──────────────────────────────────────────────────────── */
  function wireEvents() {
    var toggle = document.getElementById('aqToggle');
    var close  = document.getElementById('aqClose');
    var inp    = document.getElementById('aqInput');
    var btn    = document.getElementById('aqSend');

    if (toggle) toggle.addEventListener('click', function () { isOpen ? closeChat() : openChat(); });
    if (close)  close.addEventListener('click', closeChat);
    if (btn)    btn.addEventListener('click', function () { sendMsg(); });

    if (inp) {
      inp.addEventListener('input', function () {
        /* Auto grow */
        inp.style.height = 'auto';
        inp.style.height = Math.min(inp.scrollHeight, 96) + 'px';
        if (btn) btn.disabled = !inp.value.trim() || busy;
      });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (btn && !btn.disabled) sendMsg();
        }
      });
    }

    /* Escape closes */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) closeChat();
    });

    /* Show unread badge after delay (first visit only) */
    var seen = sessionStorage.getItem('aq_seen');
    if (!seen) {
      sessionStorage.setItem('aq_seen', '1');
      setTimeout(function () {
        if (!isOpen) {
          var badge = document.getElementById('aqBadge');
          if (badge) badge.classList.remove('hidden');
        }
      }, CFG.badge_delay);
    } else {
      /* Already visited — hide badge immediately */
      var badge = document.getElementById('aqBadge');
      if (badge) badge.classList.add('hidden');
    }
  }

  /* ────────────────────────────────────────────────────────
     INIT
  ──────────────────────────────────────────────────────── */
  function init() {
    injectCSS();
    buildDOM();
    wireEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
