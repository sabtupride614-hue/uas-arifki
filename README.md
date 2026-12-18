# Ringkas Materi — UAS Pengantar Big Data

Aplikasi web sederhana untuk merangkum materi kuliah menggunakan model AI dari OpenRouter. Frontend berupa `index.html`, sedangkan `api/chat.js` berjalan sebagai serverless function Vercel sehingga API key tidak pernah dikirim ke browser.

## Menjalankan secara lokal

1. Pasang variabel lingkungan:

```powershell
$env:OPENROUTER_API_KEY = "isi-api-key"
$env:OPENROUTER_MODEL = "openrouter/free"
```

2. Jalankan melalui Vercel CLI:

```powershell
vercel dev
```

## Deploy ke Vercel

1. Unggah project ini ke repositori GitHub publik.
2. Import repositori ke Vercel.
3. Tambahkan Environment Variables:
   - `OPENROUTER_API_KEY`: API key OpenRouter milikmu.
   - `OPENROUTER_MODEL`: ID model, misalnya `openrouter/free`.
4. Deploy project dan gunakan URL `https://uas-arifki.vercel.app`.

Jangan menyimpan API key di source code atau repositori.
