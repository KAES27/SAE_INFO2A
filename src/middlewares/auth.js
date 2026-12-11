import jwt from "jsonwebtoken";

export const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

  if (!token) {
    return res
      .set('WWW-Authenticate', 'Bearer realm="football-api"')
      .status(401)
      .json({ error: 'Jeton manquant' });
  }

  jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }, (err, user) => {
    if (err) {
      return res
        .set('WWW-Authenticate', 'Bearer realm="football-api", error="invalid_token"')
        .status(401)
        .json({ error: 'Jeton invalide ou expiré' });
    }
    req.user = user; // { id, username, role, iat, exp }
    next();
  });
};

export const seulement = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ error: 'Réservé au rôle ' + role });
  }
  next();
};

