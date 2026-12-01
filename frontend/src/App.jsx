import { useCallback, useEffect, useState } from "react";
import {
  atualizarAluno,
  criarAluno,
  excluirAluno,
  listarAlunos,
} from "./api.js";

const emptyForm = {
  nome: "",
  matricula: "",
  curso: "",
  turma: "",
};

const fields = [
  { name: "nome", label: "Nome completo", placeholder: "Ex.: Ana Silva", maxLength: 120 },
  { name: "matricula", label: "Matrícula", placeholder: "Ex.: 2026001", maxLength: 30 },
  { name: "curso", label: "Curso", placeholder: "Ex.: Ciência da Computação", maxLength: 120 },
  { name: "turma", label: "Turma", placeholder: "Ex.: 2A", maxLength: 60 },
];

export default function App() {
  const [alunos, setAlunos] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAlunos = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAlunos(await listarAlunos());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlunos();
  }, [loadAlunos]);

  function resetForm() {
    setForm(emptyForm);
    setEditId(null);
  }

  function startEditing(aluno) {
    setForm({
      nome: aluno.nome,
      matricula: aluno.matricula,
      curso: aluno.curso,
      turma: aluno.turma,
    });
    setEditId(aluno.id);
    setError("");
    setSuccess("");
    document.getElementById("form-aluno")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editId === null) {
        await criarAluno(form);
        setSuccess("Aluno cadastrado com sucesso.");
      } else {
        await atualizarAluno(editId, form);
        setSuccess("Dados do aluno atualizados.");
      }
      resetForm();
      await loadAlunos();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(aluno) {
    const confirmed = window.confirm(`Deseja excluir o cadastro de ${aluno.nome}?`);
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      await excluirAluno(aluno.id);
      if (editId === aluno.id) resetForm();
      setSuccess("Aluno excluído com sucesso.");
      await loadAlunos();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Seila, início">
          <span className="brand-mark" aria-hidden="true">S</span>
          <span>seila<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-label">GESTÃO ACADÊMICA</span>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">PAINEL DE CONTROLE</p>
          <h1>Alunos</h1>
          <p className="intro-copy">Gerencie os cadastros da sua instituição em um só lugar.</p>
        </div>
        <div className="student-count" aria-live="polite">
          <span className="count-number">{alunos.length}</span>
          <span className="count-label">alunos cadastrados</span>
        </div>
      </section>

      <div className="content-grid">
        <section className="panel form-panel" id="form-aluno">
          <div className="panel-heading">
            <div className="heading-icon" aria-hidden="true">{editId === null ? "+" : "✎"}</div>
            <div>
              <h2>{editId === null ? "Novo aluno" : "Editar aluno"}</h2>
              <p>{editId === null ? "Preencha os dados para cadastrar." : "Atualize os dados do cadastro."}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {fields.map((field) => (
              <label className="field" key={field.name}>
                <span>{field.label}</span>
                <input
                  autoComplete="off"
                  maxLength={field.maxLength}
                  name={field.name}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  required
                  value={form[field.name]}
                />
              </label>
            ))}

            <div className="form-actions">
              <button className="primary-button" disabled={saving} type="submit">
                {saving ? "Salvando..." : editId === null ? "Cadastrar aluno" : "Salvar alterações"}
              </button>
              {editId !== null && (
                <button className="text-button" onClick={resetForm} type="button">
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel list-panel">
          <div className="list-heading">
            <div>
              <p className="eyebrow">CADASTROS</p>
              <h2>Todos os alunos</h2>
            </div>
            <button
              aria-label="Atualizar lista de alunos"
              className="refresh-button"
              onClick={loadAlunos}
              title="Atualizar lista"
              type="button"
            >
              ↻
            </button>
          </div>

          {error && <div className="notice error-notice" role="alert">{error}</div>}
          {success && <div className="notice success-notice" role="status">{success}</div>}

          {loading ? (
            <div className="empty-state"><span className="spinner" />Carregando alunos...</div>
          ) : alunos.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">◎</span>
              <strong>Nenhum aluno por aqui</strong>
              <span>Use o formulário para fazer o primeiro cadastro.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ALUNO</th>
                    <th>MATRÍCULA</th>
                    <th>CURSO</th>
                    <th>TURMA</th>
                    <th><span className="visually-hidden">Ações</span></th>
                  </tr>
                </thead>
                <tbody>
                  {alunos.map((aluno) => (
                    <tr key={aluno.id}>
                      <td data-label="Aluno">
                        <span className="student-avatar" aria-hidden="true">
                          {aluno.nome.trim().charAt(0).toUpperCase()}
                        </span>
                        <strong>{aluno.nome}</strong>
                      </td>
                      <td data-label="Matrícula">{aluno.matricula}</td>
                      <td data-label="Curso">{aluno.curso}</td>
                      <td data-label="Turma"><span className="class-tag">{aluno.turma}</span></td>
                      <td className="actions-cell" data-label="Ações">
                        <button
                          aria-label={`Editar ${aluno.nome}`}
                          className="icon-button edit-button"
                          onClick={() => startEditing(aluno)}
                          title="Editar aluno"
                          type="button"
                        >
                          Editar
                        </button>
                        <button
                          aria-label={`Excluir ${aluno.nome}`}
                          className="icon-button delete-button"
                          onClick={() => handleDelete(aluno)}
                          title="Excluir aluno"
                          type="button"
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <footer>Seila <span>·</span> Gestão de alunos</footer>
    </main>
  );
}
