# ⚛️ AI Email Assistant - React Setup & Guide

Welcome to your AI Email Assistant React project! This project has been built using **React** and **Vite**, featuring a premium Midnight Glow design system.

---

## 🚀 Setup & Launch Instructions (How to run)

Since this is a React application, you need to use terminal commands to run it. Here are the exact steps to open and run this project:

### Step 1: Open the Project in VS Code
1. Open **VS Code**.
2. Click **File** ➡️ **Open Folder...**
3. Navigate to and select this folder: `/Users/atulraghav/.gemini/antigravity/scratch/email-assistant-react`
4. Click **Open**.

### Step 2: Open the Terminal in VS Code
1. In the top menu of VS Code, click on **Terminal** ➡️ **New Terminal** (or press ``Ctrl + ` `` on Windows / Mac).
2. A terminal panel will open at the bottom of your VS Code window.

### Step 3: Run the App!
1. In the terminal, type the following command to start the development server:
   ```bash
   npm run dev
   ```
2. Press **Enter**.
3. You will see output resembling:
   ```
     VITE v8.1.4  ready in 150 ms

     ➜  Local:   http://localhost:5173/
     ➜  Network: use --host to expose
     ➜  press h + enter to show help
   ```
4. Hold the `Cmd` key (on Mac) or `Ctrl` key (on Windows) and click the **http://localhost:5173/** link, or type it into your browser.
5. The application is now running live!

---

## 🔑 Getting Your Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Log in with your Google account.
3. Click on the **Get API Key** button in the dashboard.
4. Click **Create API Key** ➡️ Select "Create API Key in new project".
5. Copy the generated key.
6. Open your React email assistant website, click on the **Settings** tab on the left sidebar, paste the key into the input field, and click **Save API Key**.

---

## 📁 Project Code Files Explained

Here is an overview of the key files in your React app:

*   📄 **`index.html`**: Sets up the basic HTML page skeleton, page title, and imports the Google Fonts (`Outfit` and `Plus Jakarta Sans`) for premium typography.
*   📄 **`src/main.jsx`**: The entry point of the React app that mounts the main component onto the HTML page.
*   ⚛️ **`src/App.jsx`**: The main React component containing the entire state logic and user interface:
    *   *State variables*: Keeps track of the current tab (`activeTab`), input email (`emailInput`), generated reply (`generatedReply`), loading indicators (`isLoading`), saved templates (`savedReplies`), history logs (`history`), search terms, and toasts.
    *   *Effect Hooks (`useEffect`)*: Automatically serializes the history and saved replies arrays to JSON and stores them in the browser's `localStorage` (simulating database collections).
    *   *API Client*: Contains the asynchronous `fetch` logic that interacts with the Google Gemini API endpoint using the `gemini-2.5-flash` model.
*   🎨 **`src/index.css`**: The stylesheet. Defines layout properties, custom variables, glassmorphic card parameters (`backdrop-filter`), flexbox grids, keyframe animations, scrollbars, and media queries for responsive layouts.

---

## 🎓 Quick Guide for Class Review & Grading

Here is how the project meets your class objectives:

1.  **AI API Integration**: Implemented in `App.jsx` in the `handleGenerateReply` function using standard JavaScript `fetch` calling the Gemini API model.
2.  **Prompt Engineering**: We structured custom prompts dynamically according to the user's selected tone:
    *   *Formal*: Requests a professional, traditional greeting and sign-off.
    *   *Friendly*: Asks for a warm, conversational, colleague-like response.
    *   *Concise*: Instructs the model to limit output to 3-4 direct sentences without fluff.
    *   *Persuasive*: Highlights value propositions and requests a clear Call to Action (CTA).
3.  **State Management**: React states (`useState`) manage active views, input text, output text, loading spinner visibility, database arrays, search terms, and modals.
4.  **Loading States**: The `isLoading` state is set to `true` while the fetch request is active. It shows an animated CSS spinner, disables the generate button, and displays helper tips.
5.  **Database Collections**: Simulated with local browser collections:
    *   `Email History` contains elements with fields: `originalEmail`, `generatedReply`, `tone`, `date`.
    *   `Saved Templates` contains elements with fields: `subject`, `replyContent`, `tone`, `date`.
