const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/cineterror';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const tituloSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  tipo: { type: String, enum: ['Filme', 'Série'], required: true },
  ano: { type: Number, required: true },
  nota: { type: Number, min: 0, max: 10, required: true },
  sinopse: { type: String, required: true, trim: true },
  capa: { type: String, default: '' },
  criadoEm: { type: Date, default: Date.now }
});

const Titulo = mongoose.model('Titulo', tituloSchema);

const dadosIniciais = [
  {
    nome: 'Drácula de Bram Stoker',
    tipo: 'Filme',
    ano: 1992,
    nota: 8.5,
    sinopse: 'Um jovem advogado viaja até a Transilvânia para fechar negócios com um conde misterioso que carrega uma maldição secular.',
    capa: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Coraline e o Mundo Secreto',
    tipo: 'Filme',
    ano: 2009,
    nota: 8.8,
    sinopse: 'Ao atravessar uma porta escondida em sua nova casa, Coraline descobre uma versão sombria e perigosa de sua própria realidade.',
    capa: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'A Maldição da Residência Hill',
    tipo: 'Série',
    ano: 2018,
    nota: 9.2,
    sinopse: 'Irmãos que cresceram na casa mais assombrada do país precisam enfrentar os traumas do passado quando uma tragédia os reúne novamente.',
    capa: 'https://images.unsplash.com/photo-1505635552518-3448ff116af3?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Hereditário',
    tipo: 'Filme',
    ano: 2018,
    nota: 8.4,
    sinopse: 'Após a morte da matriarca, uma família começa a desvendar segredos aterrorizantes sobre sua própria linhagem.',
    capa: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=600&q=80'
  },
  {
    nome: 'Missa da Meia-Noite',
    tipo: 'Série',
    ano: 2021,
    nota: 8.6,
    sinopse: 'A chegada de um jovem padre carismático traz milagres inexplicáveis e presságios sombrios a uma comunidade isolada em uma ilha.',
    capa: 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?auto=format&fit=crop&w=600&q=80'
  }
];

async function popularBancoSeVazio() {
  const total = await Titulo.countDocuments();
  if (total === 0) {
    await Titulo.insertMany(dadosIniciais);
  }
}

async function conectarMongo() {
  try {
    await mongoose.connect(MONGO_URI);
    await popularBancoSeVazio();
    console.log('Conectado ao MongoDB');
  } catch (err) {
    console.error('Erro ao conectar no MongoDB, tentando novamente em 3s...');
    setTimeout(conectarMongo, 3000);
  }
}

app.get('/api/titulos', async (req, res) => {
  try {
    const { tipo, busca } = req.query;
    const filtro = {};

    if (tipo && ['Filme', 'Série'].includes(tipo)) {
      filtro.tipo = tipo;
    }

    if (busca) {
      filtro.$or = [
        { nome: { $regex: busca, $options: 'i' } },
        { sinopse: { $regex: busca, $options: 'i' } }
      ];
    }

    const titulos = await Titulo.find(filtro).sort({ criadoEm: -1 });
    res.json(titulos);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar títulos' });
  }
});

app.post('/api/titulos', async (req, res) => {
  try {
    const { nome, tipo, ano, nota, sinopse, capa } = req.body;
    const novoTitulo = await Titulo.create({
      nome,
      tipo,
      ano: Number(ano),
      nota: Number(nota),
      sinopse,
      capa: capa || ''
    });
    res.status(201).json(novoTitulo);
  } catch (err) {
    res.status(400).json({ erro: 'Dados inválidos para cadastro' });
  }
});

app.delete('/api/titulos/:id', async (req, res) => {
  try {
    const removido = await Titulo.findByIdAndDelete(req.params.id);
    if (!removido) {
      return res.status(404).json({ erro: 'Título não encontrado' });
    }
    res.json({ mensagem: 'Título removido com sucesso' });
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao remover título' });
  }
});

conectarMongo();

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});