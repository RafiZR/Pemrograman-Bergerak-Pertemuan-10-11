const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Koneksi Database MySQL (Laragon)
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_kampus'
});

// Test Koneksi
db.connect((err) => {
  if (err) {
    console.error('❌ Koneksi database gagal:', err);
    throw err;
  }
  console.log('✅ Backend terkoneksi ke MySQL Laragon!');
});

// ==================== API ENDPOINTS ====================

// 1. READ - Ambil semua data mahasiswa
app.get('/api/mahasiswa', (req, res) => {
  const query = 'SELECT * FROM mahasiswa ORDER BY id DESC';
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error SELECT:', err);
      return res.status(500).json({ error: 'Gagal mengambil data' });
    }
    res.json(results);
  });
});

// 2. CREATE - Tambah data mahasiswa baru
app.post('/api/mahasiswa', (req, res) => {
  const { nim, nama, jurusan, jenis_kelamin } = req.body;
  
  // Validasi input
  if (!nim || !nama || !jurusan || !jenis_kelamin) {
    return res.status(400).json({ 
      error: 'Semua field harus diisi (NIM, Nama, Jurusan, Jenis Kelamin)' 
    });
  }

  // Validasi jenis kelamin
  if (jenis_kelamin !== 'L' && jenis_kelamin !== 'P') {
    return res.status(400).json({ 
      error: 'Jenis kelamin harus L atau P' 
    });
  }

  // ✅ Cek apakah NIM sudah ada (Validasi Unique)
  const checkQuery = 'SELECT nim FROM mahasiswa WHERE nim = ?';
  
  db.query(checkQuery, [nim], (err, results) => {
    if (err) {
      console.error('Error checking NIM:', err);
      return res.status(500).json({ error: 'Gagal validasi NIM' });
    }

    // Jika NIM sudah ada
    if (results.length > 0) {
      return res.status(409).json({ 
        error: `NIM ${nim} sudah terdaftar!`,
        code: 'DUPLICATE_NIM'
      });
    }

    // Jika NIM belum ada, lanjutkan insert
    const insertQuery = 'INSERT INTO mahasiswa (nim, nama, jurusan, jenis_kelamin) VALUES (?, ?, ?, ?)';
    
    db.query(insertQuery, [nim, nama, jurusan, jenis_kelamin], (err, result) => {
      if (err) {
        console.error('Error INSERT:', err);
        
        // Handle MySQL duplicate error (extra safety)
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ 
            error: `NIM ${nim} sudah terdaftar!`,
            code: 'DUPLICATE_NIM'
          });
        }
        
        return res.status(500).json({ error: 'Gagal menambah data' });
      }
      
      res.json({ 
        message: 'Data berhasil ditambahkan', 
        id: result.insertId 
      });
    });
  });
});

// 3. UPDATE - Edit data mahasiswa berdasarkan ID
app.put('/api/mahasiswa/:id', (req, res) => {
  const id = req.params.id;
  const { nim, nama, jurusan, jenis_kelamin } = req.body;
  
  // Validasi input
  if (!nim || !nama || !jurusan || !jenis_kelamin) {
    return res.status(400).json({ 
      error: 'Semua field harus diisi' 
    });
  }

  // Validasi jenis kelamin
  if (jenis_kelamin !== 'L' && jenis_kelamin !== 'P') {
    return res.status(400).json({ 
      error: 'Jenis kelamin harus L atau P' 
    });
  }

  // ✅ Cek apakah NIM sudah digunakan oleh mahasiswa lain
  const checkQuery = 'SELECT id FROM mahasiswa WHERE nim = ? AND id != ?';
  
  db.query(checkQuery, [nim, id], (err, results) => {
    if (err) {
      console.error('Error checking NIM:', err);
      return res.status(500).json({ error: 'Gagal validasi NIM' });
    }

    // Jika NIM sudah digunakan mahasiswa lain
    if (results.length > 0) {
      return res.status(409).json({ 
        error: `NIM ${nim} sudah digunakan mahasiswa lain!`,
        code: 'DUPLICATE_NIM'
      });
    }

    // Lanjutkan update
    const updateQuery = 'UPDATE mahasiswa SET nim=?, nama=?, jurusan=?, jenis_kelamin=? WHERE id=?';
    
    db.query(updateQuery, [nim, nama, jurusan, jenis_kelamin, id], (err, result) => {
      if (err) {
        console.error('Error UPDATE:', err);
        
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(409).json({ 
            error: `NIM ${nim} sudah digunakan mahasiswa lain!`,
            code: 'DUPLICATE_NIM'
          });
        }
        
        return res.status(500).json({ error: 'Gagal update data' });
      }
      
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Data tidak ditemukan' });
      }
      
      res.json({ message: 'Data berhasil diupdate' });
    });
  });
});

// 4. DELETE - Hapus data mahasiswa berdasarkan ID
app.delete('/api/mahasiswa/:id', (req, res) => {
  const id = req.params.id;
  const query = 'DELETE FROM mahasiswa WHERE id=?';
  
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error DELETE:', err);
      return res.status(500).json({ error: 'Gagal menghapus data' });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Data tidak ditemukan' });
    }
    
    res.json({ message: 'Data berhasil dihapus' });
  });
});

// 5. GET BY ID - Ambil data mahasiswa berdasarkan ID
app.get('/api/mahasiswa/:id', (req, res) => {
  const id = req.params.id;
  const query = 'SELECT * FROM mahasiswa WHERE id=?';
  
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error SELECT BY ID:', err);
      return res.status(500).json({ error: 'Gagal mengambil data' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Data tidak ditemukan' });
    }
    
    res.json(results[0]);
  });
});

// Server Start
app.listen(PORT, () => {
  console.log(`🚀 Server CRUD aktif di http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/mahasiswa`);
});