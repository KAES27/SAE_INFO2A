import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db/db.js";

const COOKIE_OPTIONS = {
  httpOnly: true,                                      // invisible pour document.cookie (anti-XSS)
  sameSite: 'strict',                                     // protège contre CSRF
  secure: process.env.NODE_ENV === 'production',       // HTTPS obligatoire en prod
  maxAge: 60 * 60 * 1000,                              // 1 heure en millisecondes
};

// POST /auth/register — Créer un compte
export const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password || password.length < 8) {
      return res.status(400).json({ error: 'Champs invalides (mot de passe : 8 caractères min.)' });
    }

    // 1. Hacher le mot de passe avec un sel automatique (coût 12)
    const passwordHash = await bcrypt.hash(password, 12);

    // 2. Insérer en base (le rôle par défaut est 'user')
    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING user_id, username, email, role, created_at`,
      [username.trim(), email.trim().toLowerCase(), passwordHash]
    );

    const user = rows[0];

    // 3. Générer le JWT et le poser dans un cookie HttpOnly
    const token = jwt.sign(
      { id: user.user_id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, COOKIE_OPTIONS).status(201).json({ user });
  } catch (err) {
    // Code PostgreSQL 23505 = violation de contrainte UNIQUE (email ou username déjà pris)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Nom d’utilisateur ou e-mail déjà utilisé' });
    }
    next(err);
  }
};

// POST /auth/login — Se connecter
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {} ;
    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail et mot de passe requis' });
    }

    const { rows } = await pool.query(
      'SELECT user_id, username, email, password_hash, role FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    const user = rows[0];

    // Message identique si l'e-mail n'existe pas ou si le mot de passe est faux (évite l'énumération)
    const motDePasseValide = user && (await bcrypt.compare(password, user.password_hash));
    if (!motDePasseValide) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const token = jwt.sign(
      { id: user.user_id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, COOKIE_OPTIONS).json({
      user: { id: user.user_id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// POST /auth/logout — Déconnexion
export const logout = (req, res) => {
  res.clearCookie('token', COOKIE_OPTIONS).status(204).end();
};

// GET /auth/me — Savoir qui est connecté
export const me = (req, res) => {
  res.json({ user: req.user });
};