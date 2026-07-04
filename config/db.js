const { Sequelize } = require("sequelize");

/**
 * Konfigurasi koneksi database.
 *
 * Mendukung 2 skenario:
 * 1. Lokal (XAMPP) -> pakai DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT dari .env
 * 2. Railway -> Railway MySQL plugin menyediakan variabel:
 *      MYSQL_URL (connection string lengkap), atau
 *      MYSQLHOST, MYSQLUSER, MYSQLPASSWORD, MYSQLDATABASE, MYSQLPORT
 *
 * Kode di bawah otomatis mendeteksi mana yang tersedia, jadi tidak perlu
 * ubah kode lagi saat pindah dari lokal ke Railway (atau sebaliknya).
 */

let sequelize;

const connectionUrl =
  process.env.MYSQL_URL ||
  process.env.DATABASE_URL ||
  process.env.MYSQL_PUBLIC_URL;

if (connectionUrl) {
  // Railway (atau provider lain) yang menyediakan connection string lengkap
  sequelize = new Sequelize(connectionUrl, {
    dialect: "mysql",
    logging: false,
    dialectOptions: {
      // Railway MySQL biasanya tidak butuh SSL, tapi opsi ini aman untuk
      // provider lain yang mewajibkan SSL (mis. PlanetScale).
      ...(process.env.DB_SSL === "true"
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {}),
    },
  });
} else {
  // Fallback: variabel individual (Railway MYSQL* atau lokal DB_*)
  const DB_NAME = process.env.DB_NAME || process.env.MYSQLDATABASE;
  const DB_USER = process.env.DB_USER || process.env.MYSQLUSER;
  const DB_PASSWORD = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD;
  const DB_HOST = process.env.DB_HOST || process.env.MYSQLHOST || "127.0.0.1";
  const DB_PORT = process.env.DB_PORT || process.env.MYSQLPORT || 3306;

  sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: "mysql",
    logging: false,
  });
}

module.exports = { sequelize };
