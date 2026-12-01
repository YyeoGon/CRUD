const cors = require("cors");
const express = require("express");
const { AppError } = require("./errors");
const createAlunosRouter = require("./routes/alunos");

function createApp(pool) {
  const app = express();
  const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError("Origem não autorizada.", 403));
      },
    }),
  );
  app.use(express.json({ limit: "20kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/alunos", createAlunosRouter(pool));

  app.use((_req, _res, next) => {
    next(new AppError("Rota não encontrada.", 404));
  });

  app.use((error, _req, res, _next) => {
    if (error.code === "ER_DUP_ENTRY") {
      res.status(409).json({ error: "Esta matrícula já está cadastrada." });
      return;
    }

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
      res.status(400).json({ error: "O corpo da requisição não contém JSON válido." });
      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({ error: "O corpo da requisição excede o limite permitido." });
      return;
    }

    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
      console.error(error);
    }

    res.status(statusCode).json({
      error: statusCode >= 500 ? "Erro interno do servidor." : error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  });

  return app;
}

module.exports = { createApp };
