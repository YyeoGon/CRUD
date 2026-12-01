const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../src/app");

function createMemoryPool() {
  const alunos = [];
  let nextId = 1;

  function ensureUniqueMatricula(matricula, currentId) {
    if (alunos.some((aluno) => aluno.matricula === matricula && aluno.id !== currentId)) {
      const error = new Error("Duplicate entry");
      error.code = "ER_DUP_ENTRY";
      throw error;
    }
  }

  return {
    async query() {
      return [[...alunos].sort((a, b) => a.nome.localeCompare(b.nome)), []];
    },
    async execute(sql, values) {
      if (sql.startsWith("INSERT INTO alunos")) {
        const [nome, matricula, curso, turma] = values;
        ensureUniqueMatricula(matricula);
        const aluno = { id: nextId++, nome, matricula, curso, turma };
        alunos.push(aluno);
        return [{ insertId: aluno.id }, []];
      }

      if (sql.startsWith("UPDATE alunos")) {
        const [nome, matricula, curso, turma, id] = values;
        const aluno = alunos.find((entry) => entry.id === id);
        if (aluno) {
          ensureUniqueMatricula(matricula, id);
          Object.assign(aluno, { nome, matricula, curso, turma });
        }
        return [{ affectedRows: aluno ? 1 : 0 }, []];
      }

      if (sql.startsWith("DELETE FROM alunos")) {
        const [id] = values;
        const index = alunos.findIndex((aluno) => aluno.id === id);
        if (index === -1) return [{ affectedRows: 0 }, []];
        alunos.splice(index, 1);
        return [{ affectedRows: 1 }, []];
      }

      if (sql.startsWith("SELECT")) {
        const [id] = values;
        return [alunos.filter((aluno) => aluno.id === id), []];
      }

      throw new Error(`Consulta inesperada no teste: ${sql}`);
    },
  };
}

test("alunos API supports create, list, update, conflict and delete", async (t) => {
  const server = createApp(createMemoryPool()).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  const send = (path, method, body) => fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const aluno = {
    nome: "Ana Silva",
    matricula: "2026001",
    curso: "Computação",
    turma: "2A",
  };

  const invalid = await send("/alunos", "POST", { ...aluno, nome: "" });
  assert.equal(invalid.status, 400);

  const created = await send("/alunos", "POST", aluno);
  assert.equal(created.status, 201);
  const createdAluno = await created.json();
  assert.equal(createdAluno.nome, aluno.nome);

  const list = await send("/alunos", "GET");
  assert.deepEqual((await list.json()).map(({ matricula }) => matricula), [aluno.matricula]);

  const updated = await send(`/alunos/${createdAluno.id}`, "PUT", {
    ...aluno,
    nome: "Ana Souza",
  });
  assert.equal((await updated.json()).nome, "Ana Souza");

  const duplicate = await send("/alunos", "POST", aluno);
  assert.equal(duplicate.status, 409);

  const removed = await send(`/alunos/${createdAluno.id}`, "DELETE");
  assert.equal(removed.status, 204);
  const missing = await send(`/alunos/${createdAluno.id}`, "GET");
  assert.equal(missing.status, 404);
});
