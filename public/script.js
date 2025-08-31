const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Format the bot's response for better readability
function formatBotResponse(text) {
  // Format bold text
  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Format italic text
  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Format paragraphs
  text = text.split('\n\n').map(p => `<p>${p}</p>`).join('');
  
  return text;
}

// Helper to add a message to chat box
function appendMessage(sender, text, id = null) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  // Format bot messages only
  if (sender === 'bot') {
    msg.innerHTML = formatBotResponse(text);
  } else {
    msg.textContent = text;
  }
  
  if (id) msg.id = id;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// Helper to update a message's text
function updateMessage(id, newText) {
  const msg = document.getElementById(id);
  if (msg) {
    msg.innerHTML = formatBotResponse(newText);
  }
}

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // Add temporary bot message
  const thinkingId = 'thinking-' + Date.now();
  appendMessage('bot', 'Thinking...', thinkingId);

  // Prepare payload for backend
  const payload = {
    messages: [
      { role: 'user', content: userMessage }
    ]
  };

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      updateMessage(thinkingId, 'Failed to get response from server.');
      return;
    }

    const data = await response.json();
    if (data && typeof data.result === 'string' && data.result.trim()) {
      updateMessage(thinkingId, data.result.trim());
    } else {
      updateMessage(thinkingId, 'Sorry, no response received.');
    }
  } catch (err) {
    updateMessage(thinkingId, 'Failed to get response from server.');
  }
});
