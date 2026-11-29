/*
  Example outputs shown under each tool, written for this demo (not
  produced by an AI run). They follow the rules the prompts set, so a
  visitor can see what a good answer looks like before copying a prompt.
  Every claim in them comes from the sample transcript or sample DMs.
*/

export const CONTENT_PACKAGE_EXAMPLE = {
  episode: "Eps 138: Burnout di umur 24 ft. Arief Nugroho",
  sections: [
    {
      heading: "Titles",
      options: [
        "Eps 138: Burnout di Umur 24, Padahal Kerjanya Aman ft. Arief Nugroho",
        "Eps 138: Kerja Stabil Tapi Capek? Ini Tandanya ft. Arief Nugroho",
        "Eps 138: 6 Bulan Gue Diemin Burnout Ini ft. Arief Nugroho",
      ],
      pick: "Pilih 1: kontras \"umur 24\" dan \"kerja aman\" langsung bikin penasaran, dan semuanya ada di obrolan.",
    },
    {
      heading: "Thumbnail text",
      options: ["BUKAN MALAS. SINYAL.", "PULANG JAM 4, TETAP CAPEK", "NANGIS DI PARKIRAN"],
      pick: "Pilih 1 untuk judul 1: judulnya kasih masalah, thumbnail-nya kasih sudut pandang baru.",
    },
    {
      heading: "Teaser clips",
      options: [
        "[12:15 to 12:55] Nangis di parkiran. Hook: Arief nggak bisa nyalain motor padahal nggak ada kejadian apa-apa. Teks: \"Nggak ada kejadian apa-apa hari itu\"",
        "[14:38 to 15:10] Nggak resign. Hook: jawaban yang bikin kaget, lalu ditutup kalimat \"capeknya ikut pindah\". Teks: \"Gue nggak resign. Ini alasannya\"",
        "[15:15 to 15:40] Tanda dari Minggu malam. Hook: tes sederhana yang bisa dicek penonton sendiri. Teks: \"Takut hari Senin 3 minggu? Baca ini\"",
      ],
      pick: "Pilih 2: paling bisa berdiri sendiri dan ujungnya kalimat yang gampang di-share.",
    },
    {
      heading: "Description + tags",
      options: [
        "Umur 24, kerja PNS, pulang jam 4 sore. Tapi suatu hari Arief nggak bisa nyalain motornya di parkiran kantor.\nDi Eps 138, Arief Nugroho cerita soal burnout yang dia diemin enam bulan, dan kenapa dia akhirnya nggak resign.\n\n12:04 Kerja aman, tapi ada yang salah\n12:36 Burnout bukan cuma soal lembur\n13:14 Tanda-tanda yang diabaikan\n14:18 Langkah pertama setelah parkiran\n14:36 Kenapa nggak resign\n15:15 Pesan buat kamu yang di posisi yang sama",
      ],
      tags: "burnout, burnout kerja, burnout umur 20an, kerja PNS, quarter life crisis, sunday scaries, kesehatan mental kerja, karier gen z, resign atau bertahan, podcast karier, podcast indonesia, ruang tengah podcast",
      pick: "Dua baris pertama langsung masuk ke momen parkiran, jadi tetap kuat walau dipotong.",
      note: "Showing 1 of 3 options.",
    },
    {
      heading: "Instagram caption",
      options: [
        "Pulang jam 4 sore tiap hari, tapi tetap burnout di umur 24.\nArief diemin tandanya enam bulan karena takut dibilang nggak bersyukur.\nCapek lo tetap valid. Full episode di link bio.\n#burnout #kariergenz #podcastindonesia #ruangtengah",
      ],
      pick: "Baris pertama kontras, baris terakhir jelas arahnya.",
      note: "Showing 1 of 3 options.",
    },
  ],
};

export const DM_SUMMARY_EXAMPLE = {
  priority: [
    { sender: "@teduh.official", want: "Kerja sama 2 episode di Januari, minta rate card", priority: "reply-today", reason: "Brand serius dengan timeline jelas" },
    { sender: "@hendra.pratama.id", want: "Pitch diri jadi tamu (HR, soal fresh grad)", priority: "this-week", reason: "Cocok dengan banyak pertanyaan fresh grad" },
    { sender: "@kampus.karier.id", want: "Kolaborasi live IG di Desember", priority: "reply-today", reason: "Desember tinggal sebentar, perlu jawaban cepat" },
    { sender: "@fajar.wcks, @arfan.music", want: "Komplain audio eps 136 dan 137", priority: "reply-today", reason: "Dua orang, masalah teknis yang sama" },
    { sender: "@gilang.ramadhan", want: "Tanya pendaftaran live recording", priority: "this-week", reason: "Belum ada jadwal, cukup jawab nanti" },
    { sender: "@rinamaharani", want: "Terima kasih, berani ke psikolog", priority: "this-week", reason: "Layak dibalas hangat, tidak mendesak" },
    { sender: "@meta.badge.support", want: "Minta verifikasi akun lewat link", priority: "scam", reason: "SCAM: link verifikasi palsu dan ancaman 24 jam" },
    { sender: "@nusantaraprint", want: "Promo cetak merchandise", priority: "no-reply", reason: "SPAM: promosi massal" },
  ],
  themes: [
    { theme: "Burnout di kerja pertama", count: 3, idea: "Episode lanjutan: burnout di tahun pertama kerja, termasuk cara ngomong ke atasan" },
    { theme: "Fresh grad dan kerja pertama", count: 4, idea: "Carousel: startup vs BUMN untuk kerja pertama, plus Short soal gaji di bawah UMR" },
    { theme: "Kualitas audio", count: 2, idea: "Story singkat: \"Kami dengar soal audio, ini yang kami perbaiki\"" },
  ],
  replies: [
    {
      to: "@teduh.official",
      text: "Halo tim Teduh, terima kasih sudah menghubungi Ruang Tengah! Kami senang dengar ada minat kerja sama untuk Januari. Tim partnership kami akan follow up lewat email dalam beberapa hari ke depan, termasuk soal detail kerja samanya.",
    },
    {
      to: "@fajar.wcks",
      text: "Makasih udah kasih tahu soal audio eps 137, ini masukan penting buat kami. Tim lagi cek rekamannya sekarang. Semoga episode berikutnya udah lebih enak didengar!",
    },
  ],
};
