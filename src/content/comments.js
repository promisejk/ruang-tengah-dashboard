/*
  Demo copy for the Comments page: YouTube comments on the latest videos
  plus the fields a comment-reading AI agent would have added. Written
  by hand for this project, not produced by a real agent run.

  Everything is fictional: handles, comments, and the gambling (judol)
  site names, which are deliberately silly food words with numbers
  (TEHMANIS88, PISANGGORENG303) so they can't point to a real site.

  Agent fields per comment:
    category  question | topic-request | praise | feedback | complaint | judol-spam
    sentiment positive | neutral | negative
    theme     key in THEMES (not set on spam)
    draftReply  questions only, in Bahasa Indonesia, never promises dates or guests
    spam      judol spam only: { confidence 0 to 1, signals: [...] }
*/

export const AGENT_RUN = "2026-11-30T08:00:00+07:00";

// Themes the agent groups comments into, each with one content idea
export const THEMES = {
  burnout: { label: "Burnout and mental health", idea: "Follow-up episode: how to tell your manager you're burning out" },
  "first-job": { label: "First job and interviews", idea: "Shorts series: one interview question per week, answered by an HR guest" },
  "public-speaking": { label: "Public speaking", idea: "Carousel: 5 ways to get through a presentation blank" },
  family: { label: "Family pressure", idea: "Episode: explaining a digital career to your parents" },
  "living-alone": { label: "Living alone and money", idea: "Carousel: a first-month budget for living alone, from guest stories" },
  audio: { label: "Audio quality", idea: "Story: what we changed in the recording room" },
  schedule: { label: "Upload schedule", idea: "Pinned post with the weekly schedule (Tuesday and Friday, 19:00 WIB)" },
  format: { label: "Format and pacing", idea: "Test a shorter intro on the next two episodes" },
  guests: { label: "Guests", idea: "Poll in Stories: which kind of guest people want next" },
};

const q = (draftReply) => ({ category: "question", sentiment: "neutral", draftReply });

export const COMMENTS = [
  // ---------- Eps 138: Burnout di umur 24 (27 Nov) ----------
  { id: "c01", videoId: "yt-ep-138", author: "@rina.mhr", at: "2026-11-27T21:40", likes: 214, text: "Bagian nangis di parkiran itu kena banget. Aku kira cuma aku yang kayak gitu", agent: { category: "praise", sentiment: "positive", theme: "burnout" } },
  { id: "c02", videoId: "yt-ep-138", author: "@bagas_pratama", at: "2026-11-27T22:05", likes: 88, text: "Kak, kalau burnout tapi belum bisa ke psikolog karena biaya, langkah pertama apa ya?", agent: { ...q("Makasih udah nanya, ini penting banget. Di episode ini langkah pertama Arief justru cerita ke kakaknya dulu, baru setelah itu ke psikolog. Topik layanan konseling yang terjangkau kami catat buat jadi ide konten ya."), theme: "burnout" } },
  { id: "c03", videoId: "yt-ep-138", author: "@nadiaputri.rs", at: "2026-11-27T23:12", likes: 67, text: "Please bahas cara ngomong ke atasan kalau lagi burnout 🙏", agent: { category: "topic-request", sentiment: "neutral", theme: "burnout" } },
  { id: "c04", videoId: "yt-ep-138", author: "@fikri.hdyt", at: "2026-11-28T07:30", likes: 156, text: "\"Kalau lo resign tanpa tahu apa yang bikin lo capek, capeknya ikut pindah.\" Quote of the year sih", agent: { category: "praise", sentiment: "positive", theme: "burnout" } },
  { id: "c05", videoId: "yt-ep-138", author: "@salsa.ayu", at: "2026-11-28T09:44", likes: 23, text: "Suka formatnya, tapi intronya kepanjangan, langsung aja ke cerita", agent: { category: "feedback", sentiment: "neutral", theme: "format" } },
  { id: "c06", videoId: "yt-ep-138", author: "@kevinsanjaya", at: "2026-11-28T12:18", likes: 31, text: "Arief ambil kelas data di mana kak? Online atau offline?", agent: { ...q("Arief nggak sebut nama tempatnya di episode ini, yang dia cerita cuma kelasnya diambil malam hari setelah jam kerja. Nanti kami coba tanyain ke Arief ya!"), theme: "burnout" } },
  { id: "c07", videoId: "yt-ep-138", author: "@meylinda", at: "2026-11-28T15:02", likes: 19, text: "Audio Arief agak pecah di menit 13an", agent: { category: "complaint", sentiment: "negative", theme: "audio" } },
  { id: "c08", videoId: "yt-ep-138", author: "@yogi.ap", at: "2026-11-29T21:10", likes: 74, text: "Nonton ini Minggu malam pas lagi sunday scaries. Timing-nya pas banget", agent: { category: "praise", sentiment: "positive", theme: "burnout" } },
  { id: "c09", videoId: "yt-ep-138", author: "@putri.anindita", at: "2026-11-28T19:25", likes: 52, text: "Normal nggak sih baru kerja 4 bulan udah ngerasa burnout?", agent: { ...q("Kamu nggak sendirian kok. Di episode ini Arief bilang, kalau tiga minggu berturut-turut Minggu malam udah takut hari Senin, itu sinyal yang perlu diperhatiin, bukan tanda malas. Cerita ke orang yang kamu percaya bisa jadi langkah pertama."), theme: "burnout" } },
  { id: "c10", videoId: "yt-ep-138", author: "@andre.wk", at: "2026-11-29T08:40", likes: 40, text: "Bikin episode burnout versi anak kuliah yang kerja part time dong", agent: { category: "topic-request", sentiment: "neutral", theme: "burnout" } },
  { id: "c11", videoId: "yt-ep-138", author: "@ardi.n", at: "2026-11-29T13:15", likes: 61, text: "Makasih Arief udah berani cerita. Butuh banget denger ini", agent: { category: "praise", sentiment: "positive", theme: "guests" } },
  { id: "c12", videoId: "yt-ep-138", author: "@vina.kartika", at: "2026-11-29T16:50", likes: 27, text: "Next bahas quarter life crisis umur 25 dong", agent: { category: "topic-request", sentiment: "neutral", theme: "burnout" } },
  { id: "c13", videoId: "yt-ep-138", author: "@yusuf.hkm", at: "2026-11-29T18:33", likes: 9, text: "Iklannya kebanyakan di tengah, jadi kepotong pas lagi seru", agent: { category: "complaint", sentiment: "negative", theme: "format" } },
  { id: "c14", videoId: "yt-ep-138", author: "@oki.saputra", at: "2026-11-30T06:12", likes: 14, text: "Kapan ada episode lanjutan sama Arief?", agent: { ...q("Seneng banget kamu suka obrolannya! Belum ada rencana episode lanjutan, tapi masukan kamu kami catat ya."), theme: "guests" } },

  // ---------- Eps 137: Belajar public speaking dari nol (24 Nov) ----------
  { id: "c15", videoId: "yt-ep-137", author: "@laras.w", at: "2026-11-24T21:30", likes: 45, text: "Aku yang gugupan langsung ngerasa ditemenin nonton ini", agent: { category: "praise", sentiment: "positive", theme: "public-speaking" } },
  { id: "c16", videoId: "yt-ep-137", author: "@ghinaa", at: "2026-11-25T08:10", likes: 22, text: "Kak Salsa ada rekomendasi buku buat public speaking pemula?", agent: { ...q("Salsa nggak sempat bahas buku di episode ini. Nanti kami tanyain ke Salsa dan kalau ada jawabannya kami pin di komentar ya!"), theme: "public-speaking" } },
  { id: "c17", videoId: "yt-ep-137", author: "@rizky.ramadhan", at: "2026-11-25T10:47", likes: 58, text: "Akhirnya ada yang bilang gugup itu normal", agent: { category: "praise", sentiment: "positive", theme: "public-speaking" } },
  { id: "c18", videoId: "yt-ep-137", author: "@dewi.lestari", at: "2026-11-25T12:20", likes: 33, text: "Bagus, tapi kasih subtitle dong buat yang nonton di kantor 😅", agent: { category: "feedback", sentiment: "neutral", theme: "format" } },
  { id: "c19", videoId: "yt-ep-137", author: "@aldi.prtm", at: "2026-11-25T19:05", likes: 41, text: "Gimana cara ngatasin blank pas presentasi di depan bos?", agent: { ...q("Pertanyaan bagus, dan banyak yang ngalamin juga. Kami catat buat jadi ide konten berikutnya ya!"), theme: "public-speaking" } },
  { id: "c20", videoId: "yt-ep-137", author: "@tasya.nr", at: "2026-11-26T09:15", likes: 29, text: "Bahas interview kerja pakai bahasa Inggris dong", agent: { category: "topic-request", sentiment: "neutral", theme: "first-job" } },
  { id: "c21", videoId: "yt-ep-137", author: "@hanif.r", at: "2026-11-26T20:40", likes: 12, text: "Kenapa upload-nya jam 7 malam sih, aku masih di jalan", agent: { category: "complaint", sentiment: "negative", theme: "schedule" } },
  { id: "c22", videoId: "yt-ep-137", author: "@mutia.zahra", at: "2026-11-27T07:55", likes: 37, text: "Salsa jelasinnya enak banget, kayak ngobrol sama kakak sendiri", agent: { category: "praise", sentiment: "positive", theme: "guests" } },
  { id: "c23", videoId: "yt-ep-137", author: "@gita.amalia", at: "2026-11-28T11:30", likes: 18, text: "Lebih seru kalau ada sesi tanya jawab dari penonton", agent: { category: "feedback", sentiment: "positive", theme: "format" } },

  // ---------- Eps 136: Ortu minta jadi PNS (20 Nov) ----------
  { id: "c24", videoId: "yt-ep-136", author: "@arfan.music", at: "2026-11-23T10:20", likes: 15, text: "mic host-nya echo lagi kayak eps sebelumnya", agent: { category: "complaint", sentiment: "negative", theme: "audio" } },
  { id: "c25", videoId: "yt-ep-136", author: "@bimo.adi", at: "2026-11-23T14:05", likes: 63, text: "Relate banget, ortu aku juga gitu. Makasih udah bahas tanpa nyalahin orang tua", agent: { category: "praise", sentiment: "positive", theme: "family" } },
  { id: "c26", videoId: "yt-ep-136", author: "@intan.pr", at: "2026-11-24T17:40", likes: 44, text: "Gimana cara jelasin kerjaan content creator ke orang tua yang nggak ngerti?", agent: { ...q("Ini pertanyaan yang sering banget masuk ke kami. Kami catat buat jadi topik episode ya, karena banyak yang ngalamin hal yang sama."), theme: "family" } },
  { id: "c27", videoId: "yt-ep-136", author: "@citra.kirana_", at: "2026-11-25T21:18", likes: 26, text: "Episode lanjutan dong: yang udah jadi PNS tapi pengen keluar", agent: { category: "topic-request", sentiment: "neutral", theme: "family" } },
  { id: "c28", videoId: "yt-ep-136", author: "@raka.dwi", at: "2026-11-26T08:30", likes: 21, text: "Tamu kayak Pak Hendra gini bagus, dapet sudut pandang HR", agent: { category: "feedback", sentiment: "positive", theme: "guests" } },
  { id: "c29", videoId: "yt-ep-136", author: "@hendro.s", at: "2026-11-27T12:44", likes: 17, text: "Ditonton bareng ortu, eh mereka malah setuju sama tamunya 😂", agent: { category: "praise", sentiment: "positive", theme: "family" } },

  // ---------- Eps 135: Hidup sendiri di Jakarta (17 Nov) ----------
  { id: "c30", videoId: "yt-ep-135", author: "@yuniar", at: "2026-11-23T19:22", likes: 19, text: "Kak Citra bilang budget makan sebulan berapa ya tadi? Aku ketinggalan", agent: { ...q("Kami nggak mau salah kutip angkanya, jadi coba cek lagi bagian Citra cerita soal pengeluaran bulan pertama ya. Kalau masih nggak ketemu, kabarin aja!"), theme: "living-alone" } },
  { id: "c31", videoId: "yt-ep-135", author: "@farhan.m", at: "2026-11-24T13:10", likes: 35, text: "Bahas cari kos yang aman buat cewek dong", agent: { category: "topic-request", sentiment: "neutral", theme: "living-alone" } },
  { id: "c32", videoId: "yt-ep-135", author: "@dinda.ayu", at: "2026-11-25T22:00", likes: 28, text: "Nonton ini pas malam pertama di kos. Pas banget", agent: { category: "praise", sentiment: "positive", theme: "living-alone" } },
  { id: "c33", videoId: "yt-ep-135", author: "@bayu_ardiansyah", at: "2026-11-26T16:35", likes: 8, text: "Kenapa sekarang upload jadi jarang ya?", agent: { category: "complaint", sentiment: "negative", theme: "schedule" } },
  { id: "c34", videoId: "yt-ep-135", author: "@rani.p", at: "2026-11-28T10:12", likes: 13, text: "Tips belanja mingguan-nya langsung aku praktekin", agent: { category: "praise", sentiment: "positive", theme: "living-alone" } },

  // ---------- Eps 134: Sertifikasi (13 Nov) ----------
  { id: "c35", videoId: "yt-ep-134", author: "@teguh.w", at: "2026-11-23T18:40", likes: 11, text: "Sertifikasi yang dibahas itu diakui perusahaan nggak sih?", agent: { ...q("Pertanyaan bagus! Pengakuan sertifikasi beda-beda tergantung bidang dan perusahaannya, jadi paling aman cek langsung syarat di lowongan yang kamu incar."), theme: "first-job" } },
  { id: "c36", videoId: "yt-ep-134", author: "@wulan.s", at: "2026-11-24T09:05", likes: 16, text: "Jadi nggak FOMO lagi soal sertifikat, makasih!", agent: { category: "praise", sentiment: "positive", theme: "first-job" } },
  { id: "c37", videoId: "yt-ep-134", author: "@ikhsan.f", at: "2026-11-25T14:50", likes: 7, text: "Thumbnail-nya kurang jelas ini bahas apa, hampir aku skip", agent: { category: "feedback", sentiment: "negative", theme: "format" } },

  // ---------- Shorts ----------
  { id: "c38", videoId: "yt-sh-127", author: "@mega.lstr", at: "2026-11-25T18:30", likes: 24, text: "Full episodenya yang mana kak?", agent: { ...q("Ini potongan dari Eps 137 bareng Salsa Nabila. Link full episodenya ada di atas judul Short ini ya!"), theme: "public-speaking" } },
  { id: "c39", videoId: "yt-sh-127", author: "@dimas.kerja", at: "2026-11-26T07:40", likes: 39, text: "CV aku langsung aku revisi abis nonton ini", agent: { category: "praise", sentiment: "positive", theme: "first-job" } },
  { id: "c40", videoId: "yt-sh-128", author: "@lia.marlina", at: "2026-11-26T21:05", likes: 82, text: "Poin ketiga kena banget 😭", agent: { category: "praise", sentiment: "positive", theme: "first-job" } },
  { id: "c41", videoId: "yt-sh-128", author: "@rendy.k", at: "2026-11-27T09:30", likes: 47, text: "Kalau atasan toxic tapi lagi butuh duit gimana kak?", agent: { ...q("Berat banget situasinya, dan kamu nggak sendirian. Banyak yang nanya hal serupa, jadi kami catat buat jadi topik episode. Sementara itu, cerita ke orang yang kamu percaya bisa bantu ngurangin bebannya."), theme: "first-job" } },
  { id: "c42", videoId: "yt-sh-129", author: "@sarah.amelia", at: "2026-11-29T21:15", likes: 55, text: "HR-nya jujur banget wkwk", agent: { category: "praise", sentiment: "positive", theme: "first-job" } },
  { id: "c43", videoId: "yt-sh-129", author: "@tomi.h", at: "2026-11-29T22:40", likes: 30, text: "Undang HR lagi dong, bahas gaji fresh grad", agent: { category: "topic-request", sentiment: "neutral", theme: "first-job" } },

  // ---------- Judol spam: high confidence ----------
  { id: "s01", videoId: "yt-ep-138", author: "@ayu_sari8821", at: "2026-11-28T02:14", likes: 3, text: "Lagi butuh tambahan? 𝗧𝗘𝗛𝗠𝗔𝗡𝗜𝗦𝟴𝟴 wd lancar terus, hari ini maxwin 3x 🔥", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.97, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Repeated text across accounts"] } } },
  { id: "s02", videoId: "yt-ep-137", author: "@putri.cantik.0921", at: "2026-11-28T02:16", likes: 2, text: "Lagi butuh tambahan? 𝗧𝗘𝗛𝗠𝗔𝗡𝗜𝗦𝟴𝟴 wd lancar terus, hari ini maxwin 3x 🔥", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.97, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Repeated text across accounts"] } } },
  { id: "s03", videoId: "yt-ep-136", author: "@budi_jaya7731", at: "2026-11-28T02:19", likes: 4, text: "Lagi butuh tambahan? 𝗧𝗘𝗛𝗠𝗔𝗡𝗜𝗦𝟴𝟴 wd lancar terus, hari ini maxwin 3x 🔥", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.96, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Repeated text across accounts"] } } },
  { id: "s04", videoId: "yt-ep-138", author: "@rezeki.nomplok99", at: "2026-11-28T23:50", likes: 1, text: "ᴍᴀɴɢɢᴀᴡɪɴ 818 lagi gacor bgt, modal 20rb jadi 2jt 😱 cek bio", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.95, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Money promise", "Same text posted twice"] } } },
  { id: "s05", videoId: "yt-ep-137", author: "@rezeki.nomplok99", at: "2026-11-28T23:52", likes: 0, text: "ᴍᴀɴɢɢᴀᴡɪɴ 818 lagi gacor bgt, modal 20rb jadi 2jt 😱 cek bio", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.95, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Money promise", "Same text posted twice"] } } },
  { id: "s06", videoId: "yt-ep-138", author: "@info.slot.terkini", at: "2026-11-29T01:05", likes: 2, text: "Siapa yg mau maxwin malam ini? 𝙋𝙄𝙎𝘼𝙉𝙂𝙂𝙊𝙍𝙀𝙉𝙂𝟯𝟬𝟯 pola gacor dibagi gratis", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.98, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers"] } } },
  { id: "s07", videoId: "yt-ep-138", author: "@dinda_rahma2210", at: "2026-11-29T01:09", likes: 5, text: "Beneran wd lancar di 𝙋𝙄𝙎𝘼𝙉𝙂𝙂𝙊𝙍𝙀𝙉𝙂𝟯𝟬𝟯, udah buktiin sendiri 🙏", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.94, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Repeated text across accounts"] } } },
  { id: "s08", videoId: "yt-sh-128", author: "@mas_agus.0099", at: "2026-11-29T01:12", likes: 1, text: "Beneran wd lancar di 𝙋𝙄𝙎𝘼𝙉𝙂𝙂𝙊𝙍𝙀𝙉𝙂𝟯𝟬𝟯, udah buktiin sendiri 🙏", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.93, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers", "Repeated text across accounts"] } } },
  { id: "s09", videoId: "yt-ep-135", author: "@hoki.terus777", at: "2026-11-27T03:30", likes: 0, text: "R U K O 7 7 7 situs paling gacor, depo 10rb bonus 100%", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.92, signals: ["Spaced-out letters", "Gambling keyword", "Site name with numbers", "Money promise"] } } },
  { id: "s10", videoId: "yt-ep-134", author: "@rizal.sukses21", at: "2026-11-26T04:45", likes: 2, text: "Thanks to 𝗧𝗘𝗛𝗠𝗔𝗡𝗜𝗦𝟴𝟴 aku bisa bayar kos bulan ini, wd lancar", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.9, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers"] } } },
  { id: "s11", videoId: "yt-sh-129", author: "@siska.wd.lancar", at: "2026-11-30T00:20", likes: 0, text: "𝓜𝓪𝔁𝔀𝓲𝓷 𝓽𝓲𝓪𝓹 𝓱𝓪𝓻𝓲 𝓭𝓲 𝓡𝓤𝓚𝓞𝟳𝟳𝟳 🎰", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.96, signals: ["Unicode letters", "Gambling keyword", "Site name with numbers"] } } },

  // ---------- Judol spam: medium confidence (held for review by default) ----------
  // demoNote marks the one that is really a fan using gambling slang as a joke
  { id: "s12", videoId: "yt-ep-137", author: "@dimas.ngopi", at: "2026-11-25T20:30", likes: 64, demoNote: "real fan", text: "Sumpah episode ini gacor parah, maxwin ilmunya 😂", agent: { category: "judol-spam", sentiment: "positive", spam: { confidence: 0.61, signals: ["Gambling keyword"] } } },
  { id: "s13", videoId: "yt-ep-138", author: "@lucky.vibes", at: "2026-11-28T04:10", likes: 1, text: "Yang nonton sampai habis semoga rezekinya lancar terus, cek profil aku ya 🍀", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.68, signals: ["Points to bio or profile", "Money promise"] } } },
  { id: "s14", videoId: "yt-ep-136", author: "@nadia_88_", at: "2026-11-24T03:25", likes: 0, text: "𝗠𝗮𝗸𝗮𝘀𝗶𝗵 𝗸𝗮𝗸 𝗶𝗻𝗳𝗼𝗻𝘆𝗮 🙏🙏", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.57, signals: ["Unicode letters", "Number-heavy handle"] } } },
  { id: "s15", videoId: "yt-sh-127", author: "@mama.muda.hoki", at: "2026-11-26T05:15", likes: 0, text: "Info penghasilan tambahan dari HP, tanpa modal, DM aja", agent: { category: "judol-spam", sentiment: "neutral", spam: { confidence: 0.72, signals: ["Money promise", "Asks for DM"] } } },
].map((c) => ({ ...c, at: `${c.at}:00+07:00` }));
