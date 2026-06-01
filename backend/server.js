const express = require("express");
const cors = require("cors");
const mysql = require("./mysql");
const Log = require("./mongo");

const app = express();
app.use(cors());
app.use(express.json());

// Daftar konser (mysql)

// 1. GET: Mengambil semua daftar konser
app.get("/api/konser", (req, res) => {
  mysql.query("SELECT * FROM konser", (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// 2. POST: Tambah konser baru ke MySQL + Catat LOG ke MongoDB
app.post("/api/konser", (req, res) => {
  const { nama_konser, harga_tiket } = req.body;
  const query = "INSERT INTO konser (nama_konser, harga_tiket) VALUES (?, ?)";
  
  mysql.query(query, [nama_konser, harga_tiket], async (err, result) => {
    if (err) return res.status(500).json(err);
    
    //  Otomatis mencatat log ke MongoDB
    try {
      await Log.create({ message: `Admin menambahkan konser baru: ${nama_konser} (Rp${harga_tiket})` });
    } catch (logErr) {
      console.log("Gagal mencatat log ke MongoDB:", logErr);
    }

    res.json({ id: result.insertId, nama_konser, harga_tiket });
  });
});

// Pemesanan tiket (mysql)

// 3. POST: Transaksi pemesanan tiket
app.post("/api/pesan-tiket", (req, res) => {
  const { nama_pembeli, nama_konser, jumlah_tiket, total_bayar } = req.body;
  const sql = "INSERT INTO pesanan_tiket (nama_pembeli, nama_konser, jumlah_tiket, total_bayar) VALUES (?, ?, ?, ?)";
  
  mysql.query(sql, [nama_pembeli, nama_konser, jumlah_tiket, total_bayar], async (err, result) => {
    if (err) return res.status(500).json(err);

    // Otomatis mencatat log transaksi ke MongoDB
    try {
      await Log.create({ 
        message: `Pesanan Sukses! ${nama_pembeli} memesan ${jumlah_tiket} tiket ${nama_konser}. Total Bayar: Rp${total_bayar}` 
      });
    } catch (logErr) {
      console.log("Gagal mencatat log ke MongoDB:", logErr);
    }

    res.json({ message: "Pemesanan tiket berhasil dicatat!" });
  });
});

// Riwayat log (mongodb)

// 4. GET: Mengambil catatan log aktivitas dari MongoDB
app.get("/api/logs", async (req, res) => {
  try {
    const logs = await Log.find().sort({ time: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json(err);
  }
});

app.listen(5000, () => {
  console.log("Backend Server running on http://localhost:5000");
});