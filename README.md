# Smart Venue AI Assistant (Powered by Gemini)

## Problem Statement
Large events and stadium venues often suffer from bottlenecks, long wait lines for food, and overcrowded exit gates. This negatively impacts the attendee experience and creates safety hazards. Without real-time adaptation, physical crowd distribution is completely unoptimized.

## Solution Overview
The **Smart Venue AI Assistant** is a real-time, responsive web app that acts as an intelligent event guide. By leveraging live telemetry and the powerful Google Gemini AI, it dynamically directs users to the most efficient pathways. Instead of standard rules, it generates contextual multi-step plans processing live data on the fly. 

## Key Features
* 🤖 **Gemini as Primary Brain:** True AI conversational engine interpreting intent, building multi-step plans, and identifying the optimal visual node seamlessly via structured JSON.
* 📊 **Live Data Simulation:** Realistic background engine randomly fluctuating gate crowds and food lines every 5 seconds.
* 🗺️ **Dynamic Visual Map:** Color-coded node map reacting in real-time to the data shifts with "Rec" badges illuminating the layout relative to Gemini's responses.
* 🚨 **Proactive Alert System:** Automatic threshold tripwires alerting attendees immediately on violent crowd surging.
* 🔮 **Predictive Context:** Gemini analyzes current limits to proactively warn users if specific locations might increase soon!

## Tech Stack
* **Frontend:** Vanilla HTML5, CSS3 Grid/Flexbox, and asynchronous ES6 JavaScript!
* **Backend Engine:** Google Gemini API Natively Supported
* ZERO External Libraries. Total setup weight: `< 1MB`.

## 🤖 AI Architecture
The application runs a 5-second polling loop adjusting global simulation state (`venueData`). This live matrix is injected deeply into a rigidly engineered system prompt alongside the user query during every interaction.
We force Gemini to spit out absolute validated JSON, returning:
1. `text`: The conversational logical breakdown of where to go.
2. `highlight`: A precise key string mapped perfectly to the active DOM elements, letting the chatbot actually physically interface with the map UI!

## How It Works
1. Live crowd simulation pulses in the background affecting the UI visually via color coding instantly.
2. User enters query into the prompt (e.g. "I want food and then exit").
3. A loader mimics system thinking organically.
4. Gemini streams back the step-by-step multi contextual plan based on the injected variables.
5. Maps lock and highlight exactly where the user needs to go immediately. 

## Assumptions
* Physical stadium sensor data (cameras, turnstiles) would replace the internal JS heartbeat polling for live usage.
* Users execute via modern mobile or desktop browsers.

## Future Scope
* Hooking exact GPS coordinates connecting node mapping natively to the client location. 

## API Key Security Note
* The API key inside `script.js` is embedded strictly for sandbox constraints. A robust deployment would proxy calls server-side (Node/Python) preventing client DOM exposure of the Gemini credentials.
