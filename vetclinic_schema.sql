CREATE DATABASE vetclinic;

// novo query tool

CREATE TABLE tb_usuarios (
  id_usuario SERIAL PRIMARY KEY,
  usuario VARCHAR(50) UNIQUE NOT NULL,
  senha VARCHAR(50) NOT NULL
);

INSERT INTO tb_usuarios (usuario, senha) VALUES ('admin', 'admin');

CREATE TABLE clientes (
    id_cliente SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco VARCHAR(200)
);

CREATE TABLE animais (
    id_animal SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especie VARCHAR(50) NOT NULL,
    raca VARCHAR(50),
    idade INT,
    id_cliente INT NOT NULL,
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente) ON DELETE CASCADE
);

CREATE TABLE veterinarios (
    id_veterinario SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    crmv VARCHAR(20) UNIQUE NOT NULL,
    especialidade VARCHAR(100)
);

CREATE TABLE consultas (
    id_consulta SERIAL PRIMARY KEY,
    data_consulta DATE NOT NULL,
    hora_consulta TIME NOT NULL,
    id_animal INT NOT NULL,
    id_veterinario INT NOT NULL,
    observacoes TEXT,
    FOREIGN KEY (id_animal) REFERENCES animais(id_animal) ON DELETE CASCADE,
    FOREIGN KEY (id_veterinario) REFERENCES veterinarios(id_veterinario) ON DELETE CASCADE
);

CREATE TABLE tratamentos (
    id_tratamento SERIAL PRIMARY KEY,
    descricao TEXT NOT NULL,
    data_inicio DATE,
    data_fim DATE,
    id_consulta INT NOT NULL,
    FOREIGN KEY (id_consulta) REFERENCES consultas(id_consulta) ON DELETE CASCADE
);

INSERT INTO clientes (nome, telefone, email, endereco)
VALUES 
('Ana Souza', '(11) 99999-1234', 'ana.souza@email.com', 'Rua das Flores, 123'),
('Carlos Lima', '(11) 98888-4321', 'carlos.lima@email.com', 'Av. Central, 456');

INSERT INTO animais (nome, especie, raca, idade, id_cliente)
VALUES 
('Rex', 'Cachorro', 'Labrador', 5, 1),
('Mimi', 'Gato', 'Siamês', 3, 2);

INSERT INTO veterinarios (nome, crmv, especialidade)
VALUES 
('Dr. João Pereira', 'SP12345', 'Clínico Geral'),
('Dra. Maria Oliveira', 'SP67890', 'Cirurgia Animal');

INSERT INTO consultas (data_consulta, hora_consulta, id_animal, id_veterinario, observacoes)
VALUES 
('2025-11-10', '10:00', 1, 1, 'Consulta de rotina, tudo normal.'),
('2025-11-11', '14:30', 2, 2, 'Gato com sintomas de alergia.');

INSERT INTO tratamentos (descricao, data_inicio, data_fim, id_consulta)
VALUES 
('Aplicação de antipulgas', '2025-11-10', '2025-11-10', 1),
('Tratamento antialérgico', '2025-11-11', NULL, 2);
