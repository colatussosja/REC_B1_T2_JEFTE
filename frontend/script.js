const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    quantidade INTEGER NOT NULL,
    data TEXT NOT NULL
  )`);
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => res.render('index'));

app.get('/produtos', (req, res) => {
  db.all('SELECT * FROM produtos ORDER BY id DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: 'db' });
    res.json(rows);
  });
});

app.post('/produtos', (req, res) => {
  const { nome, preco, quantidade, data } = req.body;
  db.run(
    'INSERT INTO produtos (nome,preco,quantidade,data) VALUES (?,?,?,?)',
    [nome, Number(preco), Number(quantidade), data],
    function (err) {
      if (err) return res.status(500).json({ error: 'db' });
      res.status(201).json({ id: this.lastID });
    }
  );
});

app.listen(3000, () => console.log('✔ Servidor: http://localhost:3000'));
