import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

/**
 * Instance Sequelize partagee pour l'ensemble des modeles de l'application.
 * Supporte soit DATABASE_URL (deploiement), soit les variables DB_* (local).
 */
const commonOptions = {
  dialect: "postgres",
  logging: false,
  define: {
    // Les tables existantes n'ont pas toutes createdAt/updatedAt par defaut.
    timestamps: false,
  },
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, commonOptions)
  : new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        ...commonOptions,
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT) || 5432,
      }
    );

export default sequelize;
