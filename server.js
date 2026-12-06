const express = require('express');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// 1. LIRE tous les articles (GET)
app.get('/articles', (req, res) => {
  db.query('SELECT * FROM articles', (err, resultats) => {
    if (err) return res.status(500).json({ erreur: err.message });
    res.json(resultats);
  });
});

// 2. AJOUTER un article (POST)
app.post('/articles', (req, res) => {
  const { titre, prix } = req.body;
  if (!titre || !prix) {
    return res.status(400).json({ erreur: 'Le titre et le prix sont obligatoires.' });
  }

  const sql = 'INSERT INTO articles (titre, prix) VALUES (?, ?)';
  db.query(sql, [titre, prix], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message });
    res.status(201).json({
      message: 'Article ajouté !',
      id: result.insertId,
      titre,
      prix
    });
  });
});

// 3. MODIFIER un article existant (PUT)
app.put('/articles/:id', (req, res) => {
  const { id } = req.params;
  const { titre, prix } = req.body;

  if (!titre || !prix) {
    return res.status(400).json({ erreur: 'Le nouveau titre et le nouveau prix sont obligatoires.' });
  }

  const sql = 'UPDATE articles SET titre = ?, prix = ? WHERE id = ?';
  db.query(sql, [titre, prix, id], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ erreur: 'Article introuvable avec cet ID.' });
    }
    res.json({ message: `Article #${id} mis à jour !`, id, titre, prix });
  });
});

// 4. SUPPRIMER un article (DELETE)
app.delete('/articles/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM articles WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ erreur: err.message });
    if (result.affectedRows === 0) {
      return res.status(404).json({ erreur: 'Article introuvable avec cet ID.' });
    }
    res.json({ message: `Article #${id} supprimé avec succès !` });
  });
});

app.listen(3000, () => {
  console.log('Serveur CRUD prêt sur http://localhost:3000');
});
