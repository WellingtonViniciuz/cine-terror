# 🎬 CineTerror — Catálogo de Filmes e Séries de Terror

![Status](https://img.shields.io/badge/status-concluído-brightgreen)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)

O **CineTerror** é uma aplicação web full-stack desenvolvida para catalogar, filtrar, buscar, cadastrar e gerenciar filmes e séries do gênero terror. O projeto combina um front-end leve em HTML, CSS e JavaScript puro com um back-end em Node.js integrado ao banco de dados **MongoDB**, tudo orquestrado via **Docker** para garantir execução rápida e padronizada em qualquer ambiente.

---

## 📋 Índice

1. [Tecnologias Utilizadas](#-tecnologias-utilizadas)
2. [Estrutura do Projeto](#-estrutura-do-projeto)
3. [MongoDB no Projeto: Onde, Como e Por Quê](#-mongodb-no-projeto-onde-como-e-por-quê)
4. [Como Rodar o Projeto](#-como-rodar-o-projeto)
5. [Endpoints da API](#-endpoints-da-api)
6. [Comandos Úteis do Docker](#-comandos-úteis-do-docker)

---

## 🚀 Tecnologias Utilizadas

### Front-end
* **HTML5:** Estrutura semântica da página, formulário modal de cadastro e organização dos cards.
* **CSS3:** Estilização responsiva com tema escuro (*dark mode*), Flexbox, CSS Grid e transições suaves.
* **JavaScript (Vanilla ES6+):** Consumo da API via `Fetch API`, manipulação dinâmica do DOM, filtros por categoria e busca em tempo real.

### Back-end
* **Node.js (v20):** Ambiente de execução JavaScript no servidor.
* **Express.js:** Framework web responsável por servir os arquivos estáticos e expor as rotas da API REST.
* **Mongoose:** Biblioteca ODM (*Object Data Modeling*) utilizada para modelar os dados e comunicar a aplicação com o MongoDB.

### Banco de Dados e Infraestrutura
* **MongoDB (v7):** Banco de dados NoSQL orientado a documentos para armazenamento persistente do catálogo.
* **Docker & Docker Compose:** Conteinerização da aplicação e do banco de dados, eliminando a necessidade de instalar dependências localmente.

---

## 📁 Estrutura do Projeto

```text
cine-terror/
├── docker-compose.yml    # Orquestração dos containers (App + MongoDB) e volumes
├── Dockerfile            # Receita de build da imagem Node.js da aplicação
├── package.json          # Dependências e scripts do projeto
├── server.js             # Servidor Express, conexão com MongoDB e rotas da API
└── public/               # Arquivos estáticos do Front-end
    ├── index.html        # Interface principal e modal de cadastro
    ├── style.css         # Folha de estilos (tema escuro)
    └── script.js         # Lógica de interface e integração com a API
```

---

## 🍃 MongoDB no Projeto: Onde, Como e Por Quê

### 1. Onde o MongoDB foi usado?
* **Infraestrutura (`docker-compose.yml`):** Definido como um serviço dedicado (`mongo`) utilizando a imagem oficial `mongo:7`, exposto na porta padrão `27017` e conectado a um volume nomeado (`mongo_data`) para persistência dos dados.
* **Back-end (`server.js`):** Conectado à aplicação através da variável de ambiente `MONGO_URI` (`mongodb://mongo:27017/cineterror`) usando o driver **Mongoose**.

### 2. Como o MongoDB foi usado?
* **Modelagem de Dados (Schema):** Foi criado um `tituloSchema` definindo a estrutura de cada documento da coleção `titulos` com validações nativas:
  * `nome` (String, obrigatório)
  * `tipo` (String, enum restrito a `'Filme'` ou `'Série'`)
  * `ano` (Number, obrigatório)
  * `nota` (Number, entre 0 e 10)
  * `sinopse` (String, obrigatório)
  * `capa` (String, URL opcional)
  * `criadoEm` (Date, preenchido automaticamente)
* **Seed Automático (Carga Inicial):** Ao iniciar o servidor, a função `popularBancoSeVazio()` verifica se a coleção está vazia (`countDocuments() === 0`). Caso esteja, insere automaticamente 5 títulos clássicos de terror para que o site já abra populado.
* **Operações CRUD e Consultas:**
  * **Leitura e Filtros (`GET`):** Utiliza `Titulo.find(filtro).sort({ criadoEm: -1 })`, aplicando filtros exatos por tipo e busca textual case-insensitive com `$regex` e `$or` no nome e na sinopse.
  * **Criação (`POST`):** Utiliza `Titulo.create()` para validar e salvar novos filmes/séries enviados pelo formulário.
  * **Exclusão (`DELETE`):** Utiliza `Titulo.findByIdAndDelete()` para remover documentos pelo `_id` único gerado pelo MongoDB.
* **Persistência com Volumes:** Graças ao volume `mongo_data:/data/db`, os filmes cadastrados não são perdidos mesmo que os containers sejam reiniciados ou recriados.

### 3. Por que o MongoDB foi escolhido?
* **Integração Nativa com JavaScript (JSON/BSON):** O MongoDB armazena dados em formato BSON (semelhante a JSON). Como o front-end e o back-end utilizam JavaScript, os dados trafegam de ponta a ponta sem necessidade de conversões complexas ou mapeamentos relacionais pesados.
* **Flexibilidade de Esquema:** Catálogos de entretenimento evoluem com frequência (ex.: adicionar futuramente elenco, diretor, plataformas de streaming ou avaliações de usuários). O modelo de documentos permite expandir a estrutura sem migrações rígidas de tabelas.
* **Agilidade no Desenvolvimento:** Combinado ao Mongoose, permite criar validações, consultas dinâmicas e prototipagem rápida com poucas linhas de código.

---

## ⚙️ Como Rodar o Projeto

### Pré-requisitos
Certifique-se de ter instalados em sua máquina:
* [Docker](https://www.docker.com/get-started)
* [Docker Compose](https://docs.docker.com/compose/install/) (já incluso no Docker Desktop)

> **Nota:** Não é necessário instalar Node.js nem MongoDB na sua máquina local.

### Passo a Passo

1. **Acesse a pasta do projeto:**
   ```bash
   cd cine-terror
   ```

2. **Construa e inicie os containers:**
   ```bash
   docker compose up --build -d
   ```

3. **Acompanhe os logs para confirmar a conexão com o MongoDB (opcional):**
   ```bash
   docker compose logs -f app
   ```
   Você deverá ver as mensagens:
   ```text
   Servidor rodando na porta 3000
   Conectado ao MongoDB
   ```

4. **Acesse a aplicação no navegador:**
   Abra o endereço abaixo no seu navegador preferido:
   ```text
   http://localhost:3000
   ```

---

## 🔌 Endpoints da API

A aplicação disponibiliza uma API REST interna consumida pelo front-end:

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/titulos` | Lista todos os títulos. Aceita os query params `?tipo=Filme` (ou `Série`) e `?busca=termo`. |
| `POST` | `/api/titulos` | Cadastra um novo filme ou série no MongoDB. |
| `DELETE` | `/api/titulos/:id` | Remove um título específico pelo seu `_id`. |

---

## 🐳 Comandos Úteis do Docker

* **Parar os containers mantendo os dados salvos no banco:**
  ```bash
  docker compose down
  ```

* **Parar os containers e apagar todos os dados do MongoDB (reset completo):**
  ```bash
  docker compose down -v
  ```

* **Verificar o status dos containers em execução:**
  ```bash
  docker compose ps
  ```