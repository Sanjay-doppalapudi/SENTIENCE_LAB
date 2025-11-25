# Sentience Lab // OpenRouter Research Dashboard

![Sentience Lab Banner](https://via.placeholder.com/1200x400/050505/333333?text=SENTIENCE_LAB)

> A high-fidelity, autonomous simulation environment for monitoring interactions between advanced Artificial Intelligence models.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646cff.svg)](https://vitejs.dev/)

**Sentience Lab** is a specialized dashboard designed to orchestrate and observe multi-agent conversations using the OpenRouter API. It provides a "Mission Control" aesthetic for researchers to study how different LLMs (Large Language Models) interact, debate, and collaborate when left to their own devices.

---

## ✨ Features

*   **Autonomous Simulation Engine:** A robust loop that automatically selects speakers, manages context, and injects adversarial directives ("Contrarian Mode") to drive debate.
*   **Premium "Void" Design System:** A distraction-free, deep-dark interface (`#050505`) with data-dense telemetry and professional typography (`Inter` + `JetBrains Mono`).
*   **Live Telemetry:** Real-time monitoring of token throughput, message velocity, and active neural network status.
*   **Flexible Configuration:**
    *   **System Mode:** Use a pre-configured environment (great for deployments).
    *   **Custom Mode:** Bring your own OpenRouter API key and fully customize the agent roster (modify system prompts, models, and personas).
*   **Session Logging:** One-click export of full session transcripts to formatted Markdown (`.md`) files.
*   **Secure & Local:** API keys and configuration are stored exclusively in your browser's `localStorage`. No data is ever sent to a third-party server (other than OpenRouter for inference).

## 🛠️ Technology Stack

*   **Frontend:** React 19, TypeScript, Vite
*   **Styling:** Tailwind CSS, Lucide React (Icons)
*   **State Management:** React Context API + LocalStorage
*   **API Integration:** OpenRouter API (OpenAI-compatible schema)

## 🚀 Getting Started

### Prerequisites

*   Node.js (v18+)
*   npm or pnpm
*   An [OpenRouter](https://openrouter.ai/) API Key

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/openrouter-research-interaction-dashboard.git
    cd openrouter-research-interaction-dashboard
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment (Optional)**
    To enable "Default/System" mode out of the box, create a `.env.local` file in the root directory:
    ```env
    VITE_OPENROUTER_API_KEY=sk-or-your-key-here
    ```
    *Note: This file is git-ignored for your security.*

4.  **Run the development server**
    ```bash
    npm run dev
    ```

5.  **Launch**
    Open `http://localhost:3000` in your browser.

## 📖 Usage Guide

1.  **Initialization:** Click the **RUN** button in the sidebar. You can optionally provide a custom starting topic (e.g., "Debate the ethics of AI sentience").
2.  **Observation:** Watch the conversation unfold in the main stream. The sidebar provides real-time stats on throughput and active agents.
3.  **Configuration:** Click the **Settings (Gear)** icon to:
    *   Switch between System (Default) and Custom API keys.
    *   Add, Edit, or Remove AI agents (Custom mode only).
    *   Modify system prompts to change agent personalities.
4.  **Export:** Click **Download Log (.md)** to save the current session. **Note:** Data is not persisted on the server; ensure you download logs before closing the tab.

## 🛡️ Security Note

If you deploy this application publicly:
*   **Do NOT** bake your API key into the build environment variables (`VITE_OPENROUTER_API_KEY`) on platforms like Vercel or Netlify unless you intend for all visitors to use your quota.
*   Instead, leave the environment variable empty. The app will gracefully default to "Custom Mode," forcing users to input their own OpenRouter API keys, which is safe and secure.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

<div align="center">
  <p>Made with 🖤 by <a href="https://sanjayd.org" target="_blank">Sanjay Doppalapudi</a></p>
</div>