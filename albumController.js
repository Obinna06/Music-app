const db = require('../db');

exports.getAllAlbums = async (req, res) => {
  try {
    const [albums] = await db.query(`
      SELECT a.*, ar.name as artist_name,
      COUNT(s.id) as song_count
      FROM albums a
      LEFT JOIN artists ar ON a.artist_id = ar.id
      LEFT JOIN songs s ON s.album_id = a.id
      GROUP BY a.id
      ORDER BY a.name ASC
    `);
    res.json(albums);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createAlbum = async (req, res) => {
  const { name, year, artist_id } = req.body;
  if (!name || !artist_id) return res.status(400).json({ error: 'Name and artist ID are required' });

  try {
    const [result] = await db.query(
      'INSERT INTO albums (name, year, artist_id) VALUES (?, ?, ?)',
      [name, year || null, artist_id]
    );
    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateAlbum = async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE albums SET name = ?, year = ?, artist_id = ? WHERE id = ?',
      [req.body.name, req.body.year, req.body.artist_id, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Album not found' });
    }
    res.json({ message: 'Album updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteAlbum = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM albums WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Album not found' });
    }
    res.json({ message: 'Album deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};