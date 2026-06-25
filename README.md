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

### 1. Setup the Backend API
Navigate to the backend directory, install requirements, and start uvicorn:
```bash
cd backend
pip install -r requirements.txt
python main.py
```
*Note: The SQLite database file `secureclick.db` will be automatically created on startup.*

### 2. Setup the Next.js Frontend
Navigate to the frontend directory, install npm packages, and run the developer server:
```bash
cd frontend
npm install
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
