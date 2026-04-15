# PrimeTrade AI - Backend Developer Intern Assignment

This is the complete submission for the PrimeTrade AI Backend Developer Intern assignment.

## Overview
This repository contains a fully-featured, production-ready Full-Stack application that demonstrates:
1. **Scalable Backend:** Node.js, Express, MongoDB
2. **Premium Frontend:** React.js, Vite, Glassmorphism UI
3. **Security & Authentication:** JWT, Password Hashing, RBAC
4. **Documentation:** OpenAPI (Swagger)

## Folder Structure
- `/backend`: The Node.js Express server
- `/frontend`: The React.js Vite frontend

## Quick Start

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Running locally or a MongoDB Atlas connection string)

### 2. Backend Setup
\`\`\`bash
cd backend
npm install
\`\`\`
Modify \`backend/.env\` with your MongoDB connection string if it differs from the default \`mongodb://localhost:27017/primetrade_db\`.
\`\`\`bash
npm run dev
\`\`\`
> **API Docs**: View the Swagger API documentation at [http://localhost:5000/api/v1/docs](http://localhost:5000/api/v1/docs)

### 3. Frontend Setup
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
> **UI**: Access the premium web dashboard at [http://localhost:5173](http://localhost:5173)

## Security & Architecture Details
Please view \`backend/README.md\` for in-depth details on how the system is designed for massive scalability, rate limiting, and robust JWT refresh-token implementation.

---
*Developed by 43ner for PrimeTrade.ai*
