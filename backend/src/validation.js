const fields = {
  nome: { label: "Nome", maxLength: 120 },
  matricula: { label: "Matrícula", maxLength: 30 },
  curso: { label: "Curso", maxLength: 120 },
  turma: { label: "Turma", maxLength: 60 },
};

function validateAluno(input) {
  const errors = {};
  const value = {};

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {
      value,
      errors: { body: "Envie os dados do aluno em um objeto JSON." },
    };
  }

  for (const [field, { label, maxLength }] of Object.entries(fields)) {
    const rawValue = input[field];

    if (typeof rawValue !== "string" || rawValue.trim().length === 0) {
      errors[field] = `${label} é obrigatório.`;
      continue;
    }

    const trimmedValue = rawValue.trim();
    if (trimmedValue.length > maxLength) {
      errors[field] = `${label} deve ter no máximo ${maxLength} caracteres.`;
      continue;
    }

    value[field] = trimmedValue;
  }

  return { value, errors };
}

function parseAlunoId(rawId) {
  if (!/^[1-9]\d*$/.test(rawId)) {
    return null;
  }

  const id = Number(rawId);
  return Number.isSafeInteger(id) ? id : null;
}

module.exports = { validateAluno, parseAlunoId };
