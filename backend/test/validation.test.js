const test = require("node:test");
const assert = require("node:assert/strict");
const { parseAlunoId, validateAluno } = require("../src/validation");

test("validateAluno trims valid fields before returning them", () => {
  const result = validateAluno({
    nome: "  Ana Silva ",
    matricula: "  2026001 ",
    curso: " Computação ",
    turma: " A ",
  });

  assert.deepEqual(result.errors, {});
  assert.deepEqual(result.value, {
    nome: "Ana Silva",
    matricula: "2026001",
    curso: "Computação",
    turma: "A",
  });
});

test("validateAluno rejects missing values and values above field limits", () => {
  const result = validateAluno({
    nome: " ",
    matricula: "1".repeat(31),
    curso: "Computação",
    turma: 7,
  });

  assert.equal(result.errors.nome, "Nome é obrigatório.");
  assert.match(result.errors.matricula, /no máximo 30/);
  assert.equal(result.errors.turma, "Turma é obrigatório.");
});

test("validateAluno rejects a non-object body", () => {
  assert.deepEqual(validateAluno([]).errors, {
    body: "Envie os dados do aluno em um objeto JSON.",
  });
});

test("parseAlunoId accepts only positive safe integers", () => {
  assert.equal(parseAlunoId("12"), 12);
  assert.equal(parseAlunoId("0"), null);
  assert.equal(parseAlunoId("1.2"), null);
  assert.equal(parseAlunoId("9007199254740992"), null);
});
