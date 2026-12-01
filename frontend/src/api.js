const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3001/api")
  .replace(/\/+$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || "Não foi possível concluir a operação.");
    error.details = data.details;
    throw error;
  }

  return data;
}

export function listarAlunos() {
  return request("/alunos");
}

export function criarAluno(aluno) {
  return request("/alunos", {
    method: "POST",
    body: JSON.stringify(aluno),
  });
}

export function atualizarAluno(id, aluno) {
  return request(`/alunos/${id}`, {
    method: "PUT",
    body: JSON.stringify(aluno),
  });
}

export function excluirAluno(id) {
  return request(`/alunos/${id}`, { method: "DELETE" });
}
