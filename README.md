# CyberGuard — Full-Stack Cybersecurity Dashboard

A starter full-stack SaaS-style cybersecurity platform with:
- React + Vite + Tailwind CSS frontend
- Node.js + Express backend
- MongoDB + Mongoose
- JWT authentication
- URL risk checker (heuristic demo, not a malware verdict)
- Password strength analyzer (runs in browser; passwords are not sent to the API)
- Website security-header checker
- Scan history

## Requirements
- Node.js 20+
- MongoDB local instance or MongoDB Atlas connection string

## 1. Start the backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Set `MONGODB_URI` and a long random `JWT_SECRET` in `backend/.env`.

## 2. Start the frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Important security notes
This is an educational starter project, not a production security scanner. URL checks use transparent heuristics and may produce false positives/negatives. Website header checks make a server-side HTTP request to the submitted URL; for production, add strict SSRF protections, DNS/IP validation, allowlists or a dedicated isolated scanning service, timeouts, and abuse controls. Never expose secrets in frontend environment variables. Use HTTPS and a managed secret store in production.
