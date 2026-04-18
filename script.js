/**
 * Smart Venue AI Assistant - Core Logic
 */

// Simulated Static Data
const venueData = {
    gates: {
        "Gate 1": 80,
        "Gate 2": 30,
        "Gate 3": 55
    },
    food: {
        "Food Court A": 15,
        "Food Court B": 5,
        "Food Court C": 20
    },
    washrooms: {
        "Washroom A": "Available",
        "Washroom B": "Full",
        "Washroom C": "Available"
    }
};

// UI Elements
const chatPanel = document.getElementById('chat-panel');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const quickGate = document.getElementById('quick-gate');
const quickFood = document.getElementById('quick-food');

// Update Status Insights
function updateInsights() {
    // Find least crowded gate
    const bestGate = Object.entries(venueData.gates).reduce((a, b) => a[1] < b[1] ? a : b);
    quickGate.innerText = `Least crowded: ${bestGate[0]} (${bestGate[1]}%)`;

    // Find fastest food
    const bestFood = Object.entries(venueData.food).reduce((a, b) => a[1] < b[1] ? a : b);
    quickFood.innerText = `Fastest food: ${bestFood[0]} (${bestFood[1]} min)`;

    updateMap();
}

function getNodeId(key) { return 'node-' + key.replace(/\s+/g, ''); }

function updateMap() {
    for (const [key, value] of Object.entries(venueData.gates)) {
        const node = document.getElementById(getNodeId(key));
        if (node) {
            node.className = 'map-node ' + (value <= 40 ? 'node-green' : value <= 70 ? 'node-yellow' : 'node-red');
            node.querySelector('small').innerText = `${value}%`;
        }
    }
    for (const [key, value] of Object.entries(venueData.food)) {
        const node = document.getElementById(getNodeId(key));
        if (node) {
            node.className = 'map-node ' + (value <= 10 ? 'node-green' : value <= 15 ? 'node-yellow' : 'node-red');
            node.querySelector('small').innerText = `${value} min`;
        }
    }
    for (const [key, value] of Object.entries(venueData.washrooms)) {
        const node = document.getElementById(getNodeId(key));
        if (node) {
            node.className = 'map-node ' + (value === "Available" ? 'node-green' : 'node-red');
            node.querySelector('small').innerText = value === "Available" ? "Avail" : "Full";
        }
    }
}

function clearMapHighlights() {
    document.querySelectorAll('.map-node').forEach(el => el.classList.remove('node-highlight'));
}

function highlightMapNode(key) {
    if (!key) return;
    clearMapHighlights();
    const node = document.getElementById(getNodeId(key));
    if (node) node.classList.add('node-highlight');
}

// Add message to chat DOM
function appendMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerText = text;
    chatPanel.appendChild(msgDiv);
    chatPanel.scrollTop = chatPanel.scrollHeight;
}

// Local Logic Engine (Fallback)
function generateResponse(query) {
    const q = query.toLowerCase();
    let text = "I can help you find the fastest food, least crowded gates, and available washrooms. What are you looking for?";
    let highlight = null;

    if (q.includes('food') || q.includes('eat') || q.includes('hungry')) {
        const best = Object.entries(venueData.food).sort((a, b) => a[1] - b[1])[0];
        highlight = best[0];
        text = `${best[0]} is recommended because it has the lowest wait time (${best[1]} minutes).`;
    } else if (q.includes('gate') || q.includes('exit') || q.includes('leave')) {
        const best = Object.entries(venueData.gates).sort((a, b) => a[1] - b[1])[0];
        highlight = best[0];
        text = `${best[0]} is the fastest exit option right now, operating at only ${best[1]}% capacity.`;
    } else if (q.includes('washroom') || q.includes('restroom') || q.includes('toilet') || q.includes('bathroom')) {
        const available = Object.entries(venueData.washrooms).filter(item => item[1] === "Available");
        if (available.length > 0) {
            highlight = available[0][0];
            text = `I suggest using ${available[0][0]} as it's currently available.`;
        } else {
            text = "All washrooms are currently marked as full. Please try again shortly.";
        }
    }
    return { text, highlight };
}

// Gemini API Integration - The Primary Brain
async function getAIResponse(query) {
    const GEMINI_API_KEY = "AIzaSyDjISa-YR70k4Cp1EtQOwbZ55_yzYZ1GvI"; 
    const systemPrompt = `You are a Smart Venue AI Intelligence System guiding attendees through a stadium.
LIVE CROWD DATA:
${JSON.stringify(venueData)}
Respond securely and helpfully to the user's query: "${query}"
Include multi-step plans if they want multiple things. 
Include slightly predictive/forward-looking insights (e.g. "it might get busy soon").
Return EXACTLY valid JSON matching: { "text": "Your helpful response string", "highlight": "Exact target string to highlight on map (e.g. 'Food Court B', 'Gate 2', 'Washroom A') or null" }`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                contents: [{ parts: [{ text: systemPrompt }] }],
                generationConfig: { responseMimeType: "application/json" }
            })
        });
        if(!response.ok) throw new Error("API Failure");
        
        const data = await response.json();
        const rawResponse = data.candidates[0].content.parts[0].text;
        return JSON.parse(rawResponse);
    } catch (err) {
        console.error("Gemini unreachable, falling back to local simulation.", err);
        return generateResponse(query);
    }
}

// Event Listeners
async function handleSend() {
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = '';
    appendMessage(text, 'user');
    
    // UI Experience Improvements - Delay / Typing
    const loadingId = 'load-' + Date.now();
    const loadMsg = document.createElement('div');
    loadMsg.className = 'message assistant loading';
    loadMsg.id = loadingId;
    loadMsg.innerText = "🤖 AI analyzing live crowd data...";
    chatPanel.appendChild(loadMsg);
    chatPanel.scrollTop = chatPanel.scrollHeight;

    // Simulate typing delay & real API fetch concurrently
    const [response] = await Promise.all([
        getAIResponse(text),
        new Promise(resolve => setTimeout(resolve, 600))
    ]);

    const loadNode = document.getElementById(loadingId);
    if(loadNode) loadNode.remove();

    appendMessage(response.text, 'assistant');
    if (response.highlight) {
        highlightMapNode(response.highlight);
    } else {
        clearMapHighlights();
    }
}

sendBtn.addEventListener('click', handleSend);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
});

// Initialize on load
updateInsights();

// Live Crowd Data Simulation (Every 5 seconds)
setInterval(() => {
    let alertTriggered = null;

    // Randomize Gate Data
    for (const key in venueData.gates) {
        const oldVal = venueData.gates[key];
        const change = Math.floor(Math.random() * 15) - 5; // -5 to +9 swings
        const newVal = Math.max(0, Math.min(100, oldVal + change));
        venueData.gates[key] = newVal;
        
        if (newVal >= 80 && oldVal < 70) {
            alertTriggered = `⚠️ ${key} is experiencing a sudden crowd surge (${newVal}% capacity). Please route elsewhere.`;
        }
    }

    // Randomize Food Wait Times
    for (const key in venueData.food) {
        const change = Math.floor(Math.random() * 5) - 2; // -2 to +2
        venueData.food[key] = Math.max(0, venueData.food[key] + change);
    }

    updateInsights(); // Propagates changes to map dynamically

    // Proactive AI Alert
    if (alertTriggered) {
        appendMessage(alertTriggered, 'system-alert');
    }
}, 5000);