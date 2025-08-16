const { chromium } = require("playwright");

(async () => {
  const niks = process.argv.slice(2); // array dari CLI
  console.log("NIK yang diproses:", niks);

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // 1. Login sekali
  await page.goto("https://subsiditepatlpg.mypertamina.id/merchant-login", { waitUntil: "networkidle" });
  await page.fill("#mantine-r0", "-");
  await page.fill("#mantine-r1", "-");
  await page.click("button[type='submit']");
  await page.waitForNavigation({ waitUntil: "networkidle" });

  const berhasil = [];
  const gagal = [];

  // 2. Loop semua NIK
  for (const nik of niks) {
    try {
      console.log("▶️ Proses NIK:", nik);

      // isi NIK
      await page.waitForSelector('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', { timeout: 7000 });
      await page.fill('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', nik);

      // cek NIK
      await page.waitForSelector('button[data-testid="btnCheckNik"]', { timeout: 5000 });
      await page.click('button[data-testid="btnCheckNik"]');

      // tunggu modal
      await page.waitForSelector('h3:has-text("NIK Terdaftar")', { timeout: 7000 });

      // pilih kategori
      await page.click('label:has(input[data-testid="radio-Rumah Tangga"])', { force: true });
      await page.click('label:has(input[data-testid="radio-Petani Sasaran"])', { force: true });

      // validasi
      const isChecked = await page.$eval(
        'input[data-testid="radio-Petani Sasaran"]',
        el => el.checked
      );
      console.log('🎯 Status:', isChecked ? '✅ Aktif' : '❌ Belum aktif');

      // transaksi
      await page.click('button[data-testid="btnContinueTrx"]');
      await page.waitForSelector('button[data-testid="actionIcon2"]', { timeout: 5000 });
      await page.click('button[data-testid="actionIcon2"]');
      await page.click('button[data-testid="btnCheckOrder"]');
      await page.click('button[data-testid="btnPay"]');

      console.log(`✅ Transaksi sukses untuk NIK ${nik}`);
      berhasil.push(nik);

      // balik ke halaman awal untuk NIK berikutnya
      await page.waitForSelector('a[href="/merchant/app/verification-nik"]', { timeout: 7000 });
      await page.click('a[href="/merchant/app/verification-nik"]');
      console.log("🏠 Kembali ke halaman verifikasi");
    } catch (err) {
      console.error(`❌ Gagal memproses NIK ${nik}:`, err.message);
      gagal.push(nik);

      // coba klik ganti customer kalau nyangkut
      try {
        await page.click('button[data-testid="btnChangeCustomer"]', { timeout: 3000 });
      } catch (_) {}
    }
  }

  console.log("\n📊 Ringkasan:");
  console.log("🟢 Berhasil:", berhasil);
  console.log("🔴 Gagal:", gagal);

  await page.waitForTimeout(2000);
  await browser.close();
})();
