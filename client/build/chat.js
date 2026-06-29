/*
  MindBridge Chat – Pure JS client for Gemini via backend proxy
  - Uses /api/ai/chat endpoint (server reads GEMINI_API_KEY from .env)
  - Auto-resizing textarea, typing indicator, smooth UX
*/
(function(){
  const $ = (s, p=document) => p.querySelector(s);
  const messagesEl = $('#messages');
  const input = $('#input');
  const sendBtn = $('#send');
  const typing = $('#typing');
  const newChatBtn = $('#newChat');
  const deleteChatBtn = $('#deleteChat');
  const historyList = $('#historyList');

  /**
   * UI helpers
   */
  function appendMessage({ text, role }){
    const tpl = role === 'user' ? $('#tpl-user') : $('#tpl-bot');
    const node = tpl.content.cloneNode(true);
    $('.content', node).textContent = text;
    messagesEl.appendChild(node);
    scrollToBottom();
  }

  function setTyping(isTyping){
    typing.classList.toggle('hidden', !isTyping);
    typing.setAttribute('aria-hidden', String(!isTyping));
  }

  function scrollToBottom(){
    requestAnimationFrame(()=>{
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }

  function autoresize(){
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 180) + 'px';
  }

  /**
   * Conversation state
   */
  let history = [];
  let chatId = null;

  function uid(){
    return Math.random().toString(36).slice(2,10);
  }

  function loadAllChats(){
    const raw = localStorage.getItem('mb_chats');
    try{ return raw ? JSON.parse(raw) : {}; }catch{ return {}; }
  }

  function saveAllChats(chats){
    localStorage.setItem('mb_chats', JSON.stringify(chats));
  }

  function ensureChat(){
    if(!chatId){
      chatId = uid();
      const chats = loadAllChats();
      chats[chatId] = { id: chatId, title: 'New chat', createdAt: Date.now(), history: [] };
      saveAllChats(chats);
      renderHistorySidebar();
    }
  }

  function setTitleFromFirstUser(msg){
    const chats = loadAllChats();
    const item = chats[chatId];
    if(item && item.title === 'New chat'){
      item.title = msg.slice(0, 40) || 'Conversation';
      saveAllChats(chats);
      renderHistorySidebar();
    }
  }

  function persist(){
    const chats = loadAllChats();
    if(!chats[chatId]) return;
    chats[chatId].history = history;
    saveAllChats(chats);
  }

  function renderHistorySidebar(){
    const chats = loadAllChats();
    const entries = Object.values(chats).sort((a,b)=> b.createdAt - a.createdAt);
    historyList.innerHTML = '';
    for(const c of entries){
      const li = document.createElement('li');
      li.className = c.id === chatId ? 'active' : '';
      const left = document.createElement('div');
      left.className = 'title';
      left.textContent = c.title;
      const right = document.createElement('div');
      right.className = 'meta';
      const d = new Date(c.createdAt);
      right.textContent = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' });
      li.appendChild(left); li.appendChild(right);
      li.onclick = ()=> loadChat(c.id);
      historyList.appendChild(li);
    }
  }

  function clearMessages(){
    messagesEl.innerHTML = '';
  }

  function loadChat(id){
    const chats = loadAllChats();
    const item = chats[id];
    if(!item) return;
    chatId = id;
    history = item.history || [];
    clearMessages();
    for(const m of history){
      appendMessage({ text: m.content, role: m.role });
    }
    renderHistorySidebar();
    scrollToBottom();
  }

  function pushHistory(role, content){
    history.push({ role, content });
    if (history.length > 20) history.shift();
  }

  /**
   * Send flow
   */
  async function send(){
    const text = input.value.trim();
    if (!text) return;

    // UI: user bubble
    appendMessage({ text, role: 'user' });
    pushHistory('user', text);
    ensureChat();
    setTitleFromFirstUser(text);
    persist();
    input.value = '';
    autoresize();

    // UI: typing indicator
    setTyping(true);

    try{
      const res = await fetch('/api/ai/chat',{
        method:'POST',
        headers:{ 'Content-Type':'application/json', 'Accept':'application/json' },
        body: JSON.stringify({ message: text, history })
      });

      if(!res.ok){
        // Show friendly quota message
        if(res.status === 429){
          let msg = 'The AI is rate-limited right now. Please wait a bit and try again.';
          try{
            const data = await res.json();
            if(typeof data?.retryAfterSeconds === 'number'){
              msg = `The AI is rate-limited. Please retry in ~${data.retryAfterSeconds}s.`;
            }
          }catch{}
          appendMessage({ text: msg, role: 'assistant' });
          setTyping(false);
          return;
        }
        const errText = await res.text().catch(()=> '');
        throw new Error(`API ${res.status}: ${errText || 'Request failed'}`);
      }

      const data = await res.json();
      const reply = (data && data.content) ? String(data.content).trim() : '';
      if(!reply) throw new Error('Empty response');

      appendMessage({ text: reply, role: 'assistant' });
      pushHistory('assistant', reply);
      persist();

      // Conditional gentle prompt if distress keywords detected
      const lower = (text + ' ' + reply).toLowerCase();
      const distress = /(anxiety|anxious|depress|panic|overwhelmed|self\s*harm|suicid|can\'t cope|stress(ed)?)/i;
      if(distress.test(lower)){
        appendMessage({
          role:'assistant',
          text:"I'm sensing this might be really tough. Would you like some coping tips or to talk to someone you trust? If you're in immediate danger, please contact local emergency services or a crisis hotline."
        });
        pushHistory('assistant', 'Support offer');
        persist();
      }
    }catch(err){
      appendMessage({ text: `Sorry, I’m having trouble right now. Please try again.\n\nDetails: ${err.message}`, role: 'assistant' });
    }finally{
      setTyping(false);
    }
  }

  /**
   * Events
   */
  input.addEventListener('input', autoresize);
  input.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter' && !e.shiftKey){
      e.preventDefault();
      send();
    }
  });
  sendBtn.addEventListener('click', send);

  newChatBtn.addEventListener('click', ()=>{
    chatId = null;
    history = [];
    clearMessages();
    appendMessage({
      role:'assistant',
      text:"New chat started. 👋 How can I help today?"
    });
    renderHistorySidebar();
  });

  deleteChatBtn.addEventListener('click', ()=>{
    if(!chatId) return;
    const chats = loadAllChats();
    delete chats[chatId];
    saveAllChats(chats);
    chatId = null;
    history = [];
    clearMessages();
    appendMessage({ role:'assistant', text:'Chat deleted. You can start a new conversation anytime.' });
    renderHistorySidebar();
  });

  // Seed welcome message
  appendMessage({
    role:'assistant',
    text:"Hey there! 👋 I’m your MindBridge chat companion. Ask me anything or just say hi — I’m here to help."
  });
  renderHistorySidebar();
})();


