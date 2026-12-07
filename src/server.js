import app from "./app.js";
import sequelize from "./db/sequelize.js";

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("Connexion PostgreSQL (Sequelize) reussie.");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Impossible de se connecter a PostgreSQL :", error.message);
    process.exit(1);
  }
}

startServer();