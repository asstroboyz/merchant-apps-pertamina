const express = require("express");
const { exec } = require("child_process");
const bodyParser = require("body-parser");
const cors = require("cors");  

const app = express();
const PORT = 4000;

// izinkan semua origin (sementara)
app.use(cors());
app.use(bodyParser.json());

app.post("/api/run", (req, res) => {
  const niks = req.body.niks;
  if (!niks || niks.length === 0) {
    return res.status(400).send("❌ Tidak ada NIK dipilih");
  }

  exec(`node run/run.js ${JSON.stringify(niks)}`, (err, stdout, stderr) => {
  if (err) {
    console.error(err);
    return res.status(500).send("❌ Error jalankan Playwright");
  }
  console.log(stdout);
  res.send(`✅ Playwright sukses untuk ${niks.length} pelanggan`);
});

});

app.listen(PORT, () => {
  console.log(`🚀 Backend running at http://localhost:${PORT}`);
});
