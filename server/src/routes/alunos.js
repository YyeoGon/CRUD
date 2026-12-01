const express = require("express");
const { AppError } = require("../errors");
const { asyncHandler } = require("../async-handler");
const { parseAlunoId, validateAluno } = require("../validation");

const alunoColumns = "id, nome, matricula, curso, turma, criado_em, atualizado_em";

function getIdOrThrow(rawId) {
  const id = parseAlunoId(rawId);
  if (id === null) {
    throw new AppError("ID inválido.", 400);
  }
  return id;
}

function getAlunoOrThrow(body) {
  const { value, errors } = validateAluno(body);
  if (Object.keys(errors).length > 0) {
    throw new AppError("Revise os dados informados.", 400, errors);
  }
  return value;
}

module.exports = (pool) => {
  const router = express.Router();

  router.get(
    "/",
    asyncHandler(async (_req, res) => {
      const [rows] = await pool.query(
        `SELECT ${alunoColumns} FROM alunos ORDER BY nome ASC, id ASC`,
      );
      res.json(rows);
    }),
  );

  router.get(
    "/:id",
    asyncHandler(async (req, res) => {
      const id = getIdOrThrow(req.params.id);
      const [rows] = await pool.execute(
        `SELECT ${alunoColumns} FROM alunos WHERE id = ?`,
        [id],
      );

      if (rows.length === 0) {
        throw new AppError("Aluno não encontrado.", 404);
      }

      res.json(rows[0]);
    }),
  );

  router.post(
    "/",
    asyncHandler(async (req, res) => {
      const aluno = getAlunoOrThrow(req.body);
      const [result] = await pool.execute(
        "INSERT INTO alunos (nome, matricula, curso, turma) VALUES (?, ?, ?, ?)",
        [aluno.nome, aluno.matricula, aluno.curso, aluno.turma],
      );
      const [rows] = await pool.execute(
        `SELECT ${alunoColumns} FROM alunos WHERE id = ?`,
        [result.insertId],
      );

      res.status(201).json(rows[0]);
    }),
  );

  router.put(
    "/:id",
    asyncHandler(async (req, res) => {
      const id = getIdOrThrow(req.params.id);
      const aluno = getAlunoOrThrow(req.body);

      await pool.execute(
        "UPDATE alunos SET nome = ?, matricula = ?, curso = ?, turma = ? WHERE id = ?",
        [aluno.nome, aluno.matricula, aluno.curso, aluno.turma, id],
      );
      const [rows] = await pool.execute(
        `SELECT ${alunoColumns} FROM alunos WHERE id = ?`,
        [id],
      );

      if (rows.length === 0) {
        throw new AppError("Aluno não encontrado.", 404);
      }

      res.json(rows[0]);
    }),
  );

  router.delete(
    "/:id",
    asyncHandler(async (req, res) => {
      const id = getIdOrThrow(req.params.id);
      const [result] = await pool.execute("DELETE FROM alunos WHERE id = ?", [id]);

      if (result.affectedRows === 0) {
        throw new AppError("Aluno não encontrado.", 404);
      }

      res.status(204).end();
    }),
  );

  return router;
};
