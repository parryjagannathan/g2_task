const DB = require("knex")({
  client: "pg",
  connection: {
    host: process.env.PGHOST || "localhost",
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "",
    database: process.env.PGDATABASE || "g2_client",
    port: process.env.PGPORT || 5432,
  },
  pool: { min: 0, max: 15 },
});
module.exports = { DB };