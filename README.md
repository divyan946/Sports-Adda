# Apex Pitch Group - Multi-Sport OS

Enterprise Athletic Management Platform for live scoring, team rosters, tournament brackets, UPI payouts, and digital accreditation passes.

---

## 🚀 How to Run in VS Code (Quick Start)

If you are opening this project in **Visual Studio Code**, follow these steps:

### Prerequisites
- **Node.js** (v18.0.0 or higher, v20+ recommended). Check with:
  ```bash
  node -v
  ```
- **npm** (comes bundled with Node.js)

---

### Step-by-Step Instructions

#### 1. Open the Project in VS Code
Open VS Code, click **File > Open Folder...**, and select the root folder of this project (where `package.json` is located).

#### 2. Open the Integrated Terminal
In VS Code, press **`Ctrl + ~`** (Windows/Linux) or **`Cmd + ~`** (Mac), or click **Terminal > New Terminal** from the top menu.

#### 3. Install Dependencies
Run the following command in the terminal:
```bash
npm install
```
*(Note: If you use Bun or pnpm, you can also run `bun install` or `pnpm install`)*

#### 4. Start the Local Development Server
Run:
```bash
npm run dev
```

#### 5. Open in Your Browser
Once the terminal displays:
```
  VITE v6.x.x  ready in ... ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://<ip>:3000/
```
Open **[http://localhost:3000](http://localhost:3000)** in Chrome, Edge, Safari, or your preferred browser!

---

## ⚠️ Common Reasons It Wasn't Working in VS Code & Fixes

### 1. "I clicked 'Go Live' / 'Open with Live Server' and got a blank page or warning card"
- **Why**: Browsers cannot execute raw `.tsx` files directly. Live Server only serves static compiled files.
- **Recommended Fix**: Run `npm run dev` in the terminal and open `http://localhost:3000` (or press **F5** in VS Code).
- **To use "Go Live" (Live Server)**: Run `npm run build` once in your terminal (or press `Ctrl+Shift+B` / `Cmd+Shift+B` to run **Build for Go Live**). This workspace sets `"liveServer.settings.root": "/dist"` and uses relative `./` asset paths, so clicking **Go Live** will serve the compiled app cleanly (re-run `npm run build` after making code changes).

### 2. "Cannot find module 'react' or TypeScript red squiggles in VS Code"
- **Why**: Dependencies had not been installed yet, or `@types/react` was missing.
- **Fix**: Run `npm install`. The project now includes `@types/react` and `@types/react-dom` in `package.json`. Also, in VS Code press `Ctrl+Shift+P` (or `Cmd+Shift+P`), type **TypeScript: Restart TS Server**, and press Enter.

### 3. "Port 3000 is already in use"
- **Why**: Another application (like another local server) is using port 3000.
- **Fix**: Either close the application running on port 3000, or edit `package.json`:
  ```json
  "dev": "vite"
  ```
  Vite will then automatically pick an available port (e.g. `http://localhost:5173`).

### 4. "PowerShell: File cannot be loaded because running scripts is disabled" (Windows)
- **Why**: Windows PowerShell execution policy blocks running npm scripts by default.
- **Fix**: Open Windows Terminal or PowerShell as Administrator and run:
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
  Or switch your default terminal in VS Code to **Command Prompt (cmd)** or **Git Bash**.

---

## 🍃 MongoDB Database Setup (Optional)

The backend (`server.ts` + `server/models.ts`) uses **Express + Mongoose (MongoDB)**. If `MONGODB_URI` is not set, the app runs smoothly using offline browser `localStorage` fallback.

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Set your connection string inside `.env`:
   - **Local MongoDB:** `MONGODB_URI=mongodb://127.0.0.1:27017/apex_pitch_group`
   - **MongoDB Atlas (Free Cloud Cluster):** `MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/apex_pitch_group`
3. Run `npm run dev` — you will see `MongoDB connected: apex_pitch_group` in the terminal, and **Academic Hub**, **IoT Telemetry** time-series packets, and **RFID gate scans** will persist directly to MongoDB.

---

## 🛠️ Available Scripts

- `npm run dev` - Starts the Express + Vite full-stack dev server on port 3000 (`tsx server.ts`).
- `npm start` - Starts the production Node server (`node server.ts`, run `npm run build` first).
- `npm run build` - Builds the optimized production static files into the `dist/` directory.
- `npm run preview` - Previews the production build locally.
- `npm run lint` - Runs TypeScript type checking (`tsc --noEmit`).
