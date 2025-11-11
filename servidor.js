import express from "express";
import session from "express-session";
import cors from "cors";
import pool from "./conexao.js";
import path from "path";

import { fileURLToPath } from "url";
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use(
  session({
    secret: "chave-secreta-muito-segura-mude-isso", // É bom mudar para algo mais seguro
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // Em produção, use true com HTTPS
  })
);

// Pasta pública (acesso livre)
app.use("/publico", express.static(path.join(__dirname, "publico")));

// Middleware de verificação de login
function verificarLogin(req, res, next) {
  if (req.session.logado) {
    next();
  } else {
    // Se for uma requisição de API, retorna 401
    if (req.path.startsWith("/api/")) {
      return res.status(401).json({ error: "Acesso não autorizado" });
    }
    // Se for uma tentativa de acesso à página, redireciona para o login
    res.redirect("/publico/index.html");
  }
}

// Pasta privada (requer login)
app.use(
  "/privado",
  verificarLogin, // Aplica o middleware aqui
  express.static(path.join(__dirname, "privado"))
);

// Definir a Página inicial
app.get("/", (req, res) => {
  res.redirect("/publico/index.html");
});

// Endpoint de logout
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/publico/index.html");
  });
});

// Endpoint de login
app.post("/login", async (req, res) => {
  const { usuario, senha } = req.body;
  try {
    const results = await pool.query(
      "SELECT * FROM tb_usuarios WHERE usuario=$1 AND senha=$2", // Em produção, use HASH de senha!
      [usuario, senha]
    );

    if (results.rows.length > 0) {
      req.session.logado = true;
      req.session.usuario = results.rows[0].usuario; // Salva o nome do usuário na sessão
      res.redirect("/privado/area.html");
    } else {
      res.redirect("/publico/index.html?erro=1");
    }
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ error: "Erro ao consultar o banco de dados"+error });
  }
});

// --- API RESTful para Gerenciamento da Clínica ---
// Todos os endpoints abaixo de /api/ são protegidos
app.use("/api", verificarLogin);

// CRUD Clientes
app.get("/api/clientes", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM clientes ORDER BY nome");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar clientes" });
  }
});

app.post("/api/clientes", async (req, res) => {
  const { nome, telefone, email, endereco } = req.body;
  try {
    const { rows } = await pool.query(
      "INSERT INTO clientes (nome, telefone, email, endereco) VALUES ($1, $2, $3, $4) RETURNING *",
      [nome, telefone, email, endereco]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao adicionar cliente" });
  }
});

// CRUD Veterinários
app.get("/api/veterinarios", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM veterinarios ORDER BY nome"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar veterinários" });
  }
});

app.post("/api/veterinarios", async (req, res) => {
  const { nome, crmv, especialidade } = req.body;
  try {
    const { rows } = await pool.query(
      "INSERT INTO veterinarios (nome, crmv, especialidade) VALUES ($1, $2, $3) RETURNING *",
      [nome, crmv, especialidade]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao adicionar veterinário" });
  }
});

// CRUD Animais (com info do cliente)
app.get("/api/animais", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT a.*, c.nome as nome_cliente 
      FROM animais a
      JOIN clientes c ON a.id_cliente = c.id_cliente
      ORDER BY a.nome`);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar animais" });
  }
});

app.post("/api/animais", async (req, res) => {
  const { nome, especie, raca, idade, id_cliente } = req.body;
  try {
    const { rows } = await pool.query(
      "INSERT INTO animais (nome, especie, raca, idade, id_cliente) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [nome, especie, raca, idade, id_cliente]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao adicionar animal" });
  }
});

// CRUD Consultas (com joins)
app.get("/api/consultas", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT c.id_consulta, c.data_consulta, c.hora_consulta, c.observacoes,a.nome as nome_animal, v.nome as nome_veterinario
      FROM consultas c
      JOIN animais a ON c.id_animal = a.id_animal
      JOIN veterinarios v ON c.id_veterinario = v.id_veterinario
      ORDER BY c.data_consulta DESC, c.hora_consulta DESC`);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao buscar consultas" });
  }
});

app.post("/api/consultas", async (req, res) => {
  const { data_consulta, hora_consulta, id_animal, id_veterinario, observacoes } =
    req.body;
  try {
    const { rows } = await pool.query(
      "INSERT INTO consultas (data_consulta, hora_consulta, id_animal, id_veterinario, observacoes) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [data_consulta, hora_consulta, id_animal, id_veterinario, observacoes]
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erro ao agendar consulta" });
  }
});

// Endpoint para dados dos formulários (dropdowns)
app.get("/api/dados-formularios", async (req, res) => {
  try {
    const [clientes, veterinarios, animais] = await Promise.all([
      pool.query("SELECT id_cliente, nome FROM clientes ORDER BY nome"),
      pool.query(
        "SELECT id_veterinario, nome FROM veterinarios ORDER BY nome"
      ),
      pool.query("SELECT id_animal, nome FROM animais ORDER BY nome"),
    ]);

    res.json({
      clientes: clientes.rows,
      veterinarios: veterinarios.rows,
      animais: animais.rows,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Erro ao buscar dados para os formulários" });
  }
});

// --- Fim da API ---

app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
})