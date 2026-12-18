const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const DETAIL_INSTRUCTIONS = {
  singkat: "Buat ringkasan sangat singkat dengan 3-5 poin utama.",
  seimbang:
    "Buat ringkasan yang jelas dan cukup lengkap dengan poin utama serta penjelasan singkat.",
  detail:
    "Buat ringkasan lengkap dengan poin utama, penjelasan, contoh bila relevan, dan istilah penting.",
};

function jsonResponse(response, status, payload) {
  response.status(status);
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.end(JSON.stringify(payload));
}

module.exports = async function handler(request, response) {
  if (request.method !== "POST") {
    jsonResponse(response, 405, { error: "Metode tidak didukung." });
    return;
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    jsonResponse(response, 500, {
      error: "OPENROUTER_API_KEY belum dikonfigurasi.",
    });
    return;
  }

  let body;
  try {
    body =
      typeof request.body === "string"
        ? JSON.parse(request.body)
        : request.body;
  } catch {
    jsonResponse(response, 400, { error: "Format JSON tidak valid." });
    return;
  }

  if (!body || typeof body !== "object") {
    jsonResponse(response, 400, { error: "Format JSON tidak valid." });
    return;
  }

  const material =
    typeof body.material === "string" ? body.material.trim() : "";
  const detail = DETAIL_INSTRUCTIONS[body.detail]
    ? body.detail
    : "seimbang";

  if (!material) {
    jsonResponse(response, 400, { error: "Materi tidak boleh kosong." });
    return;
  }

  if (material.length > 8000) {
    jsonResponse(response, 400, {
      error: "Materi terlalu panjang. Maksimum 8.000 karakter.",
    });
    return;
  }

  const prompt = [
    "Kamu adalah asisten belajar mahasiswa Indonesia.",
    DETAIL_INSTRUCTIONS[detail],
    "Gunakan bahasa Indonesia yang mudah dipahami.",
    "Susun hasil dengan judul, poin-poin utama, dan kesimpulan.",
    "Jangan mengarang informasi yang tidak ada pada materi.",
    "Jika materi tidak jelas, sebutkan bagian yang perlu dilengkapi.",
    "",
    "MATERI:",
    material,
  ].join("\n");

  try {
    const upstream = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "X-Title": "Ringkas Materi - UAS Pengantar Big Data",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || "openrouter/free",
        messages: [
          {
            role: "system",
            content:
              "Kamu adalah asisten yang merangkum materi kuliah secara akurat dan terstruktur.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    const data = await upstream.json();
    if (!upstream.ok) {
      const upstreamMessage =
        data?.error?.message || data?.error || "OpenRouter menolak permintaan.";
      jsonResponse(response, upstream.status, {
        error: `OpenRouter: ${upstreamMessage}`,
      });
      return;
    }

    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      jsonResponse(response, 502, {
        error: "Model tidak mengembalikan jawaban.",
      });
      return;
    }

    jsonResponse(response, 200, { answer: answer.trim() });
  } catch {
    jsonResponse(response, 502, {
      error: "Tidak dapat menghubungi OpenRouter.",
    });
  }
};
