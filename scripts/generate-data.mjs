/*
  Simulated data generator for the Ruang Tengah Podcast dashboard.
  Run: npm run data   (writes every file in src/data/)

  Ruang Tengah is a fictional podcast and every number here is simulated.
  A fixed seed means every run produces exactly the same data.

  How the files link together (so later phases can reuse them):
  - youtube_videos: episodes and Shorts. A Short points to its episode
    with parentEpisodeId. dailyViews[0] is the publish day.
  - youtube_channel_daily: views = sum of every video's dailyViews that
    day + catalogViews (videos from before June). Subscribers are driven
    by those views, so the viral episode shows up in the subscriber line.
  - instagram_posts / instagram_stories: also carry parentEpisodeId when
    they promote or clip an episode.
  - kpi_targets, ab_tests, trends: used by later phases.

  Patterns built in (each with noise around it):
  1. Evenings 19:00 to 21:00 WIB perform best, mornings worst (timeFactor)
  2. One viral episode on Thu 13 Aug 2026 lifts views, subs and followers
  3. Shorts with a stronger 3-second hook get more views
  4. Episodes with a higher CTR get more views
  5. Shorts get most traffic from the Shorts feed, episodes from suggested and browse
  6. Some older videos get a second wave weeks later (the algorithm starts
     suggesting them again), a few of them in the last week of November
  7. The team cuts more clips from episodes that are already doing well
  8. Clicks from Shorts and Reels to the full episode count as real views
     on that episode (so channel totals still add up)
*/
import { writeFileSync, mkdirSync } from "node:fs";

const SEED = Number(process.env.SEED) || 7;
const OUT = new URL("../src/data/", import.meta.url);

// ---------- Seeded random helpers ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(SEED);
const between = (min, max) => min + rand() * (max - min);
function gaussian() {
  const u = 1 - rand();
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
// Always positive, mean 1, with a long right tail (how views behave)
const logNoise = (sigma) => Math.exp(gaussian() * sigma - (sigma * sigma) / 2);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const round1 = (x) => Math.round(x * 10) / 10;
const round4 = (x) => Math.round(x * 10000) / 10000;
function pickWeighted(weights) {
  const entries = Object.entries(weights);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [key, w] of entries) {
    r -= w;
    if (r <= 0) return key;
  }
  return entries.at(-1)[0];
}
const pick = (list) => list[Math.floor(rand() * list.length)];
// Fisher-Yates shuffle: every order equally likely
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickDistinct(list, n) {
  const copy = [...list];
  const out = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out.sort((a, b) => a - b);
}

// ---------- Calendar ----------
// Day 0 = Mon 1 Jun 2026, day 182 = Mon 30 Nov 2026. All times WIB.
const DAYS = 183;
const VIRAL_DAY = 73; // Thu 13 Aug 2026
const dateOf = (i) => new Date(Date.UTC(2026, 5, 1 + i)).toISOString().slice(0, 10);
const dowOf = (i) => i % 7; // 0 = Monday
const iso = (day, hour, minute) =>
  `${dateOf(day)}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00+07:00`;

// Pattern 1: when a post goes out changes how it performs
const HOUR_F = {
  6: 0.62, 7: 0.6, 8: 0.64, 9: 0.7, 10: 0.76, 11: 0.82, 12: 0.9, 13: 0.88, 14: 0.84,
  15: 0.84, 16: 0.88, 17: 0.95, 18: 1.05, 19: 1.32, 20: 1.38, 21: 1.24, 22: 1.05, 23: 0.92,
};
const DAY_F = [0.93, 0.97, 1.0, 1.02, 1.05, 1.07, 1.03];
const timeFactor = (day, hour) => HOUR_F[hour] * DAY_F[dowOf(day)];

// Posting habits: mostly evenings, but enough other slots to compare
const HOURS = {
  episode: { 7: 1, 10: 1, 12: 2, 16: 2, 18: 2, 19: 6, 20: 4, 21: 2 },
  short: { 7: 2, 8: 2, 9: 2, 10: 1, 11: 1, 12: 3, 13: 1, 15: 1, 16: 2, 17: 2, 18: 2, 19: 4, 20: 4, 21: 3, 22: 2 },
  reel: { 7: 2, 8: 2, 9: 1, 11: 1, 12: 3, 13: 1, 15: 1, 16: 2, 17: 2, 18: 2, 19: 4, 20: 4, 21: 3, 22: 2 },
  carousel: { 8: 2, 9: 2, 11: 1, 12: 3, 15: 1, 17: 2, 19: 3, 20: 3, 21: 2 },
  story: { 7: 2, 8: 2, 9: 2, 10: 1, 11: 1, 12: 2, 13: 1, 14: 1, 15: 1, 16: 1, 17: 2, 18: 2, 19: 3, 20: 3, 21: 3, 22: 2, 23: 1 },
};
const slot = (type) => [Number(pickWeighted(HOURS[type])), pick([0, 0, 0, 15, 30, 30, 45])];

// Expected audience size, used to scale reach as the accounts grow
const viralLift = (d, size, tau) => (d >= VIRAL_DAY ? size * (1 - Math.exp(-(d - VIRAL_DAY) / tau)) : 0);
const ytScale = (d) => (85000 + 100 * d + viralLift(d, 8500, 7) + (d > VIRAL_DAY ? 25 * (d - VIRAL_DAY) : 0)) / 85000;
const igScale = (d) => (40000 + 55 * d + viralLift(d, 2500, 6)) / 40000;

// ---------- Names (all fictional) ----------
const GUESTS = [
  ["Nadia Prameswari", "HR Lead at a fintech startup"], ["Bima Satria", "software engineer"],
  ["Ayu Lestari", "career coach"], ["Reza Mahendra", "content creator"], ["Sekar Ayuningtyas", "financial planner"],
  ["Dimas Arya", "product manager"], ["Putri Anindya", "psychologist"], ["Galih Pratama", "founder of a coffee chain"],
  ["Laras Wulandari", "UX designer"], ["Fikri Hidayat", "management trainee"], ["Intan Maharani", "lawyer"],
  ["Yoga Permana", "freelance videographer"], ["Citra Kirana", "brand manager"], ["Hendra Wijaya", "recruiter"],
  ["Salsa Nabila", "master's student abroad"], ["Arief Nugroho", "civil servant"], ["Mega Puspita", "nurse"],
  ["Rangga Saputra", "startup investor"],
];
const TOPICS = [
  "Fresh graduate, mulai dari mana?", "Negosiasi gaji tanpa canggung", "Quarter-life crisis itu nyata",
  "Kerja di startup vs korporat", "Burnout di umur 24", "Cara bikin CV yang dilirik HR",
  "Pindah kerja setelah 1 tahun, salah?", "Side hustle yang masuk akal", "Kuliah S2: perlu atau gengsi?",
  "Ngomong sama atasan yang toxic", "Gap year dan rasa ketinggalan", "Kerja remote dari kampung halaman",
  "Investasi pertama buat pemula", "Personal branding di LinkedIn", "Gagal interview 10 kali",
  "Ortu minta jadi PNS", "Overthinking soal masa depan", "Pertemanan setelah lulus kuliah",
  "Hidup sendiri di Jakarta", "Belajar bilang tidak di kantor", "Karier di industri kreatif",
  "Magang yang beneran berguna", "Self-worth bukan dari jabatan", "Pindah jurusan karier di umur 27",
  "Cicilan, paylater, dan dompet tipis", "Networking buat introvert", "Mental health di tempat kerja",
  "Kerja di luar negeri: realita", "Mulai bisnis kecil-kecilan", "Hustle culture, perlu nggak?",
  "Promosi pertama dan rasa impostor", "Belajar skill baru setelah kerja",
  "Dana darurat: berapa yang cukup?", "Kerja di BUMN, gimana rasanya?", "Lulus telat bukan akhir dunia",
  "Ambil cuti tanpa rasa bersalah", "Pindah kota demi kerjaan", "Jadi content creator full time",
  "Gaji kecil tapi happy, mungkin?", "Mentor pertama yang ngubah arah", "Kerja sambil ngurus keluarga",
  "Sertifikasi: buang uang atau investasi?", "Kantor hybrid dan rasa kesepian", "Resign tanpa pekerjaan baru",
  "Belajar public speaking dari nol", "Teman kantor jadi sahabat", "Bahasa Inggris buat karier",
  "Ditolak beasiswa tiga kali", "Kerja shift malam", "Takut AI ambil kerjaan",
  "Nikah muda vs fokus karier", "Freelance: bebas atau bingung?",
];
const VIRAL_TITLE = "Gaji pertama habis di minggu kedua: ngobrol jujur soal uang";
const SHORT_HOOKS = [
  "HR jujur soal ini", "Jangan bilang ini pas interview", "Ternyata ini yang bikin burnout",
  "Gaji segini cukup nggak?", "Kesalahan fresh grad paling umum", "Satu kalimat yang ngubah karier gue",
  "Kenapa kamu nggak dipanggil interview", "Ini tanda kantor kamu toxic", "Jawaban jujur soal S2",
  "Cara nolak atasan dengan sopan", "Dia resign setelah 3 bulan, ini alasannya", "Tips nego gaji 30 detik",
  "Hal yang nggak diajarin di kampus", "Umur 25 belum punya apa-apa?", "Ini kata psikolog soal overthinking",
];
const REEL_HOOKS = [
  "Potongan episode minggu ini", "Momen paling relate", "Tamu kita blak-blakan", "Ini bagian favorit kalian",
  "Satu tips yang wajib disimpan", "Reaksi host waktu dengar ini",
];
const CAROUSEL_THEMES = [
  "5 takeaway dari episode", "Checklist sebelum interview", "Template email resign", "Cara hitung budget gaji pertama",
  "Mitos vs fakta soal karier", "Quotes tamu minggu ini", "Glossary istilah kantor", "Roadmap belajar skill baru",
];

// ---------- YouTube: schedule ----------
// 2 episodes a week (Tue + Fri), except the viral week (Tue + Thu)
const episodeDays = [];
for (let w = 0; w < 27; w++) {
  const tue = w * 7 + 1;
  const second = w * 7 + (w * 7 + 3 === VIRAL_DAY ? 3 : 4);
  for (const d of [tue, second]) if (d < DAYS) episodeDays.push(d);
}

const videos = [];
let epNo = 87; // the channel already had 86 episodes before June
const topicPool = [...TOPICS];
episodeDays.forEach((day, i) => {
  const viral = day === VIRAL_DAY;
  const [hour, minute] = viral ? [19, 0] : slot("episode");
  const [guest, role] = GUESTS[i % GUESTS.length];
  const topic = viral ? VIRAL_TITLE : topicPool.splice(Math.floor(rand() * topicPool.length), 1)[0];
  // How strong the episode is, decided up front so the team can "see" it
  // when choosing what to clip (pattern 7). CTR feeds into it (pattern 4).
  const ctr = viral ? 0.098 : clamp(0.052 + gaussian() * 0.009, 0.032, 0.08);
  videos.push({
    id: `yt-ep-${String(epNo).padStart(3, "0")}`,
    type: "episode",
    episodeNumber: epNo,
    title: `Eps ${epNo}: ${topic} ft. ${guest}`,
    topic,
    guest: { name: guest, role },
    publishedAt: iso(day, hour, minute),
    _day: day,
    _hour: hour,
    _viral: viral,
    _ctr: ctr,
    _strength: (ctr / 0.052) * logNoise(0.3),
  });
  epNo++;
});
const episodes = videos.filter((v) => v.type === "episode");

// About 5 Shorts a week, each cut from a recent episode.
// Each episode works through the hook list in its own shuffled order, so titles never repeat.
const hookQueues = new Map();
function nextHook(ep) {
  if (!hookQueues.has(ep.id)) hookQueues.set(ep.id, shuffle(SHORT_HOOKS.map((_, i) => i)));
  return SHORT_HOOKS[hookQueues.get(ep.id).shift()];
}
// Pattern 7: pick between the two latest episodes, favouring the stronger one
function pickStrong(list) {
  if (list.length === 1) return list[0];
  const w = list.map((e, i) => Math.pow(e._strength, 3) * (i === list.length - 1 ? 1.3 : 1));
  let r = rand() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) if ((r -= w[i]) <= 0) return list[i];
  return list.at(-1);
}
let shortNo = 1;
for (let w = 0; w < 27; w++) {
  const days = pickDistinct([0, 1, 2, 3, 4, 5, 6].map((x) => w * 7 + x).filter((d) => d < DAYS), 5);
  for (const day of days) {
    const earlier = episodes.filter((e) => e._day < day);
    if (!earlier.length) continue;
    const viralEp = episodes.find((e) => e._viral);
    let parent = pickStrong(earlier.slice(-2));
    if (day > VIRAL_DAY && day - VIRAL_DAY <= 12 && rand() < 0.7) parent = viralEp;
    const [hour, minute] = slot("short");
    videos.push({
      id: `yt-sh-${String(shortNo).padStart(3, "0")}`,
      type: "short",
      title: `${nextHook(parent)} | Eps ${parent.episodeNumber}`,
      topic: parent.topic,
      guest: parent.guest,
      publishedAt: iso(day, hour, minute),
      parentEpisodeId: parent.id,
      _day: day,
      _hour: hour,
      _viral: parent._viral,
    });
    shortNo++;
  }
}
videos.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));

// ---------- YouTube: performance per video ----------
function retentionEpisode(viral) {
  const b = viral ? 6 : 0;
  const s3 = clamp(93 + b / 2 + gaussian() * 2, 85, 98);
  const s30 = clamp(80 + b + gaussian() * 4, 65, s3 - 3);
  const p25 = clamp(50 + b + gaussian() * 5, 35, s30 - 8);
  const p50 = clamp(p25 - 10 - rand() * 4, 25, p25 - 5);
  const p75 = clamp(p50 - 7 - rand() * 3, 18, p50 - 3);
  const p100 = clamp(p75 - 14 - rand() * 4, 4, p75 - 5);
  return { start: 100, s3: round1(s3), s30: round1(s30), p25: round1(p25), p50: round1(p50), p75: round1(p75), p100: round1(p100) };
}
function retentionShort(durationSec) {
  const s3 = clamp(80 + gaussian() * 7, 58, 95);
  const at = (f) => s3 * (1 - 0.45 * Math.pow(f, 0.8)) * (1 + gaussian() * 0.02);
  let p25 = Math.min(at(0.25), s3 - 2);
  let p50 = Math.min(at(0.5), p25 - 2);
  let p75 = Math.min(at(0.75), p50 - 2);
  let p100 = Math.min(at(1), p75 - 2);
  const s30 = durationSec >= 30 ? Math.min(at(30 / durationSec), s3 - 1) : null;
  return {
    start: 100, s3: round1(s3), s30: s30 == null ? null : round1(s30),
    p25: round1(p25), p50: round1(p50), p75: round1(p75), p100: round1(p100),
  };
}
// Average share of the video watched = area under the retention curve
const avgWatchedShare = (r) => (0.25 * ((100 + r.p25) / 2 + (r.p25 + r.p50) / 2 + (r.p50 + r.p75) / 2 + (r.p75 + r.p100) / 2)) / 100;

function trafficMix(type, viral) {
  const base =
    type === "short"
      ? { search: 0.04, suggested: 0.08, browse: 0.05, external: 0.05, shortsFeed: 0.78 }
      : viral
        ? { search: 0.08, suggested: 0.46, browse: 0.2, external: 0.16, shortsFeed: 0.1 }
        : { search: 0.15, suggested: 0.38, browse: 0.25, external: 0.07, shortsFeed: 0.15 };
  const noisy = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * logNoise(0.15)]));
  const total = Object.values(noisy).reduce((s, v) => s + v, 0);
  return Object.fromEntries(Object.entries(noisy).map(([k, v]) => [k, round4(v / total)]));
}

// How a video's lifetime views spread over the days after publishing
function decayWeights(type, viral) {
  const [tau, tail, tailTau] = type === "short" ? [1.5, 0.012, 30] : viral ? [5, 0.08, 50] : [3, 0.02, 60];
  const w = Array.from({ length: 365 }, (_, d) => Math.exp(-d / tau) + tail * Math.exp(-d / tailTau));
  const total = w.reduce((s, x) => s + x, 0);
  return w.map((x) => x / total);
}

for (const v of videos) {
  const tf = timeFactor(v._day, v._hour);
  let lifetime;
  if (v.type === "episode") {
    v.durationSec = Math.round(between(45, 80) * 60);
    v.retention = retentionEpisode(v._viral);
    lifetime = 32000 * ytScale(v._day) * tf * v._strength * (v._viral ? 16 : 1);
  } else {
    v.durationSec = Math.round(between(22, 58));
    v.retention = retentionShort(v.durationSec);
    v._ctr = clamp(0.66 + gaussian() * 0.06, 0.45, 0.85); // Shorts: share of feed impressions that were viewed
    const hook = Math.pow(v.retention.s3 / 80, 5.5); // pattern 3
    lifetime = 22000 * ytScale(v._day) * tf * hook * logNoise(0.42) * (v._viral ? 5 : 1);
  }
  const weights = decayWeights(v.type, v._viral);
  const n = DAYS - v._day;
  v.dailyViews = Array.from({ length: n }, (_, d) => Math.max(0, Math.round(lifetime * weights[d] * clamp(1 + gaussian() * 0.15, 0.6, 1.5))));
  v.trafficSources = trafficMix(v.type, v._viral);
  v._lifetime = lifetime;
}

// Pattern 6: second waves. ~12% of videos at a random later date, plus
// 4 older videos whose wave starts in the last week.
// A wave builds for ~4 days, then fades. `size` = extra views as a share of lifetime views.
function addWave(v, startDay, size) {
  const k = 4;
  for (let d = startDay; d < DAYS; d++) {
    const t = d - startDay + 1;
    const shape = ((t / k) * Math.exp(1 - t / k)) / (k * Math.E);
    v.dailyViews[d - v._day] += Math.round(v._lifetime * size * shape * clamp(1 + gaussian() * 0.15, 0.6, 1.5));
  }
}
for (const v of videos) {
  if (v._day < DAYS - 30 && rand() < 0.12) addWave(v, Math.floor(between(v._day + 14, DAYS - 7)), between(0.08, 0.25));
}
const lateCandidates = videos.filter((v) => !v._viral && v._day < DAYS - 28);
for (const v of pickDistinct(lateCandidates.map((_, i) => i), 4).map((i) => lateCandidates[i])) {
  addWave(v, Math.floor(between(DAYS - 12, DAYS - 9)), between(0.2, 0.45));
}

// ---------- Instagram: posts ----------
const igPosts = [];
let reelNo = 1;
let carNo = 1;
const viralEp = episodes.find((e) => e._viral);
let viralReelDone = false;
for (let w = 0; w < 27; w++) {
  const weekDays = [0, 1, 2, 3, 4, 5, 6].map((x) => w * 7 + x).filter((d) => d < DAYS);
  for (const day of pickDistinct(weekDays, Math.min(4, weekDays.length))) {
    const earlier = episodes.filter((e) => e._day < day);
    let parent = earlier.length && rand() < 0.85 ? pickStrong(earlier.slice(-2)) : null;
    if (day > VIRAL_DAY && day - VIRAL_DAY <= 10 && rand() < 0.6) parent = viralEp;
    let [hour, minute] = slot("reel");
    let mult = 1;
    if (parent?._viral && !viralReelDone) {
      [hour, minute] = [20, 0];
      mult = 12;
      viralReelDone = true;
    } else if (parent?._viral) mult = 2.5;
    igPosts.push({
      id: `ig-reel-${String(reelNo++).padStart(3, "0")}`,
      type: "reel",
      caption: parent ? `${pick(REEL_HOOKS)}: ${parent.topic}` : `${pick(REEL_HOOKS)} (behind the scenes)`,
      publishedAt: iso(day, hour, minute),
      parentEpisodeId: parent?.id ?? null,
      _day: day, _hour: hour, _mult: mult,
    });
  }
  for (const day of pickDistinct(weekDays, Math.min(2, weekDays.length))) {
    const earlier = episodes.filter((e) => e._day < day);
    const parent = earlier.length && rand() < 0.5 ? earlier.at(-1) : null;
    const [hour, minute] = slot("carousel");
    igPosts.push({
      id: `ig-car-${String(carNo++).padStart(3, "0")}`,
      type: "carousel",
      caption: parent ? `${pick(CAROUSEL_THEMES)}: ${parent.topic}` : pick(CAROUSEL_THEMES),
      publishedAt: iso(day, hour, minute),
      parentEpisodeId: parent?.id ?? null,
      _day: day, _hour: hour, _mult: 1,
    });
  }
}
igPosts.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));

const SPLIT = {
  reel: { likes: 0.72, comments: 0.06, shares: 0.12, saves: 0.1 },
  carousel: { likes: 0.55, comments: 0.05, shares: 0.1, saves: 0.3 },
};
for (const p of igPosts) {
  const tf = timeFactor(p._day, p._hour);
  const reel = p.type === "reel";
  p.reach = Math.round((reel ? 11000 : 7000) * igScale(p._day) * tf * logNoise(reel ? 0.5 : 0.4) * p._mult);
  p.views = Math.round(p.reach * (reel ? between(1.4, 1.9) : between(1.6, 2.4)));
  const er = (0.064 + (0.01 * p._day) / DAYS) * (reel ? 1 : 1.12) * Math.sqrt(tf) * clamp(1 + gaussian() * 0.12, 0.7, 1.35);
  const eng = p.reach * er;
  for (const [k, share] of Object.entries(SPLIT[p.type])) p[k] = Math.round(eng * share * logNoise(0.12));
}

// ---------- Pattern 8: clicks from clips become episode views ----------
const videoById = new Map(videos.map((v) => [v.id, v]));
function addReferral(ep, day, clicks) {
  const i = day - ep._day;
  if (i >= 0 && i < ep.dailyViews.length) {
    ep.dailyViews[i] += clicks;
    return clicks;
  }
  return 0;
}
// Shorts: a share of each day's Short viewers tap through to the episode
for (const v of videos.filter((x) => x.type === "short")) {
  const rate = between(0.01, 0.03);
  const ep = videoById.get(v.parentEpisodeId);
  v.clicksToEpisode = v.dailyViews.reduce((total, views, i) => total + addReferral(ep, v._day + i, Math.round(views * rate)), 0);
}
// Reels and carousels: link-in-bio clicks, spread over 3 days
for (const p of igPosts) {
  if (!p.parentEpisodeId) {
    p.clicksToEpisode = null;
    continue;
  }
  const ep = videoById.get(p.parentEpisodeId);
  const total = p.views * (p.type === "reel" ? between(0.003, 0.008) : between(0.001, 0.003));
  p.clicksToEpisode = [0.6, 0.3, 0.1].reduce((sum, share, i) => sum + addReferral(ep, p._day + i, Math.round(total * share)), 0);
}

// ---------- YouTube: channel per day ----------
const SUB_RATE = { episode: 0.006, viralEpisode: 0.014, short: 0.0016, viralShort: 0.003, catalog: 0.0018 };
const channel = Array.from({ length: DAYS }, (_, d) => {
  const weekend = dowOf(d) >= 5 ? 1.08 : 1;
  const bump = d >= VIRAL_DAY && d < VIRAL_DAY + 40 ? 0.35 * Math.exp(-Math.max(0, d - VIRAL_DAY - 3) / 12) : 0;
  const catalogViews = Math.round(11000 * (1 - (d / DAYS) * 0.15) * weekend * (1 + bump) * clamp(1 + gaussian() * 0.08, 0.8, 1.2));
  return { date: dateOf(d), catalogViews, newVideoViews: 0, _subsRaw: catalogViews * SUB_RATE.catalog, _watchSec: catalogViews * 900, _impr: catalogViews / 0.045 * 0.6 };
});
for (const v of videos) {
  const rate = v.type === "episode" ? (v._viral ? SUB_RATE.viralEpisode : SUB_RATE.episode) : v._viral ? SUB_RATE.viralShort : SUB_RATE.short;
  v._subRate = rate;
  const avgSec = avgWatchedShare(v.retention) * v.durationSec;
  v._avgSec = avgSec;
  v.dailyViews.forEach((views, i) => {
    const c = channel[v._day + i];
    c.newVideoViews += views;
    c._subsRaw += views * rate;
    c._watchSec += views * avgSec;
    c._impr += (views / v._ctr) * 0.8;
  });
}
// Scale subscriber gains so the channel goes from 85,000 to about 112,000
const TARGET_NET = 27000;
const rawTotal = channel.reduce((s, c) => s + c._subsRaw, 0);
const subK = (TARGET_NET + 12 * DAYS) / (0.92 * rawTotal);
let subs = 85000;
for (const c of channel) {
  c.subsGained = Math.round(c._subsRaw * subK * clamp(1 + gaussian() * 0.06, 0.85, 1.15));
  c.subsLost = Math.max(0, Math.round(c.subsGained * 0.08 + 12 + gaussian() * 4));
  subs += c.subsGained - c.subsLost;
  c.subscribers = subs;
  c.views = c.newVideoViews + c.catalogViews;
  c.watchHours = Math.round(c._watchSec / 3600);
  c.impressions = Math.round(c._impr);
}

// Per-video totals, with engagement rates by type
for (const v of videos) {
  const views = v.dailyViews.reduce((s, x) => s + x, 0);
  const ep = v.type === "episode";
  v.totals = {
    views,
    impressions: Math.round((views / v._ctr) * 0.8),
    ctr: round4(v._ctr),
    avgViewDurationSec: Math.round(v._avgSec),
    likes: Math.round(views * (ep ? 0.035 : 0.04) * logNoise(0.15)),
    comments: Math.round(views * (ep ? 0.004 : 0.0015) * logNoise(0.25)),
    shares: Math.round(views * (ep ? 0.003 : 0.004) * logNoise(0.25)),
    subsGained: Math.round(views * v._subRate * subK),
  };
}

// ---------- Instagram: stories ----------
const igStories = [];
let storyNo = 1;
const episodeDaySet = new Map(episodes.map((e) => [e._day, e]));
for (let d = 0; d < DAYS; d++) {
  const count = Number(pickWeighted({ 2: 3, 3: 4, 4: 2 }));
  const promoEp = episodeDaySet.get(d) ?? episodeDaySet.get(d - 1) ?? null;
  for (let k = 0; k < count; k++) {
    const kind = k === 0 && promoEp ? "episode-promo" : pickWeighted({ poll: 3, "behind-the-scenes": 3, "q-and-a": 2, repost: 2 });
    const [hour, minute] = slot("story");
    const reach = Math.round(40000 * igScale(d) * 0.11 * Math.pow(timeFactor(d, hour), 0.7) * logNoise(0.25));
    const interactive = kind === "poll" || kind === "q-and-a";
    igStories.push({
      id: `ig-st-${String(storyNo++).padStart(4, "0")}`,
      kind,
      publishedAt: iso(d, hour, minute),
      parentEpisodeId: kind === "episode-promo" ? promoEp.id : null,
      views: Math.round(reach * between(1.05, 1.25)),
      reach,
      replies: Math.round(reach * between(0.002, 0.006) * (interactive ? 3 : 1)),
      linkClicks: kind === "episode-promo" ? Math.round(reach * between(0.015, 0.035)) : 0,
      exits: Math.round(reach * between(0.05, 0.1)),
      _day: d,
    });
  }
}
igStories.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));

// ---------- Instagram: account per day ----------
const igDaily = Array.from({ length: DAYS }, (_, d) => ({ date: dateOf(d), _postReach: 0, _storyReach: 0, _gainRaw: 25 }));
const SPREAD = [0.6, 0.3, 0.1];
for (const p of igPosts) {
  SPREAD.forEach((s, i) => {
    const day = igDaily[p._day + i];
    if (!day) return;
    day._postReach += p.reach * s;
    day._gainRaw += p.reach * s * (p.type === "reel" ? 0.012 : 0.004);
  });
}
for (const s of igStories) igDaily[s._day]._storyReach += s.reach;
const IG_NET = 12000;
const igRaw = igDaily.reduce((s, x) => s + x._gainRaw, 0);
const igK = (IG_NET + 8 * DAYS) / (0.9 * igRaw);
let followers = 40000;
for (const day of igDaily) {
  day.followersGained = Math.round(day._gainRaw * igK * clamp(1 + gaussian() * 0.08, 0.8, 1.2));
  day.followersLost = Math.max(0, Math.round(day.followersGained * 0.1 + 8 + gaussian() * 3));
  followers += day.followersGained - day.followersLost;
  day.followers = followers;
  day.reach = Math.round((day._postReach * 0.65 + day._storyReach * 0.8 + 2500) * clamp(1 + gaussian() * 0.05, 0.9, 1.1));
  day.profileVisits = Math.round(day.reach * 0.022 * logNoise(0.1));
}

// ---------- Trends (fictional channels) ----------
const lastWeekViews = channel.slice(-7).reduce((s, c) => s + c.views, 0);
const prevWeekViews = channel.slice(-14, -7).reduce((s, c) => s + c.views, 0);
const weekTotals = (endIdx) => Array.from({ length: 8 }, (_, k) => channel.slice(endIdx - 7 * (8 - k), endIdx - 7 * (7 - k)).reduce((s, c) => s + c.views, 0));
const RIVALS = [
  ["Obrolan Senja", "Lifestyle"], ["Bincang Kos-kosan", "Comedy"], ["Rantau Cerita", "Society"],
  ["Gelas Kopi Podcast", "Business"], ["Teras Rumah", "Family"], ["Jalan Pulang", "Mental health"],
  ["Satu Meja Podcast", "News and politics"], ["Kata Anak Muda", "Careers"], ["Sore Tadi", "Pop culture"],
  ["Tanpa Filter", "Interviews"], ["Ngopi Pintar", "Education"],
];
function series(current, growth) {
  // 8 weeks ending at `current`, last step equals `growth`
  const out = [current];
  out.unshift(Math.round(current / (1 + growth)));
  for (let k = 0; k < 6; k++) out.unshift(Math.round(out[0] * (1 + gaussian() * 0.08 - 0.01)));
  return out;
}
const podcastRows = RIVALS.map(([name, category], i) => {
  const weeklyViews = Math.round(2400000 * Math.pow(0.78, i) * logNoise(0.2));
  const growth = clamp(gaussian() * 0.12 + 0.03, -0.25, 0.45);
  const weekly = series(weeklyViews, growth);
  return { name, category, weeklyViews, growthPct: round4(growth), weekly, isUs: false };
});
const ourWeekly = weekTotals(DAYS);
podcastRows.push({
  name: "Ruang Tengah Podcast", category: "Careers", weeklyViews: lastWeekViews,
  growthPct: round4(lastWeekViews / prevWeekViews - 1), weekly: ourWeekly, isUs: true,
});
const byPrev = [...podcastRows].sort((a, b) => b.weekly[6] - a.weekly[6]);
const podcastsTop = [...podcastRows]
  .sort((a, b) => b.weeklyViews - a.weeklyViews)
  .slice(0, 10)
  .map((r, i) => ({ rank: i + 1, prevRank: byPrev.indexOf(r) + 1, ...r }));

const CLIP_LINES = [
  "Pacar minta putus gara-gara cicilan HP", "Bos baru ternyata teman SMA", "Kenapa Gen Z gampang resign",
  "Debat bubur diaduk, edisi kantor", "Nangis di toilet kantor, siapa yang pernah?", "Gaji UMR tapi gaya hidup Jaksel",
  "Pengalaman ditipu lowongan kerja palsu", "Orang tua nggak ngerti kerjaan digital", "Interview kerja paling absurd",
  "Healing ke Bali pakai paylater", "Beda kerja di Jakarta dan Jogja", "Ditanya kapan nikah pas lebaran",
];
const clipRows = CLIP_LINES.map((title, i) => {
  const views = Math.round(3600000 * Math.pow(0.8, i) * logNoise(0.25));
  const growth = clamp(gaussian() * 0.35 + 0.25, -0.2, 1.6);
  return { title, channel: RIVALS[Math.floor(rand() * RIVALS.length)][0], views, growthPct: round4(growth), weekly: series(Math.round(views / 6), growth) };
});
const clipPrev = [...clipRows].sort((a, b) => b.weekly[6] - a.weekly[6]);
const clipsTop = [...clipRows]
  .sort((a, b) => b.views - a.views)
  .slice(0, 10)
  .map((r, i) => ({ rank: i + 1, prevRank: clipPrev.indexOf(r) + 1, ...r }));

// ---------- KPI targets (the plan set at the start of June) ----------
const MONTHS = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
const kpiTargets = MONTHS.map((month, i) => ({
  month,
  subscribers: 85000 + 3600 * (i + 1),
  youtubeViews: [1050000, 1100000, 1200000, 1350000, 1450000, 1500000][i],
  igFollowers: 40000 + 2000 * (i + 1),
  igEngagementRate: 0.07,
}));

// ---------- A/B tests (like YouTube's "Test & Compare") ----------
/*
  Up to 3 variants per video, each shown to an equal share of viewers.
  The winner is the variant with the highest share of watch time (what
  YouTube uses), not CTR: a clickbait title can win clicks and lose watch time.
  Tests run up to 14 days. Patterns built in (with noise):
  - question-style titles get more clicks and keep viewers a bit longer
  - guest close-up thumbnails beat text-heavy ones on watch time
*/
const TITLE_STYLES = {
  question: (t) => (t.endsWith("?") ? t : `${t}: wajar nggak sih?`),
  statement: (t) => t.replace(/\?$/, ""),
  number: (t) => `3 hal soal ${t.replace(/\?$/, "").replace(/^./, (c) => c.toLowerCase())}`,
  quote: (t) => `"Gue nyesel nggak tahu dari dulu": ${t.replace(/\?$/, "")}`,
};
// Short thumbnail text: the topic up to its first filler word ("Burnout di
// umur 24" -> "BURNOUT"). If that leaves one short word, keep 3 words instead.
const FILLER = new Set(["di", "soal", "yang", "dan", "dari", "buat", "atau", "vs", "sama", "ke", "tanpa"]);
function shortText(topic) {
  const words = topic.replace(/[?:,]/g, "").split(" ");
  const cut = words.findIndex((w) => FILLER.has(w.toLowerCase()));
  let pick = words.slice(0, cut === -1 ? 3 : Math.min(cut, 3));
  if (pick.length === 1 && pick[0].length < 6) pick = words.slice(0, 3);
  return pick.join(" ").toUpperCase();
}
const THUMB_STYLES = {
  "guest-closeup": { text: (ep) => ep.guest.name.split(" ")[0].toUpperCase(), colors: ["#2f3e5c", "#3f6b5a"] },
  "text-heavy": { text: (ep) => shortText(ep.topic), colors: ["#c9a227", "#8a4b3c"] },
  "no-text": { text: () => "", colors: ["#5b4b8a", "#7d8590"] },
};
const CTR_LIFT = { question: 1.12, statement: 1, number: 1.06, quote: 1.03, "guest-closeup": 1.08, "text-heavy": 1.04, "no-text": 0.95 };
const WATCH_LIFT = { question: 1.05, statement: 1, number: 0.98, quote: 0.97, "guest-closeup": 1.06, "text-heavy": 0.93, "no-text": 1 };
// What each test compares: [element, variants as [titleStyle, thumbStyle]]
const TEST_PLANS = [
  ["title", [["statement", "guest-closeup"], ["question", "guest-closeup"]]],
  ["thumbnail", [["statement", "text-heavy"], ["statement", "guest-closeup"], ["statement", "no-text"]]],
  ["title", [["number", "text-heavy"], ["question", "text-heavy"], ["statement", "text-heavy"]]],
  ["title and thumbnail", [["question", "guest-closeup"], ["quote", "text-heavy"]]],
  ["thumbnail", [["question", "guest-closeup"], ["question", "text-heavy"]]],
  ["title", [["quote", "guest-closeup"], ["question", "guest-closeup"], ["number", "guest-closeup"]]],
  ["title", [["statement", "no-text"], ["question", "no-text"]]],
  ["thumbnail", [["number", "text-heavy"], ["number", "guest-closeup"], ["number", "no-text"]]],
];
// 6 finished tests spread over the period, 2 still running on the latest episodes
const testEpisodes = [
  ...episodes.filter((e, i) => i % 8 === 3 && !e._viral && e._day < DAYS - 21).slice(0, 6),
  ...episodes.slice(-2),
];
const abTests = testEpisodes.map((ep, i) => {
  const [element, plan] = TEST_PLANS[i];
  const endDay = ep._day + 14;
  const running = endDay > DAYS - 1;
  const days = Math.min(14, DAYS - ep._day);
  const totalImpr = Math.round(ep._ctr > 0 ? (32000 * ytScale(ep._day) * ep._strength * (days / 14) * 0.9) / ep._ctr : 0);
  const variants = plan.map(([titleStyle, thumbStyle], k) => {
    const impressions = Math.round(totalImpr / plan.length);
    const ctr = ep._ctr * CTR_LIFT[titleStyle] * CTR_LIFT[thumbStyle] * clamp(1 + gaussian() * 0.05, 0.85, 1.15);
    const clicks = Math.round(impressions * ctr);
    const thumb = THUMB_STYLES[thumbStyle];
    return {
      id: String.fromCharCode(65 + k),
      label: `${titleStyle} title, ${thumbStyle.replace("-", " ")} thumbnail`,
      title: TITLE_STYLES[titleStyle](ep.topic),
      thumbnailText: thumb.text(ep),
      // In a title-only test every variant keeps the same thumbnail
      thumbnailColor: element === "title" ? thumb.colors[0] : thumb.colors[k % thumb.colors.length],
      traits: { titleStyle, thumbnailStyle: thumbStyle },
      impressions,
      clicks,
      ctr: round4(clicks / impressions),
      _watch: clicks * WATCH_LIFT[titleStyle] * WATCH_LIFT[thumbStyle] * clamp(1 + gaussian() * 0.04, 0.9, 1.1),
    };
  });
  const totalWatch = variants.reduce((a, v) => a + v._watch, 0);
  for (const v of variants) {
    v.watchTimeShare = round4(v._watch / totalWatch);
    delete v._watch;
  }
  const ranked = [...variants].sort((a, b) => b.watchTimeShare - a.watchTimeShare);
  const lead = ranked[0].watchTimeShare - ranked[1].watchTimeShare;
  // YouTube only names a winner when the lead is clear; 3 points is our bar
  const status = running ? "running" : lead >= 0.03 ? "winner" : "inconclusive";
  return {
    id: `ab-${String(i + 1).padStart(2, "0")}`,
    videoId: ep.id,
    element,
    startDate: dateOf(ep._day),
    endDate: dateOf(endDay), // planned end; running tests end after 30 Nov
    status,
    decidedBy: "watchTimeShare",
    variants,
    winner: status === "winner" ? ranked[0].id : null,
    leadPts: round4(lead),
  };
});

// ---------- Scheduled content (next 7 days, for "Upcoming Content") ----------
const nextTopics = topicPool.length >= 2 ? topicPool.slice(0, 2) : ["Kerja sambil kuliah", "Resolusi karier 2027"];
const scheduled = [
  { day: DAYS, hour: 19, platform: "youtube", type: "episode", title: `Eps ${epNo}: ${nextTopics[0]} ft. ${GUESTS[episodes.length % GUESTS.length][0]}` },
  { day: DAYS, hour: 20, platform: "instagram", type: "reel", title: `Teaser: ${nextTopics[0]}` },
  { day: DAYS + 1, hour: 19, platform: "youtube", type: "short", title: `${pick(SHORT_HOOKS)} | Eps ${epNo}` },
  { day: DAYS + 2, hour: 12, platform: "instagram", type: "carousel", title: `5 takeaway dari Eps ${epNo}` },
  { day: DAYS + 2, hour: 20, platform: "instagram", type: "reel", title: `Momen paling relate: ${nextTopics[0]}` },
  { day: DAYS + 3, hour: 19, platform: "youtube", type: "episode", title: `Eps ${epNo + 1}: ${nextTopics[1]} ft. ${GUESTS[(episodes.length + 1) % GUESTS.length][0]}` },
  { day: DAYS + 4, hour: 20, platform: "youtube", type: "short", title: `${pick(SHORT_HOOKS)} | Eps ${epNo + 1}` },
].map((s, i) => ({
  id: `plan-${String(i + 1).padStart(2, "0")}`,
  platform: s.platform,
  type: s.type,
  title: s.title,
  scheduledAt: iso(s.day, s.hour, 0),
  parentEpisodeId: null, // the episodes these clips come from are not published yet
  status: "scheduled",
}));

// ---------- Write files ----------
const strip = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith("_")));
const write = (name, data) => writeFileSync(new URL(name, OUT), JSON.stringify(data, null, 1) + "\n");
mkdirSync(OUT, { recursive: true });

write("meta.json", {
  podcast: "Ruang Tengah Podcast",
  handles: { youtube: "@ruangtengah.pod", instagram: "@ruangtengah.pod" },
  honestyLabel: "Fictional podcast · Simulated data",
  period: { start: dateOf(0), end: dateOf(DAYS - 1) },
  today: dateOf(DAYS - 1),
  timezone: "Asia/Jakarta (WIB, UTC+7)",
  seed: SEED,
  viralEpisodeId: viralEp.id,
  definitions: {
    dailyViews: "Views per day; index 0 is the publish date (WIB), the last value is 30 Nov 2026.",
    ctr: "Episodes: impressions click-through rate. Shorts: share of Shorts-feed impressions that were viewed.",
    retention: "Percent of viewers still watching at the start, 3s, 30s and at 25/50/75/100% of the video. s30 is null for Shorts under 30s.",
    trafficSources: "Share of lifetime views by source; sums to 1.",
    clicksToEpisode: "Shorts: taps on the Short's related-video link to its parent episode. Reels and carousels: link-in-bio clicks to the episode. Both are counted in the episode's dailyViews.",
    abTests: "Like YouTube Test & Compare: up to 3 variants with equal impressions; the winner has the highest watch time share and leads by 3+ points. status: running, winner or inconclusive.",
    igEngagementRate: "(likes + comments + shares + saves) / reach, computed from sums.",
    igPostMetrics: "Lifetime totals as of 30 Nov 2026, attributed to the publish date.",
    catalogViews: "Views on videos published before 1 Jun 2026.",
  },
});
write("youtube_channel_daily.json", channel.map(strip));
write("youtube_videos.json", videos.map((v) => ({ parentEpisodeId: null, clicksToEpisode: null, ...strip(v) })));
write("instagram_account_daily.json", igDaily.map(strip));
write("instagram_posts.json", igPosts.map(strip));
write("instagram_stories.json", igStories.map(strip));
write("trends.json", { asOf: dateOf(DAYS - 1), week: `${dateOf(DAYS - 7)} to ${dateOf(DAYS - 1)}`, podcasts: podcastsTop, clips: clipsTop });
write("kpi_targets.json", kpiTargets);
write("ab_tests.json", abTests);
write("scheduled_content.json", scheduled);

console.log(
  `Wrote src/data: ${episodes.length} episodes, ${videos.length - episodes.length} Shorts, ` +
    `${igPosts.length} IG posts, ${igStories.length} stories. Subs ${channel[0].subscribers} to ${subs}, followers ${igDaily[0].followers} to ${followers}.`
);
