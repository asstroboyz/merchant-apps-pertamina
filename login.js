const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();

    // 1. Akses login
    await page.goto('https://subsiditepatlpg.mypertamina.id/merchant-login', { waitUntil: 'networkidle' });

    await page.fill('#mantine-r0', '085329213860');
    await page.fill('#mantine-r1', '303021');
    await page.click('button[type="submit"]');

    await page.waitForNavigation({ waitUntil: 'networkidle' });

    // 2. Isi NIK
    await page.waitForSelector('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', { timeout: 7000 });
    await page.fill('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', '3326103005670001');

    await page.waitForSelector('button[data-testid="btnCheckNik"]', { timeout: 5000 });
    await page.click('button[data-testid="btnCheckNik"]');

    // 3. Tunggu modal benar-benar muncul
    await page.waitForSelector('h3:has-text("NIK Terdaftar")', { timeout: 7000 });

    // 4. Klik ke "Rumah Tangga" dulu
    await page.click('label:has(input[data-testid="radio-Rumah Tangga"])', { force: true });
    console.log('➡️ Klik Rumah Tangga untuk reset');

    // 5. Klik ke "Petani Sasaran"
    await page.click('label:has(input[data-testid="radio-Petani Sasaran"])', { force: true });
    console.log('✅ Klik Petani Sasaran berhasil');

    // 6. Validasi
    const isChecked = await page.$eval(
        'input[data-testid="radio-Petani Sasaran"]',
        el => el.checked
    );
    console.log('🎯 Status:', isChecked ? '✅ Aktif' : '❌ Belum aktif');

    // 7. Klik tombol "Lanjut Transaksi"
    await page.waitForSelector('button[data-testid="btnContinueTrx"]', { timeout: 5000 });
    await page.click('button[data-testid="btnContinueTrx"]');
    console.log('✅ Klik tombol "Lanjut Transaksi" sukses');

    await page.waitForSelector('button[data-testid="actionIcon2"]', { timeout: 5000 });

    // 9. Klik tombol "+"
    await page.click('button[data-testid="actionIcon2"]');
    console.log('✅ Klik tombol tambah (+) berhasil');

    await page.waitForSelector('button[data-testid="btnCheckOrder"]', { timeout: 5000 });
    await page.click('button[data-testid="btnCheckOrder"]');

    await page.waitForSelector('button[data-testid="btnPay"]', { timeout: 5000 });
    await page.click('button[data-testid="btnPay"]');
    console.log('✅ Klik tombol Proses Transaksi berhasil');

    await page.waitForSelector('a[href="/merchant/app/verification-nik"]', { timeout: 7000 });
    await page.click('a[href="/merchant/app/verification-nik"]');
    console.log('🏠 Kembali ke halaman beranda sukses');

    await page.waitForTimeout(5000);
})();
