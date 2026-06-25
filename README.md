# SecureClick - Verify Before You Click

SecureClick is a link reputation analysis and phishing detection platform that verifies URLs in real-time. It analyzes SSL safety, registers domain age, and computes fuzzy brand impersonation distances to generate a threat risk index score.

---

## Folder Structure

The project is simplified and split into three core folders:
1. **[backend/](file:///C:/Users/test9/OneDrive/Desktop/Secure%20Click/backend/)**: Contains our single-file FastAPI server (`main.py`), local SQLite tables, threat scanners, and unit tests (`tests.py`).
2. **[frontend/](file:///C:/Users/test9/OneDrive/Desktop/Secure%20Click/frontend/)**: A responsive dark-themed Next.js 15 dashboard featuring glassmorphism cards.
3. **[extension/](file:///C:/Users/test9/OneDrive/Desktop/Secure%20Click/extension/)**: Chrome Extension (Manifest V3) for real-time background URL security checks and notifications.

---

## Tech Stack

- **Backend**: Python, FastAPI, SQLAlchemy, SQLite, PyJWT.
- **Frontend**: Next.js 15, React, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion.
- **Extension**: Chrome Extension (HTML, CSS, JS).

---

## How to Run the Project

### 1. Run via VS Code Tasks (Recommended)
This project includes pre-configured VS Code tasks to start both servers concurrently:
1. Open the project folder in VS Code.
2. In the top menu, select **Terminal** > **Run Task...**.
3. Choose **Start Project (Backend + Frontend)**.
This will open two terminal windows inside VS Code and run both the FastAPI backend and Next.js frontend automatically!

### 2. Manual Terminal Setup
If you prefer running them manually in the terminal:
* **Backend**:
  ```bash
  cd backend
  python main.py
  ```
* **Frontend**:
  ```bash
  cd frontend
  npm run dev
  ```
  Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Setup the Chrome Extension
- Open Google Chrome and go to `chrome://extensions/`.
- Turn on **Developer mode** in the top right.
- Click **Load unpacked** in the top left and select the `extension` folder.

---

## Running Automated Tests

To verify domain scanners and fuzzy brand calculations, run:
```bash
cd backend
python tests.py
```
