const path = require("node:path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const pool = require("./database");
const { createApp } = require("./app");

const port = Number(process.env.PORT || 3001);
const app = createApp(pool);

async function start() {
  await pool.query("SELECT 1");
  app.listen(port, () => {
    console.log(`API Seila disponível na porta ${port}.`);
  });
}

start().catch(async (error) => {
  console.error("Não foi possível iniciar a API:", error);
  await pool.end();
  process.exitCode = 1;
});
