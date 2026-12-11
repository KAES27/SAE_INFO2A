import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";

import teamsRoutes from "./routes/teamsRoutes.js";
import standingsRoute from "./routes/standingsRoutes.js";
import competitionsRoutes from "./routes/competitionsRoutes.js";
import matchesRoutes from "./routes/matchesRoutes.js";
import topscorersRoutes from "./routes/topscorersRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 1. Sécurité des en-têtes HTTP
app.use(helmet());

// 2. CORS : autoriser l'envoi/réception de cookies (credentials: true)
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// 3. Lecture du JSON et des cookies
app.use(express.json());
app.use(cookieParser());

// 4. Dossier public/ pour tester auth.html
app.use(express.static(path.join(__dirname, "../public")));

// 5. Routes de l'API
app.use(authRoutes);          // expose /auth/register, /auth/login, /auth/logout, /auth/me
app.use(teamsRoutes);
app.use(standingsRoute);
app.use(competitionsRoutes);
app.use(matchesRoutes);
app.use(topscorersRoutes);

export default app;