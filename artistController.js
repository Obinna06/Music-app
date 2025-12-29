const db = require('../db');

exports.getAllArtists = async (req, res) => {
  try {
    const [artists] = await db.query(`
      SELECT a.*, 
        COUNT(DISTINCT al.id) AS album_count,
        COUNT(DISTINCT s.id) AS song_count
      FROM artists a
      LEFT JOIN albums al ON al.artist_id = a.id
      LEFT JOIN songs s ON s.artist_id = a.id
      GROUP BY a.id
    `);
    res.json(artists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getArtistById = async (req, res) => {
  try {
    const [artist] = await db.query('SELECT * FROM artists WHERE id = ?', [req.params.id]);
    if (!artist.length) return res.status(404).json({ error: 'Artist not found' });
    res.json(artist[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createArtist = async (req, res) => {
  const { name, genre, monthly_listeners } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });

  try {
    const [result] = await db.query(
      'INSERT INTO artists (name, genre, monthly_listeners) VALUES (?, ?, ?)',
      [name, genre, monthly_listeners || 0]
    );
    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateArtist = async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE artists SET name = ?, genre = ?, monthly_listeners = ? WHERE id = ?',
      [req.body.name, req.body.genre, req.body.monthly_listeners, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Artist not found' });
    }
    res.json({ message: 'Artist updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteArtist = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM artists WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Artist not found' });
    }
    res.json({ message: 'Artist deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};