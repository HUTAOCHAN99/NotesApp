const db = require('../config/database');

const getAllNotes = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM notes ORDER BY tanggal_dibuat DESC');
        res.json({
            success: true,
            data: rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

const getNoteById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM notes WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }
        
        res.json({
            success: true,
            data: rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

// Create new note
const createNote = async (req, res) => {
    try {
        const { judul, isi, warna, icon } = req.body;
        
        if (!judul || !isi) {
            return res.status(400).json({
                success: false,
                message: 'Judul dan isi harus diisi'
            });
        }
        
        const [result] = await db.query(
            'INSERT INTO notes (judul, isi, warna, icon, tanggal_dibuat) VALUES (?, ?, ?, ?, NOW())',
            [judul, isi, warna || '#fff9c4', icon || 'fas fa-star']
        );
        
        const [newNote] = await db.query('SELECT * FROM notes WHERE id = ?', [result.insertId]);
        
        res.status(201).json({
            success: true,
            data: newNote[0],
            message: 'Catatan berhasil ditambahkan'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

// Update note
const updateNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul, isi, warna, icon } = req.body;
        
        if (!judul || !isi) {
            return res.status(400).json({
                success: false,
                message: 'Judul dan isi harus diisi'
            });
        }
        
        const [result] = await db.query(
            'UPDATE notes SET judul = ?, isi = ?, warna = ?, icon = ? WHERE id = ?',
            [judul, isi, warna, icon, id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }
        
        const [updatedNote] = await db.query('SELECT * FROM notes WHERE id = ?', [id]);
        
        res.json({
            success: true,
            data: updatedNote[0],
            message: 'Catatan berhasil diupdate'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

// Delete note
const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [result] = await db.query('DELETE FROM notes WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Note not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Catatan berhasil dihapus'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
};

module.exports = {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote
};