const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ headless: false });
    const page = await browser.newPage();

    await page.goto('https://subsiditepatlpg.mypertamina.id/merchant-login', { waitUntil: 'networkidle' });
    await page.fill('#mantine-r0', '_');
    await page.fill('#mantine-r1', '_');
    await page.click('button[type="submit"]');
    await page.waitForNavigation({ waitUntil: 'networkidle' });

    const daftarNIK = [
        '1'
    ];


    let total = 0;
    const berhasil = [];
    const gagal = [];

    for (const nik of daftarNIK) {
        console.log(`🚀 Mulai transaksi NIK: ${nik}`);

        try {
            // Input NIK
            await page.waitForSelector('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', { timeout: 7000 });
            await page.fill('input[placeholder="Masukkan 16 digit NIK Pelanggan"]', nik);
            await page.click('button[data-testid="btnCheckNik"]');

            // Tunggu apakah muncul modal
            let langsungKeRumahTangga = false;

            try {
                await Promise.race([
                    page.waitForSelector('h3:has-text("NIK Terdaftar")', { timeout: 7000 }),
                    page.waitForSelector('button[data-testid="actionIcon2"]', { timeout: 7000 }).then(() => {
                        langsungKeRumahTangga = true;
                    }),
                ]);
            } catch {
                console.log('❌ Tidak muncul modal maupun tombol tambah');
                gagal.push(nik);
                continue;
            }

            if (!langsungKeRumahTangga) {
                const adaPetani = await page.$('input[data-testid="radio-Petani Sasaran"]') !== null;

                if (adaPetani) {
                    await page.click('label:has(input[data-testid="radio-Rumah Tangga"])', { force: true });
                    await page.click('label:has(input[data-testid="radio-Petani Sasaran"])', { force: true });
                    const isChecked = await page.$eval('input[data-testid="radio-Petani Sasaran"]', el => el.checked);
                    console.log(`🎯 Petani Sasaran: ${isChecked ? '✅ Aktif' : '❌ Gagal aktif'}`);
                } else {
                    await page.click('label:has(input[data-testid="radio-Rumah Tangga"])', { force: true });
                    console.log('⚠️ Petani tidak ditemukan, pilih Rumah Tangga');
                }

                await page.click('button[data-testid="btnContinueTrx"]');
                console.log('✅ Klik Lanjut Transaksi');
            } else {
                console.log('➡️ Langsung masuk Rumah Tangga (tanpa modal)');
            }


            // Klik tombol tambah
            await page.waitForSelector('button[data-testid="actionIcon2"]', { timeout: 5000 });
            const tombolTambah = await page.$('button[data-testid="actionIcon2"]');
            const isDisabled = await tombolTambah?.getAttribute('disabled');

            if (isDisabled !== null) {
                console.log('🚫 Tombol tambah dinonaktifkan. Ganti pelanggan dan lanjut');
                await page.click('button[data-testid="btnChangeCustomer"]');
                gagal.push(nik);
                continue;
            } else {
                await tombolTambah.click();
                console.log('✅ Klik tambah (+)');
            }

            // Lanjut proses
            await page.click('button[data-testid="btnCheckOrder"]');
            await page.click('button[data-testid="btnPay"]');
            console.log('✅ Transaksi selesai untuk NIK:', nik);
            berhasil.push(nik);
            total++;

            if (total % 10 === 0) {
                console.log('⏱️ Menunggu 1 menit setelah 10 NIK...');
                await page.waitForTimeout(60000);
            }

            await page.waitForSelector('a[href="/merchant/app/verification-nik"]', { timeout: 7000 });
            await page.click('a[href="/merchant/app/verification-nik"]');
            await page.waitForTimeout(2000);

        } catch (err) {
            console.error(`❌ Gagal proses NIK ${nik}:`, err.message);
            gagal.push(nik);
            try {
                await page.click('button[data-testid="btnChangeCustomer"]');
            } catch (_) { }
        }
    }

    console.log('\n✅ Selesai semua NIK');
    console.log('🟢 Berhasil:', berhasil);
    console.log('🔴 Gagal:', gagal);

    await browser.close();
})();
