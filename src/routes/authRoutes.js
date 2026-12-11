import rateLimit from "express-rate-limit";
import express from "express";
import { register, login, logout, me } from "../controllers/authController.js";
import { auth } from "../middlewares/auth.js";

const router = express.Router();

// Limite anti-bruteforce : max 10 tentatives toutes les 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Trop de tentatives, réessayez dans 15 minutes' },
});

router.post('/register', register);
router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', auth, me);

export default router;