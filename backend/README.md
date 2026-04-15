# PrimeTrade API Backend

Scalable REST API with Authentication & Role-Based Access for PrimeTrade.ai.

## Architecture & Scalability Note

This platform is designed with scalability in mind using the following principles:

1. **Modular MVC Pattern**: The codebase is split into `routes`, `controllers`, `models`, and `middleware` to make adding new entities straightforward without polluting existing code.
2. **Stateless Authentication**: Uses JWT (Access + Refresh tokens) allowing API servers to scale horizontally because sessions are not stored in memory.
3. **Database Indexing**: MongoDB collections (`Users`, `Tasks`) are indexed on frequently queried fields (`email`, `status`, `owner`, `createdAt`) for rapid lookups even with millions of documents.
4. **Rate Limiting & Security**: Implemented API limits (100req/15m) and stricter limits on auth routes to prevent brute-force attacks. `helmet` and `cors` secure the HTTP headers.
5. **Future Readiness**: 
   - Uses `/api/v1` versioning so newer API iterations won't break existing mobile apps or frontends.
   - Built to easily containerize via Docker.
   - Can integrate Redis for caching frequent non-mutating queries (like fetching active products/stats).
   - Structured so that it can be cleanly fragmented into Microservices (e.g., an independent Auth Service and Task Service).

## Tech Stack
- **Node.js + Express**
- **MongoDB** via Mongoose
- **JWT** (JSON Web Tokens)
- **bcryptjs** (Password hashing)
- **Swagger JSDoc/UI** (Documentation)

## Setup Instructions

1. **Install Dependencies**
   \`\`\`bash
   npm install
   \`\`\`

2. **Environment Configuration**
   Copy `.env.example` to `.env` and adjust the MongoDB connection string if necessary:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

3. **Start the Server**
   \`\`\`bash
   # Development (with nodemon)
   npm run dev
   
   # Production
   npm start
   \`\`\`

4. **API Documentation**
   Once running, access Swagger docs at:
   \`http://localhost:5000/api/v1/docs\`
