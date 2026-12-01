# Seila — CRUD de alunos

Aplicação web para cadastrar, consultar, editar e excluir alunos. O projeto usa React e Vite no frontend, Node.js/Express na API e MySQL para persistência.

## Requisitos

- Node.js 20.11 ou superior e npm
- MySQL 8.0 ou compatível

## Configuração local

1. Crie o banco e a tabela executando [`database/schema.sql`](./database/schema.sql) no MySQL.
2. Copie `.env.example` para `.env` e ajuste as credenciais e configurações para o seu ambiente.
3. Na raiz do projeto, instale as dependências:

   ```bash
   npm install
   ```

4. Inicie a API e o frontend em modo de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Acesse <http://localhost:5173>. A API fica disponível em <http://localhost:3001/api>.

## Funcionalidades

- Cadastro, listagem, edição e exclusão de alunos.
- Campos obrigatórios: nome, matrícula, curso e turma.
- Validação no frontend e na API; matrícula única no banco.
- Mensagens de erro e estados de carregamento na interface.
- API REST em `/api/alunos` e verificação de saúde em `/api/health`.

## API

| Método | Endpoint | Resultado |
| --- | --- | --- |
| `GET` | `/api/alunos` | Lista os alunos |
| `GET` | `/api/alunos/:id` | Retorna um aluno |
| `POST` | `/api/alunos` | Cadastra um aluno |
| `PUT` | `/api/alunos/:id` | Atualiza um aluno |
| `DELETE` | `/api/alunos/:id` | Exclui um aluno |
| `GET` | `/api/health` | Confirma que a API está disponível |

As operações de escrita recebem um JSON com `nome`, `matricula`, `curso` e `turma`. A API retorna `400` para dados inválidos, `404` quando o aluno não existe e `409` quando a matrícula já está cadastrada.

## Comandos

```bash
npm run dev                 # API e frontend em desenvolvimento
npm run build               # build de produção do frontend
npm test                    # testes de validação da API
npm start --workspace server # inicia a API
```

Para produção, configure as variáveis de ambiente no provedor de hospedagem, execute `npm run build` e sirva `client/dist` com um host estático. Publique a API separadamente e configure `VITE_API_URL` com a URL pública dela. O banco deve estar acessível para a API e inicializado com o esquema SQL.

## Estrutura

```text
client/       Interface React e configuração Vite
server/       API Express, validação e testes
database/     Esquema MySQL
.env.example  Modelo de configuração local
```

## Publicação no GitHub

Não publique o arquivo `.env` nem credenciais. O `.gitignore` exclui arquivos de ambiente, dependências e saídas de build; mantenha `.env.example` atualizado apenas com valores de exemplo.
