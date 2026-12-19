# How to Run Kairo

## Prerequisites
- Node.js (v20.12+ or v24+)
- MongoDB URI (Atlas or local)

---

## 1. Clone the repository

```bash
git clone <your-github-repo-url>
cd Todo
```

---

## 2. Run Backend

```bash
cd backend
npm install
```

Create `.env` from `.env.example`:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env`:

```env
JWT_SECRET_KEY=your_secret_key_here
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/Todo
```

Start the backend:

```bash
npm run dev
```

---

## 3. Run Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
