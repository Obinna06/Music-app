const db = require('../db');

exports.getAllSongs = async (req, res) => {
  try {
    const [songs] = await db.query(`
      SELECT s.*, 
      ar.name as artist_name,
      al.name as album_name
      FROM songs s
      LEFT JOIN artists ar ON s.artist_id = ar.id
      LEFT JOIN albums al ON s.album_id = al.id
    `);
    res.json(songs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSongById = async (req, res) => {
  try {
    const [song] = await db.query('SELECT * FROM songs WHERE id = ?', [req.params.id]);
    if (!song.length) return res.status(404).json({ error: 'Song not found' });
    res.json(song[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createSong = async (req, res) => {
  const { title, artist_id, album_id } = req.body;
  if (!title || !artist_id) return res.status(400).json({ error: 'Title and artist ID are required' });

  try {
    const [result] = await db.query(
      'INSERT INTO songs (title, artist_id, album_id) VALUES (?, ?, ?)',
      [title, artist_id, album_id || null]
    );
    res.status(201).json({ id: result.insertId, ...req.body });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateSong = async (req, res) => {
  try {
    const [result] = await db.query(
      'UPDATE songs SET title = ?, artist_id = ?, album_id = ? WHERE id = ?',
      [req.body.title, req.body.artist_id, req.body.album_id, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Song not found' });
    }
    res.json({ message: 'Song updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteSong = async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM songs WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Song not found' });
    }
    res.json({ message: 'Song deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};