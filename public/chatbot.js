let chatOpen = false;
let chatHistory = [];

// Create chatbot UI
function initChatbot() {
    const chatHTML = `
        <div id="chatbot-widget">
            <button id="chat-toggle" onclick="toggleChat()">💬</button>
            <div id="chat-window" style="display:none;">
                <div class="chat-header">
                    <h3>🌍 AQI Assistant</h3>
                    <button onclick="toggleChat()">✕</button>
                </div>
                <div id="chat-messages"></div>
                <div class="chat-input-container">
                    <input type="text" id="chat-input" placeholder="Ask about air quality...">
                    <button onclick="sendMessage()">Send</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', chatHTML);
    
    // Add enter key support
    document.getElementById('chat-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function toggleChat() {
    chatOpen = !chatOpen;
    document.getElementById('chat-window').style.display = chatOpen ? 'flex' : 'none';
}

async function sendMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    
    // Add user message to UI
    addMessageToChat('user', message);
    input.value = '';
    
    // Get current page context
    const context = getCurrentContext();
    
    try {
        // Show typing indicator
        addMessageToChat('bot', 'Typing...', true);
        
        const response = await fetch('http://localhost:3000/api/chatbot', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, context })
        });
        
        const data = await response.json();
        
        // Remove typing indicator
        document.querySelector('.typing-indicator')?.remove();
        
        // Add bot response
        addMessageToChat('bot', data.response || 'Sorry, I could not process that.');
        
    } catch (error) {
        document.querySelector('.typing-indicator')?.remove();
        addMessageToChat('bot', 'Sorry, I am currently unavailable. Please try again later.');
    }
}

function addMessageToChat(sender, message, isTyping = false) {
    const messagesDiv = document.getElementById('chat-messages');
    const messageEl = document.createElement('div');
    messageEl.className = `chat-message ${sender} ${isTyping ? 'typing-indicator' : ''}`;
    messageEl.textContent = message;
    messagesDiv.appendChild(messageEl);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

function getCurrentContext() {
    const path = window.location.pathname;
    if (path.includes('city.html')) {
        const params = new URLSearchParams(window.location.search);
        return `User is viewing air quality data for ${params.get('name')}`;
    }
    return 'General inquiry';
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initChatbot);

window.toggleChat = toggleChat;
window.sendMessage = sendMessage;