# Portfolio — Build Plan

> Rencana kerja dan status build. Acuan desain ada di [DESIGN-DIRECTION.md](DESIGN-DIRECTION.md).
> Update file ini setiap ada fase selesai, keputusan baru, atau perubahan rencana.

**Status legend:** ✅ selesai · 🔍 sedang direview · 🚧 dikerjakan · ⏸ menunggu · ⏳ belum mulai

---

## Cara kerja

1. Semua pekerjaan dilakukan **langsung di branch `main`**. Tidak ada branch baru tanpa persetujuan Endah (lihat [CLAUDE.md](CLAUDE.md)).
2. Setiap fase dikerjakan, lalu **direview satu per satu** sebelum lanjut ke fase berikutnya.
3. Keputusan yang diambil saat review dicatat di **Decision log** (bagian bawah).
4. Pertanyaan yang belum dijawab dicatat di **Open questions**.
5. Kalau implementasi beda dari DESIGN-DIRECTION.md, catat di sini dan update dokumen desainnya.

---

## Ringkasan fase

| # | Fase | Status |
|---|---|---|
| 0 | Setup project (Astro) | ✅ (deploy preview belum ada) |
| D | **Desain + design system di Penpot (oleh Endah)**, mengikuti arah baru | 🚧 |
| 1 | Foundation: token, modul grid Mistral, navbar, base path, deploy preview GitHub Pages | 🚧 base path & deploy selesai; token menunggu fase D |
| 2 | Layout: footer band, BlockStack, GridDots, page transition | ⏳ |
| 3 | Konten statis semua halaman | ⏳ |
| 4 | UI Exploration: grid live components + pop up | ⏳ |
| 5 | Work: globe WebGL + template case study | ⏳ |
| 6 | Kanvas draggable: About + game 404 | ⏳ |
| 7 | Mascot: Rive state machine | ⏳ |
| 8 | Polish: preloader, animasi hero, performa, a11y, mobile, reduced-motion, OG image | ⏳ |
| 9 | User test, iterasi, pindah ke VPS + domain, launch | ⏳ |

---

## Fase 0 — Setup project ✅ (dibuat ulang dengan Astro)

> Versi Next.js lama ada di repo `endahbyu/nextjs.Portfolio`. Repo ini mulai dari nol dengan Astro (lihat Decision log 2026-12-01).

- [x] Astro 7 (static output) + TypeScript strict + `astro check`
- [x] Alias import `@/*`
- [x] Content collection `projects` dengan schema frontmatter (`src/content.config.ts`)
- [x] Sitemap (`@astrojs/sitemap`), canonical + OG meta di `BaseLayout`
- [x] Halaman awal: Home, Work, Case study, About, 404 (placeholder)
- [x] Push ke `main`

---

## Fase D — Desain di Penpot 🚧

Endah mendesain halaman dan design system di **Penpot**, mengikuti DESIGN-DIRECTION.md versi 2026-12-02
(grid modul Mistral, ramp oranye, Geist, mascot line-art). Setelah selesai, Claude membaca desainnya
lalu menyesuaikan kode agar sama persis dengan desain.

- [ ] Design system: warna (netral + ramp oranye), tipografi, modul 120/60, sel, block, komponen
- [ ] Desain halaman: Home, Work (globe + fallback list), Case study, UI Exploration (grid + pop up), About, Contact, 404
- [ ] Siapkan handoff ke kode (lihat di bawah)

**Handoff Penpot → kode:**
- **Design tokens:** buat token di panel Tokens Penpot (warna, tipografi, spacing), lalu export sebagai JSON
  dan simpan di `design/tokens.json`. File ini jadi sumber untuk `src/styles/tokens.css`.
- **Halaman & komponen:** kirim link view-only file Penpot, atau export board per halaman (PNG/SVG) ke `design/screens/`.
  Nilai detail (spacing, ukuran, CSS) dicek lewat Inspect mode.
- **Opsional:** sambungkan Penpot MCP supaya Claude bisa membaca file Penpot langsung.

---

## Fase 1 — Foundation ⏸

> ⚠️ Token di scaffold Astro sekarang masih **placeholder generik** (font serif, dark mode, grid 12 kolom).
> Harus diganti ke sistem DESIGN-DIRECTION.md §4, lalu disesuaikan lagi dengan design system Penpot setelah Fase D.

**Tujuan:** semua fondasi visual siap dipakai komponen lain, dan preview online sudah jalan.

| Item | File | Status |
|---|---|---|
| Base path dari env `SITE_URL` / `BASE_PATH` (default `https://endahbyu.github.io` + `/Portfolio`) | `astro.config.mjs` | ✅ |
| Helper `withBase()` / `stripBase()`, semua link & aset sudah lewat helper | `src/lib/url.ts` | ✅ |
| Workflow deploy GitHub Pages (push ke `main` → build → publish) | `.github/workflows/deploy-pages.yml` | ✅ |
| Design tokens **3 lapis (primitive → semantic → component)**: warna netral + ramp oranye, modul 120/60, spacing 4px, type scale, motion | `src/styles/tokens.css` | ⏳ ganti dari placeholder |
| Reset + kelas tipografi (`display`, `h2`, `eyebrow`, dll.) | `src/styles/global.css` | ⏳ |
| Motion tokens untuk JS (ease, durasi, spring) | `src/scripts/motion.ts` | ⏳ |
| Font Geist Sans + Geist Mono (Astro Fonts API) | `astro.config.mjs`, `BaseLayout.astro` | ⏳ |
| Font Geist Pixel | — | ⏳ dimuat hanya di preloader & 404 |
| Sel & grid Mistral (`Section`, `Cell`, kolom samping, hairline) | `src/components/layout/` | ⏳ |
| Navbar 48px dengan sel ber-divider (Home · Work · UI Exploration · About · Contact) | `src/components/layout/Navbar.astro` | ⏳ |
| Matikan dark mode | `src/styles/tokens.css` | ✅ |

**Langkah manual oleh Endah (sekali saja):** di GitHub, buka *Settings → Pages → Build and deployment → Source* dan pilih **GitHub Actions**. Repo sudah public, jadi Pages gratis.

**Cek wajib:**
- [x] `npm run build` lolos (sudah termasuk `astro check`)
- [x] Build dengan base `/Portfolio` dites di browser lokal: CSS, link nav, case study, dan 404 tidak ada yang 404
- [ ] Preview online di `endahbyu.github.io/Portfolio/` jalan (setelah Pages diaktifkan)
- [ ] Komponen tidak memakai primitive atau nilai mentah secara langsung (lihat DESIGN-DIRECTION.md §4.0)
- [ ] Cek visual di browser (desktop + mobile)

**Definition of done:** token disetujui, grid dan navbar disetujui secara visual, build lolos, preview online jalan.

---

## Fase 2 — Layout 🚧

- [x] Navbar sticky dengan jam Kuala Lumpur + CTA *Work with me*
- [x] About slide panel di `/about/`
- [x] Ruler atas di hero + ruler scroll di kiri (desktop)
- [x] Footer grid sel + wordmark "design" interaktif (menggantikan band oranye bergaris)
- [ ] `BlockStack`: tumpukan block oranye selebar modul (termasuk setengah block & diamond)
- [ ] `GridDots`: titik hitam 4px di persimpangan, fade-in saat load
- [ ] Page transition pakai Astro View Transitions (`<ClientRouter />`)
- [ ] Sticky side nav untuk case study (section marker)

---

## Fase 3 — Konten statis ⏳

- [ ] Tambah `@astrojs/mdx` dan `@astrojs/react`
- [ ] Collection `projects` (sudah ada): sesuaikan schema dengan template case study (timeline, tools, tim) dan kategori **UI/UX · Web · Editorial**
- [ ] Collection baru `exploration` (nama, tag interaksi, catatan desain, daftar state)
- [ ] Pindahkan 3–4 case study dari endahdesign.framer.ai
- [x] Home: Hero, (01) Selected work, (02) UI Exploration, (03) Approach, (04) Contact — copy masih placeholder
- [ ] Halaman: Work (fallback list dulu), Case study, UI Exploration, About, Contact, 404 — tanpa animasi besar
- [ ] Metadata dasar per halaman

---

## Fase 4 — UI Exploration ⏳

- [ ] Grid 3 kolom sel seragam, live component di-mount saat masuk layar
- [ ] Bar hover (nama + replay/open); di HP nama selalu tampil
- [ ] Filter chip per jenis interaksi
- [ ] Pop up: stage + panel catatan, focus trap, Esc / klik luar / × untuk menutup
- [ ] Halaman statis per komponen di `/ui-exploration/[slug]` (grid + pop up terbuka)
- [ ] Teaser 2–3 komponen di Home

---

## Fase 5 — Work ⏳

- [x] Globe WebGL (Three.js): dinding tile menggulung di silinder, kamera perspektif, tak berujung
- [ ] Cluster case study (besar) + UI Exploration (kecil), duplikat dijauhkan
- [x] Navigasi: drag + inertia, scroll, keyboard, drift saat diam (mati saat reduced-motion)
- [x] Menu kategori yang "menerbangkan" globe ke project (tombol Index)
- [ ] Klik case study → shared element ke halaman case study; klik UI Exploration → pop up
- [x] Fallback grid list (mobile lemah, reduced-motion, tanpa WebGL)
- [ ] Template case study 8 bagian + sticky side nav

---

## Fase 6 — Kanvas draggable ⏳

- [x] Kanvas window di Contact (Home): drag title bar, panah keyboard, tray minimise, reset, list view — vanilla JS, tanpa library
- [ ] Komponen `DraggableCanvas` (Motion: drag + inertia, klik naik ke atas, kontrol keyboard)
- [ ] About: kartu tools, buku/majalah, fun facts
- [ ] 404: game menyusun block → mascot bangun → tombol *Back home* (selalu terlihat sejak awal)

---

## Fase 7 — Mascot ⏳

**Butuh dari Endah dulu:** file `.riv` dengan state machine `Mascot` (dibuat lewat Rive CLI di Mac).

- [ ] Komponen `Mascot` (Rive runtime di React island + fallback SVG statis, dimuat saat terlihat)
- [ ] Sambungkan input: `pointerX`, `pointerY`, `isHover`, `click`, `page`, `idleTime`
- [ ] `transition:persist` supaya mascot tidak di-load ulang antar halaman
- [ ] Pasang di Home dulu (rebahan di atas BlockStack), lalu halaman lain sesuai tabel pose di DESIGN-DIRECTION.md §5

---

## Fase 8 — Polish ⏳

- [ ] Preloader (kunjungan pertama saja, maks 1.5 detik): canvas grid + Geist Pixel + mascot guling
- [ ] Animasi hero: block muncul satu per satu → titik fade-in → mascot mendarat
- [ ] Lighthouse mobile 90+, LCP < 2.5s
- [ ] Audit a11y (keyboard, kontras, alt text, focus ring)
- [ ] Cek reduced-motion di semua halaman
- [ ] Cek mobile (tanpa hover)
- [ ] OG image per halaman, per case study, dan per komponen
- [ ] Analytics (Plausible / Umami)

---

## Fase 9 — Test, VPS & launch ⏳

- [ ] Test ke 3–5 orang (termasuk non-designer)
- [ ] Iterasi dari feedback
- [ ] Port deployment ke VPS (static): GitHub Actions → copy `dist/` ke `/var/www/portfolio/releases/<sha>` → symlink `current` → health check → rollback kalau gagal. Caddy `file_server`, tanpa Node service. File acuan ada di repo lama (`.github/workflows/deploy.yml`, `deploy/Caddyfile`, `deploy/setup-server.sh`). Tes workflow-nya dulu dengan `act`.
- [ ] Ganti `site` ke domain final dan `base: '/'`
- [ ] Hubungkan domain
- [ ] Launch

---

## Aset dari Endah

- [ ] Mascot vektor (line-art, kacamata), per layer
- [ ] File Rive: state machine `Mascot` + pose per halaman
- [ ] Pilihan 3–4 case study
- [ ] Mockup resolusi tinggi (6 gambar/video per project untuk cluster globe)
- [ ] Daftar UI components + catatan desain + tag interaksi
- [ ] Isi kanvas About: tools, buku/majalah, fun facts
- [ ] Positioning satu kalimat + copy Services
- [ ] Bio, foto, CV PDF, link sosial
- [ ] Nama domain

---

## Open questions

| # | Pertanyaan | Fase |
|---|---|---|
| 1 | Breakpoint pergantian modul 120 → 60px di 1024px (seperti Mistral) oke, atau ikut desain Penpot? | 1 |
| 2 | `--dur-slow` 700ms oke? | 1 |
| 3 | Kontras ramp oranye: perlu fine-tune setelah dicoba di Penpot? | D |
| 4 | Domain final untuk tahap VPS? | 9 |

**Sudah terjawab (2026-12-02):**
- Warna teks sekunder (`--color-text-muted`) → `#71717A` (ikut Mistral, lolos AA).
- Kategori karya → **UI/UX · Web · Editorial** (editorial ikut tampil).
- Tailwind → tidak dipakai; CSS variables + scoped style.
- `site` → GitHub Pages (`endahbyu.github.io`, base `/Portfolio`) dulu, domain final saat pindah ke VPS.

---

## Decision log

| Tanggal | Keputusan | Alasan |
|---|---|---|
| 2026-10-19 | Konsep "Sketchbook seorang designer", monokrom + mascot | Target studio kreatif, butuh craft + personality |
| 2026-10-19 | Font: Geist, Geist Mono, Geist Pixel | Satu keluarga, free commercial use |
| 2026-10-19 | Framework: Next.js (bukan Vite/Vue) | SEO + OG per case study, page transition, ekosistem animasi React |
| 2026-10-19 | Animasi: GSAP + Motion + Lenis, mascot pakai Rive | Scroll presisi, gesture/drag, mascot interaktif |
| 2026-10-19 | Menu: Home, Work, Playground, About, Contact | Request Endah |
| 2026-10-19 | Bahasa situs: English | Target studio internasional |
| 2026-10-19 | Grid kolom ikut token `--grid-cols` (1 / 2 / 3) | Komponen nggak perlu class responsif masing-masing |
| 2026-10-19 | Spring di `lib/motion.ts`, bukan CSS | Spring hanya dipakai lewat JS |
| 2026-10-19 | Deploy ke VPS sendiri (Caddy + systemd + GitHub Actions self-hosted runner), bukan Vercel | Server sudah ada, kontrol penuh |
| 2026-10-19 | Desain + design system dibuat dulu di pen.dev, kode menyusul | Design-first, kode jadi implementasi dari desain |
| 2026-12-01 | **Ganti framework: Next.js → Astro** (menggantikan keputusan 2026-10-19) | Portfolio mayoritas konten statis; Astro kirim nol JS by default, interaktivitas cukup lewat islands |
| 2026-12-01 | Page transition pakai Astro View Transitions | Bawaan Astro, termasuk shared element |
| 2026-12-01 | Drag playground pakai GSAP Draggable + Inertia (bukan Motion/Framer) | Tidak perlu React; satu library dengan animasi scroll |
| 2026-12-01 | Rive pakai runtime vanilla `@rive-app/canvas` | Tidak perlu React |
| 2026-12-01 | Deploy VPS: Caddy serve static `dist/`, tanpa Node service | Output Astro static, setup server lebih simpel |
| 2026-12-02 | Tool desain: **Penpot** (menggantikan pen.dev) | Endah mendesain di Penpot; tokens di-export ke `design/tokens.json` |
| 2026-12-02 | **Konsep hybrid baru** (menggantikan "Sketchbook monokrom"): grid/block Mistral sebagai tulang punggung, Paper Mono sebagai aksen, globe Griflan untuk Work, bencho.dev untuk UI Exploration, mascot sebagai identitas | Hasil sesi brainstorming; tetap terstruktur, tapi lebih berani dan punya ciri |
| 2026-12-02 | Target: studio kreatif (utama) + klien freelance; studio menang kalau berebut | Klien dilayani lewat Services + CTA *Work with me* |
| 2026-12-02 | Grid **persis Mistral**: modul 120px / 60px, spacing 4px, hairline `#E4E3DE`, titik hitam 4px, tanpa hover oranye | Endah suka grid & block Mistral apa adanya |
| 2026-12-02 | Warna: netral off-white ala Mistral + **ramp oranye sendiri** (brand `#F25A1F`); semua halaman terang | Satu keluarga dengan Mistral tapi tidak identik |
| 2026-12-02 | Tipografi tetap Geist, dengan skala ukuran ala Mistral | Pembeda dari Mistral |
| 2026-12-02 | Mascot: desain sendiri, **line-art** (bukan pixel art), kacamata, hitam/putih; kepribadian cute, santai, penasaran, gampang kaget; berinteraksi dengan block oranye | Kontras mascot lentur vs block kaku jadi signature |
| 2026-12-02 | Hover mascot: kaget → malu-malu atau melambai | Request Endah |
| 2026-12-02 | Menu: Home · Work · **UI Exploration** · About · Contact; Playground dihapus | UI components buatan sendiri = bukti craft terkuat |
| 2026-12-02 | UI Exploration: **live components** di grid sel ala bencho.dev, klik membuka **pop up** dengan URL sendiri (halaman statis per komponen) | Bisa langsung dicoba, link bisa dibagikan |
| 2026-12-02 | Work: **globe tak berujung ala Griflan** (WebGL/Three.js, bukan WebGPU) berisi case study + UI Exploration, tema terang, fallback grid list | Griflan wajib WebGPU dan tidak punya fallback |
| 2026-12-02 | Kanvas draggable dipakai di About (tools, buku, fun facts) dan 404 (game menyusun block) | Menggantikan halaman Playground |
| 2026-12-02 | Stack islands: **React + Motion + Three.js + Rive runtime** (menggantikan keputusan 2026-12-01 soal GSAP Draggable & Rive vanilla); tanpa Lenis/GSAP dulu | Globe, kanvas, live components, dan mascot lebih mudah dalam satu ekosistem React |
| 2026-12-02 | Konten pakai MDX di repo, **tanpa CMS** dulu (Keystatic kalau nanti perlu) | Satu editor, jarang update |
| 2026-12-02 | **Preview di GitHub Pages** (`/Portfolio/` base path) dulu; VPS setelah fix | Endah belum mau langsung pakai VPS |
| 2026-12-02 | `act` hanya dipakai saat mengubah workflow GitHub Actions | Tidak perlu di alur harian |
| 2026-12-02 | **Semua pekerjaan di branch `main`**; branch baru hanya dengan persetujuan Endah | Request Endah |
| 2026-12-02 | **Semantic design system**: token 3 lapis (primitive → semantic → component), komponen hanya memakai semantic/component; struktur yang sama di Penpot | Terstruktur, rapi, mudah di-maintain; ganti warna cukup satu baris |
| 2026-12-02 | Base path lewat env `SITE_URL` / `BASE_PATH` + helper `withBase()` | Pindah GitHub Pages → VPS cukup ganti env, tanpa ubah kode |
| 2026-12-06 | **Home redesign** dibangun di kode setelah review Figma: navbar sticky + jam KL, About panel `/about/`, ruler atas + ruler scroll kiri, (01) Selected work row, (02) UI Exploration, (03) Approach + ikon isometrik, (04) Contact kanvas window, footer grid + wordmark | Hasil sesi grill + critique; referensi imdaryl.com, scrollbar-but-cooler, labs.griflan.com, try.link-kit.com, heronaiapp.com, paper.design/mono |
| 2026-12-06 | Section Services, About snippet, dan band oranye footer dihapus dari Home | Services & bio pindah ke About panel; footer diganti grid + wordmark |
| 2026-12-06 | Tab "All" di UI Exploration dihapus; kategori pertama terpilih default | Grid lebih fokus |
| 2026-12-06 | Tipografi: style baru `Label/Mono`; H3/H4 tracking -1%; Body tracking 0; Label/Count Regular; class peran `.t-*` di `global.css` | Hierarki lebih jelas (review better-interface / awwwards) |
| 2026-12-06 | Interaksi drag/ruler di Home pakai vanilla JS, bukan React island | Ringan, tanpa dependency; cukup untuk kebutuhan ini |
| 2026-12-06 | ~~Garis metrik wordmark di kode digeser 15.6px dari Figma~~ → dibatalkan: glyph di kode turun 14px dari Figma, sekarang disamakan; garis metrik Figma dikoreksi 1.6px | Figma = sumber kebenaran |
| 2026-12-06 | Ruler kiri digambar skala halaman (bukan scrollbar mini); scrollbar bawaan tetap tampil; section tidak di-padding 24px (ruler menimpa), kecuali footer | Ikuti Figma 75:249 |
| 2026-12-06 | UI Exploration: bg default, header eyebrow + H2 kiri, tombol "See all" (→ /work/ sementara) kanan, tab di bawah; sel mulai dari x=0 | Ikuti Figma 62:85 |
| 2026-12-06 | Tombol "View as list" di Contact disembunyikan secara visual, muncul saat difokus keyboard | Tidak ada di Figma, tapi tetap dibutuhkan untuk aksesibilitas |
| 2026-12-06 | Hero maks 700px, konten di baris tengah (140fr / auto / 106fr); footer Based in "KL, Malaysia" + nama kota muted | Ikuti Figma |
| 2026-12-06 | UI Exploration: 18 item placeholder (Carousel 7 · Button 5 · WebGL 6, urutan tab ikut Figma, Carousel default); sel 446×700 dengan preview fleksibel, pin di bawah navbar | Carousel dengan 3 item terlihat kosong; ikut Figma 10:105 |
| 2026-12-06 | Fix halftone wordmark: mask dipindah ke grup pembungkus | Mask ikut ter-offset sehingga shadow hampir hilang |
| 2026-12-06 | Ruler kiri hanya di hero & footer (statis, gaya px ruler hero); label section, cursor, dan drag-scroll dihapus — scrollbar custom di-skip dulu | Fitur scrollbar belum berfungsi seperti yang diinginkan |
| 2026-12-06 | Footer Based in: satu baris "Kuala Lumpur, Malaysia" | Ikuti desain terbaru |
| 2026-12-06 | Kanvas ala paper.design/mono: grid 1px 12×24 di body pakai oranye soft (`--orange-25`); label & halftone `--orange-75` | Permintaan Endah: canvas seperti Paper, warna utama oranye dibuat lebih soft |
| 2026-12-06 | Wordmark dibangun ulang mengikuti nilai live Paper: garis dashed 3 2, label 10px mono, outline 0.5px, ujung handle 4.5px, anchor 5px (diamond oranye), halftone canvas berbasis blur; frame crosshair/tick dihapus | Agar benar-benar mirip Paper |
| 2026-12-06 | Grid oranye di body dibatalkan; gaya Paper (grid 12×24 oranye soft, border & bayangan jendela `--orange-75`) hanya di section Contact. Token `--color-grid-paper` dihapus, `--color-canvas-window` ditambah | Koreksi Endah: yang dimaksud warna ala Paper hanya untuk Contact |
| 2026-12-06 | Figma disinkronkan dengan code: variabel `orange/25`, `orange/75`, `color/canvas/grid` (dulu `color/grid/paper`), `color/canvas/window`, `color/guide`, `color/guide-label`; grid Contact 12×24; chrome jendela Default + tab tray oranye; wordmark gaya Paper (crosshair/tick dihapus); ruler kiri hanya hero + footer. Code: title bar jendela utama kembali hitam seperti Figma | Permintaan Endah: code dan Figma harus singkron |
| 2026-12-06 | Footer › Based in: kota + baris muted live "Sun 6 Dec · 22:49 GMT+8" (tanggal, jam 24 jam, offset, zona Asia/Kuala_Lumpur, update tiap menit); Figma ikut. Halftone wordmark di Figma diganti 3.110 titik hasil algoritma web (1 vector, `color/halftone`) | Permintaan Endah: time zone & date seperti sebelumnya; halftone Figma sama dengan web |
| 2026-12-06 | Wordmark ditiru dari close-up glyph Paper: outline diambil dari file font Geist Medium (anchor hanya di titik ekstrem & sudut, 76 titik, sebelumnya 144), aturan sudut = arah patah; halftone jadi titik kotak di grid selang-seling (step 3.5, maks 1.6px, offset 12/14, blur 3) | Agar konstruksi glyph benar-benar seperti Paper |
| 2026-12-06 | Figma wordmark (72:296) disinkronkan dengan geometri baru: outline, handle, anchor sudut/halus, 88 ujung handle (ring `color/bg/default` + stroke `color/text/default` 0.5), halftone 4.012 titik kotak | Code dan Figma tetap singkron |
| 2026-12-06 | Jam navbar jadi jam digital live `03:33:45 AM` (detik berjalan) mengikuti zona waktu tiap pengunjung, bukan lagi jam KL; tooltip menyebut zonanya. Figma 65:10174 ikut | Permintaan Endah |
| 2026-12-06 | Jam navbar: tooltip native `title` diganti tooltip custom (hitam, muncul langsung saat hover/fokus keyboard, `role=tooltip`); jam bisa difokus dengan Tab | `title` bawaan lambat muncul dan tidak ada di layar sentuh |
| 2026-12-06 | About panel › services jadi gaya daftar isi editorial (ref. labs.griflan.com/about): label mono oranye `--color-text-accent` (orange-500, kontras ≥4.5:1), garis di atas daftar, baris rapat 16px dengan nomor 01–04 mono muted; jarak besar hanya antar grup | Permintaan Endah: hierarchy lebih jelas, gap terlalu jauh |
| 2026-12-06 | About panel › services: nomor 01–04 dihapus, baris rapat tetap | Permintaan Endah |
| 2026-12-06 | Figma About panel (76:312) disamakan: label services + Contact pakai variabel baru `color/text/accent` (→ orange/500), garis di atas daftar, baris 16/24 padding 7, gap label→daftar 12 | Code dan Figma singkron |
| 2026-12-06 | About panel › Contact disamakan dengan services: label oranye, garis di atas, link dalam baris rapat 16px bergaris bawah; Figma 76:382 ikut (list 146:342) | Permintaan Endah: hierarchy Contact sama dengan services |
| 2026-12-06 | About panel › Contact: baris "CV (PDF) ↗" ditambahkan (buka di tab baru), path di `CONTACT.cv`; `public/cv.pdf` masih placeholder 1 halaman, ganti dengan CV asli | Samakan dengan Figma |
| 2026-12-07 | **Work globe dibangun** (`src/lib/globe.ts`, Three.js vanilla tanpa React): 1 project = cluster 6 tile (2×3), tiap project muncul 2× setengah periode berjauhan, grid lintang/bujur hairline + garis oranye sesekali, koordinat KL di pojok, baris tagline, ticker, tombol Index (daftar isi per disiplin) dan List view. Klik cluster → fokus ala Griflan (pill: ← All · project ▾ · Work with me, pill tag di bawah), scroll/panah pindah project, Esc keluar. **Tanpa link case study** dulu (nanti dedicated page per case). Disiplin baru `web`; field `gallery`; 10 project placeholder. Mobile & reduced-motion default List view | Hasil grill 2026-12-07 + rekaman labs.griflan.com dari Endah |
| 2026-12-07 | Figma: frame baru "Work — globe" (150:342) dan "Work — focus mode" (150:498) di bawah About panel; cluster digambar datar (kelengkungan hanya di WebGL), semua warna dari variabel | Code dan Figma singkron |
| 2026-12-07 | Kelengkungan globe diperkuat: proyeksi orthographic-bola diganti **kamera perspektif + permukaan silinder menggulung** (radius 2000, kamera h800, pitch 60°), cell 680×560, cluster pertama mulai di 60% tinggi layar. Picking pakai ray–silinder; mode fokus tetap datar | Feedback Endah: "kelengkungannya kurang kuat", dibandingkan dengan labs.griflan.com |
| 2026-12-07 | Cluster globe diperkecil ala Griflan: kamera h1050, pitch 63°, FOV 48°, radius 2625; cluster pertama di 68% tinggi layar. Cluster bawah ±26% lebar layar (sebelumnya ±37%), 3 per baris | Feedback Endah: "buat lebih kecil kyk griflan" |
| 2026-12-07 | Globe dibuat lebih realistis: permukaan silinder → **globe** (lengkung ke depan R2625 + ke samping R9000), cluster ikut melengkung dan miring mengikuti garis globe, fade di tepi kiri/kanan layar, baris terjauh tetap tampil sampai horizon (blok project diulang ≥10 baris supaya seam wrap jauh di balik horizon), pitch 66°, baris bawah mulai di 86% tinggi layar. Picking: ray-march + bisection ke permukaan globe | Feedback Endah dengan screenshot Griflan: "buat lebih realistis seperti globe, cluster harus mengikuti bentuk line globe" |
| 2026-12-07 | Lengkung samping globe dibuat lebih datar: radius samping 9000 → 16000; baris tengah/bawah hampir lurus, hanya baris dekat horizon yang sedikit melengkung | Feedback Endah: "buat lengkungan sampingnya lebih datar kyk griflan" |
| 2026-12-07 | Globe menguncup ke atas (kerucut) ala Griflan: kolom mengikuti meridian menuju kutub di balik horizon (lebar samping × cos(lintang), `LAT0` 0.42); dinding juga diulang 3× ke samping supaya seam wrap tidak terlihat di baris jauh yang menyempit | Feedback Endah + video Griflan: "bentuk globe-nya di atasnya kerucut" |
| 2026-12-07 | Kerucut globe dibuat lebih runcing: `LAT0` 0.42 → 0.6 (kutub lebih dekat ke horizon, kolom pinggir lebih miring, baris jauh lebih sempit) | Feedback Endah: "buat kerucutnya lebih runcing kyk griflan" |
| 2026-12-07 | Tile **snap ke grid globe** (sel 120×140, tile 1–2 sel, inset 8; cluster 4×2 sel, pitch 6×4 sel) sehingga konten tidak keluar dari garis. Kerucut sekarang dari **lengkung baris jauh** (radius samping 16000 → 1100 antara sudut 0.38–0.9 rad), bukan dari pemadatan kolom (`LAT0` 0.6 → 0.4), jadi baris jauh tidak penuh cluster; ujung baris jauh memudar lebih awal | Feedback Endah: "placement content harus mengikuti line… content Griflan tidak terlalu banyak" |
| 2026-12-07 | Cluster diperbesar 25% (sel grid 120×140 → 150×175) dengan globe/kamera tetap, sehingga maksimal 3 baris terlihat seperti Griflan (sebelumnya 4) | Feedback Endah: "griflan paling banyak 3 rows, kita sampai 4" |
| 2026-12-07 | Drift globe tanpa jeda: dulu menunggu 2.5 dtk tanpa input, dan loop render berhenti setelah drag dilepas (baru jalan lagi saat ada input). Sekarang momentum meluruh langsung ke kecepatan drift (0.45/frame) ke arah lemparan, loop langsung lanjut saat pointer dilepas | Feedback Endah: "setelah drag, delay-nya lama, dia ga bergerak lagi" |
| 2026-12-07 | Drift dipercepat ±5× (0.45 → 2.2/frame, diukur dari video Griflan). Kerucut diperkuat: fade tepi linear diganti **vignette kerucut** di layar (lebar area terlihat menyempit ke horizon; grid ikut memudar sampai 20%), `LAT0` 0.4 → 0.5 | Feedback Endah: "drift terlalu pelan… kurang kerucut, shadow kanan-kiri diperbaiki" |
| 2026-12-07 | Animasi klik cluster ala Griflan + komponen slider dari Endah: pillow bend saat fly-in/step/out (0.7/1/0.35), texture wipe vertikal di tiap tile saat pindah project (cluster tujuan mulai dengan isi project lama), judul pill bergulir dalam mask (WAAPI). Wheel lock 900 → 1050ms supaya tiap wipe selesai | Permintaan Endah: "animasi mirip Griflan tapi beda sedikit" + code_4.zip |
| 2026-12-07 | About panel dirender di **semua halaman** (BaseLayout), bukan cuma Home/`/about/`. Di Work: About membuka panel di tempat (URL `/about/`), tutup kembali ke `/work/` dan Work aktif lagi di nav; Home saat panel terbuka tetap pindah ke homepage (di Home hanya menutup panel) | Bug: klik About di Work malah ke homepage |
| 2026-12-07 | Step di mode fokus jadi **vertikal di tempat** (bukan kamera geser horizontal): lompat diam ke salinan cluster berikutnya, layout morph dari pola lama ke baru (`uFromLocal`/`uMorph`), wipe tekstur searah scroll (`uDir`), bantal + skala ±6%; garis aksen grid disembunyikan saat fokus; judul pill bergulir searah. About panel: **scrim** gelap 28% (`--color-bg-inverse`) di belakang panel (klik scrim menutup), lebar panel diukur dari tepi kanan link nav terakhir supaya border kanannya sejajar garis nav | Feedback Endah: "efeknya harus vertical, bukan slider horizontal" + "overlay saat about panel aktif, width dan line sejajar" |
| 2026-12-07 | Animasi step horizontal (kamera terbang ke cluster lain) dipakai lagi sebagai **List view**: tombol pojok kanan di globe masuk mode fokus `stepMode: 'fly'` (dari cluster tengah, atau ganti mode kalau sudah fokus); tombol berubah jadi "Globe view". Klik cluster tetap mode `'roll'` (vertikal di tempat); klik cluster lain saat fokus selalu terbang. Grid kartu jadi fallback saja (mobile / reduced motion / tanpa WebGL) | Ide Endah: "animasi scroll sebelumnya dijadikan list view" |
| 2026-12-07 | Mode fokus vertikal dibuat **persis seperti slider code_4**: cluster fokus jadi satu bidang bertekstur cluster terkomposisi (2 canvas 1800px, cur/next), shader fragment & vertex slider apa adanya (wipe `fract(pos)`, bantal sin(y)·0.5 + sin(x)·0.2), fisika scroll slider (target += deltaY·0.001, lerp 0.05, intensitas lerp 0.5, decay 0.98, snap). Intensitas bertanda (scroll bawah maju + membesar, scroll atas mundur + mengecil). Tanpa morph layout/fade. Permukaan diratakan saat fokus (`uFlat`), cluster fokus diperbesar (0.88 lebar / 0.76 tinggi). Lompat ke salinan cluster yang cocok saat diam (kelipatan grid). Cluster lain disembunyikan saat roll | Feedback Endah + video sliders-5: "buat betul2 seperti code itu, lebih besar, tanpa fade, scroll down melembung ke depan, scroll up ke belakang" |
| 2026-12-07 | Sensitivitas wheel di roll focus: **1 notch mouse = 1 project** (deltaMode baris atau |delta| ≥ 50 → target dibulatkan ±1, bantal ±0.5; notch beruntun bertumpuk). Trackpad tetap scrub kontinu, lebih peka (0.001 → 0.0025). Judul pill langsung berganti begitu tujuan diketahui (notch/panah), tidak menunggu ease selesai | Feedback Endah: "naikkan sensitivitas, 1 notch langsung pindah" |
| 2026-12-07 | Roll focus: **jeda kosong antar project** (16% tinggi cluster) di strip gulir, jadi tiap project terbaca terpisah. Cluster fokus **full bleed** ala Griflan (97% lebar / 98.5% tinggi, pill melayang di atasnya). Saat fokus, pill tag bawah, ticker, tombol Index dan List view disembunyikan (tag tetap diumumkan lewat aria-live tersembunyi); List view dibuka dari tampilan globe, keluar fokus lewat ← All / Esc | Feedback Endah + screenshot Griflan: "kasih gap antar content, full width, hapus bagian yang dicoret" |
| 2026-12-07 | Angka koordinat juga disembunyikan saat fokus | Feedback Endah: angka menimpa tile |
| 2026-12-07 | Bantal saat scroll down tidak lagi keluar layar: skala +10% diganti kompensasi perspektif (`uScale` = (jarak − angkat tepi) / jarak − sedikit margin), jadi garis luar cluster tetap di posisi diam sementara tengahnya menggembung ke kamera. Scroll up tetap mengecil seperti slider | Feedback Endah: "saat mencembung pastikan tidak keluar dari screen" |
| 2026-12-07 | Pill fokus: `<select>` native diganti **picker custom** dengan anatomi & perilaku shadcn/Radix Select (trigger + listbox, group + label, item + indikator ✓, panah/Home/End/Enter/Esc/typeahead, `aria-activedescendant`, tutup saat klik di luar/Tab), dibangun vanilla karena project tidak pakai React/Tailwind. Gaya ikut token kita: sudut tajam, hairline `--color-border-strong`, label grup mono oranye, tahun di kanan, highlight `--color-bg-muted`, muncul 160ms ease-out. Tombol "Work with me" di pill dihapus (sudah ada di header) | Feedback Endah: "dropdown ikut design kita, hapus Work with me yang redundant" |
| 2026-12-07 | Nav header lebih besar: `--size-header` 49 → **64px** (sama dengan bar judul page Work), font nav/jam/CTA 16 → **20px** (`--text-body-lg`), padding link 16 → 20px, logo mascot ikut tinggi header (158×63, rasio 5:2). Semua yang memakai `--size-header` (About panel, scrim, hero, stage Work, carousel) ikut otomatis | Ide Endah: "tinggi nav sama dengan header page Work, font 16 → 20" |
| 2026-12-07 | Contact **tertindih** ala paper.design/mono: Hero → Approach dibungkus `.home-sheet` (opaque, z 1, garis bawah strong + bayangan tipis), Contact `position: sticky; bottom: 0; z 0` sehingga diam di bawah viewport sementara tepi sheet meluncur naik membukanya. Garis atas Contact dihapus (tepi sheet yang jadi batas). Jendela tetap bisa di-drag | Permintaan Endah + video Paper: "contact seperti tertindih di bawahnya" |
| 2026-12-07 | Selected work mengikuti referensi Endah: 6 kartu (4 placeholder ikut ditandai `featured`: Banking app, Studio landing page, Product marketing site, Culture magazine), diurutkan bergantian UI/UX → Web → Editorial sehingga mockup phone → browser → spread; project disiplin Web kini dapat mockup browser. Mockup browser: dua baris teks, dan baris penuh tidak lagi menutup border kanan | Screenshot referensi Endah |
| 2026-12-07 | Hero dibersihkan: garis bantu kiri/kanan, busur seperempat lingkaran, titik grid, dan mascot line dihapus. Blok kuning/oranye (termasuk diamond) dan ruler tetap | Feedback Endah: "hapus yang di-mark, biar hero tetap bersih, blok kuning-oranye tetap" |
| 2026-12-07 | Font nav header kembali **16px** (`--text-body`), tinggi 64px tetap. Baris tagline page Work (UI/UX + Web + Editorial · Work · Interfaces with a point of view) **dihapus**: stage globe langsung di bawah nav, `h1` "Work" tetap ada secara visually-hidden | Feedback Endah: "font nav 16px saja, height pertahankan; hapus header Work" |
| 2026-12-07 | Teks link nav: default `--color-text-muted`, item aktif (`aria-current`) dan hover `--color-text-default`, supaya item aktif lebih menonjol. Font 16px berlaku di semua page (header tunggal di BaseLayout) | Feedback Endah |
| 2026-12-07 | **Figma disinkronkan dengan code**: variabel `size/navbar` = 63 (+1px border = header 64), komponen Nav Item (padding 20, label default `text/muted`, Current `text/default`), semua navbar (logo 158×63, item aktif sesuai page); hero bersih di Home dan About; tepi sheet (garis strong + bayangan) di Approach di atas Contact; About panel lebar 561 (sejajar divider nav) + scrim 28%; frame Work tanpa baris tagline, focus mode tanpa koordinat/ticker/Index/List view/tags, cluster diperbesar, pill tanpa "Work with me" + chevron; frame baru "project picker open" | Permintaan Endah: "update seluruh design di code ke Figma" |
| 2026-12-07 | Disiplin **Editorial Design → Graphic Design** di semua teks (label disiplin, hero, bio About, meta deskripsi, ticker Work, judul "Sample Graphic Project"). Layanan Graphic Design di About: Social media posters · Advertising design · Editorial design. ID internal `editorial` dan slug URL `/work/sample-editorial/` dibiarkan supaya link tidak putus | Permintaan Endah |
| 2026-12-07 | Slug project contoh diganti: `/work/sample-editorial/` → **`/work/sample-graphic/`** (file `sample-graphic.md`) | Permintaan Endah |
| 2026-12-07 | Slug project contoh UI/UX diganti: `/work/sample-ui-ux/` → **`/work/sample-uiux/`** (file `sample-uiux.md`), sejajar dengan `sample-graphic` | Permintaan Endah: konsisten |
| 2026-12-07 | **Page transition: block reveal** (dari referensi pegetr-12 / source "block-reveal-page-transition", ditulis ulang tanpa GSAP/React/router): layar dipenuhi kotak seukuran modul (120px desktop, 60px mobile) warna `--color-block-1/2/3`, muncul acak ±0.5s saat klik link internal, browser pindah page (full load), page baru mulai tertutup lalu kotak hilang acak setelah 300ms. Pola warna di-seed lewat sessionStorage supaya kotak yang sama menutup dan membuka. Dilewati: About toggle, link luar, tab baru, PDF, hash di page yang sama, klik dengan modifier. Reduced motion: crossfade view transition 150ms. Failsafe 2.5s, bfcache tidak tertutup. File: `src/components/PageTransition.astro` | Hasil grill dengan Endah: mekanik A, blok oranye/kuning, tanpa jeda, tanpa ClientRouter, ukuran modul, hanya antar page |
| 2026-12-07 | Page transition lebih cepat & gelap: stagger 0.5 → **0.3s**, jeda page baru 300 → **150ms**, flip per kotak 40ms; warna dominan **`--color-bg-inverse` (hitam)**, ±14% kotak aksen `--color-block-2` (oranye tengah yang dicentang Endah) | Feedback Endah: "lebih cepat, dominan hitam, oranye hanya aksen" |
| 2026-12-07 | Aksen oranye di page transition dikurangi 14% → **6%** (±1 dari 16 kotak, ±5 dari 96 di 1440×900) | Feedback Endah: "masih dominan oranye" |
| 2026-12-07 | Aksen page transition: 6% → **±10%**, warnanya acak dari `--color-block-1` (kuning), `--color-block-2` (oranye tengah), `--color-block-3` (oranye tua); dasar tetap hitam | Feedback Endah: "tambah beberapa aksen kuning / turunan oranye dari design system" |
| 2026-12-07 | Page transition lebih smooth (review ala Emil Kowalski): kedip opacity 40ms ease-in-out → **scale 0.85→1 + opacity** dengan ease-out kuat `cubic-bezier(0.23,1,0.32,1)` (180ms masuk, 220ms keluar); urutan acak → **gelombang dari titik klik** + jitter 70ms (keyboard: dari tengah link), page baru terbuka dari titik yang sama; animasi pakai **WAAPI** (jalan di compositor, tidak tersendat saat globe dimuat) dan seluruh uncover dijadwalkan di DOMContentLoaded; **prefetch** link saat hover/touch/focus | Permintaan Endah: "lebih smooth" |
| 2026-12-07 | Timing page transition: gelombang 200 → **300ms**, kotak membuka 220 → **240ms** (kotak menutup 180ms dan jeda 120ms tetap); total ±1.3 detik, arah gelombang dari titik klik lebih terbaca | Review animasi + persetujuan Endah |
| 2026-12-07 | Nav header gaya **heronaiapp.com**: label Geist Mono 14px kapital di kiri atas, sudut kecil 8px (kanan bawah → kanan atas saat hover/aktif), lebar sel minimal 1 modul; **hover pixel dissolve** (grid 5 baris kotak, memudar acak ke hitam lewat abu-abu, teks putih); aktif tetap teks default di bg-subtle; CTA hitam tetap; jam bergaya sel; tanpa cursor follower. Gaya lama (16px, muted) diganti | Keputusan grilling Endah (Q1–Q10) |
| 2026-12-07 | Hover nav dirapikan mengikuti recording Heron: piksel 12.8 → **8px**; masuk cepat (≤190ms), **keluar jadi jejak terarah** (yang jauh dari titik keluar kursor hilang duluan, ±380ms); abu-abu bertingkat `steps(3)`; hover dipicu `pointerenter/leave` khusus mouse | Feedback Endah: "terlalu cepat, piksel bisa lebih kecil" + review animasi |
| 2026-12-07 | **Page transition baru: wireframe grid** ala heronaiapp.com (dari recording Endah): page menyempit ke tengah + garis struktur page runtuh ke titik tengah, page baru: garis mengembang dari tengah lalu konten memudar masuk; ditambah garis module grid 120px supaya page yang sepi (Work) tetap terbaca grid. Block reveal **disimpan** — pilih lewat `PAGE_TRANSITION` di `src/consts.ts` (`'grid'` / `'blocks'`) | Permintaan Endah: "page transisi kayak Heron, pakai grid; yang lama jangan dihapus dulu" |
| 2026-12-07 | Page transition grid **ditulis ulang** setelah cek ulang recording Heron frame per frame: bukan garis yang runtuh ke titik, tapi **jendela 4 garis penuh** (#) yang menyempit memotong page sampai jadi tanda silang, lalu membuka lagi menampilkan **wireframe page baru** di posisi aslinya, baru konten memudar masuk. Module grid tambahan dihapus | Feedback Endah: "sama sekali berbeda dari recording" |
| 2026-12-07 | Page transition grid diperlambat ±1.35×: menutup 560 → **760ms** (kurva `--ease-in-out` yang lebih lembut supaya langsung bergerak setelah klik), jeda silang 60 → **140ms**, membuka 620 → **840ms**, konten memudar 360 → **440ms** mulai di 60%; total ±1.9 detik + loading | Permintaan Endah: "agak slow" + review animasi |
| 2026-12-07 | Garis transisi grid dirapikan: di tanda silang pasangan garis kini **menumpuk di piksel yang sama** (sebelumnya berdampingan → terlihat 2px dan blur di layar ganjil); tebal 1px, warna tetap `--color-border-strong` (#a8a8a2 ≈ Heron rgb 170,170,163) | Feedback Endah: "garis transisi terlalu tebal" |
| 2026-12-07 | Transisi grid dihaluskan (review animasi, slow-mo 4×): garis wireframe **di-snap ke piksel** dan di-trace **setelah font termuat** (tidak lagi bergeser dari border asli → tidak dobel); wireframe memudar **bersamaan** dengan cover; 4 garis panjang **memudar di dekat tepi layar** (tidak menumpuk dengan ruler); membuka pakai `--ease-in-out` yang sama dengan menutup (tidak menyentak) | Feedback Endah: "jangan ada yang double, transisi halus" |
| 2026-12-07 | Tinggi header `--size-header` 64 → **77px** (sel nav **76px** + border 1px) mengikuti heronaiapp.com; logo mascot ikut 191×76, hover piksel jadi 10 baris ±7.6px. Semua pemakai `--size-header` (About panel, hero, stage Work, carousel, scroll-padding) ikut otomatis; mobile juga 77px | Permintaan Endah (grilling Q4): "ikut referensi web itu, sel ±76px" |
| 2026-12-07 | Jam digital header didesain ulang dari referensi Endah: font **Geist Pixel** (`@fontsource/geist-pixel`, token `--font-geist-pixel`), caption HOURS/MINUTES/SECONDS di bawah angka, posisi **center/middle** di sel; digit yang berubah **menggulung ke atas** dengan fade di tepi (600ms). Jam disembunyikan < 1200px karena lebarnya ±290px | Permintaan Endah: "jam digital seperti gambar, font Geist Pixel, animasi detik, posisi center" |
| 2026-12-07 | Jam header: font **Geist Mono** (bukan Geist Pixel lagi; paket & token pixel dihapus), angka **32 → 20px** (`--text-body-lg`) supaya hierarki pas di atas label nav 14px tapi tetap menonjol; caption 12px tracking 0.05em. **Versi ringkas** tanpa caption untuk 960–1199px (sel jam mengisi ruang spacer), jam disembunyikan < 960px | Permintaan Endah: "Geist Mono saja, kecilkan font, versi ringkas untuk layar sedang" |
| 2026-12-07 | Tombol **Work with me** dapat hover: dissolve piksel sama seperti nav, warna `--color-accent-brand` (oranye), teks jadi gelap karena putih di oranye hanya 3.4:1 | Permintaan Endah: "hover sama seperti nav, warna oranye accent" |
| 2026-12-07 | Caption jam (HOURS/MINUTES/SECONDS) 12 → **10px** (token baru `--text-micro`), lebar unit 3.5 → 3rem; AM/PM tetap 12px. Angka 20px jadi jelas konten utama | Feedback Endah: "caption harus lebih kecil dari angka, main content-nya angka" |
| 2026-12-07 | Contact: overflow 7px di 1024px diperbaiki — posisi jendela dibatasi supaya tidak melewati tepi kanan (`left: min(%, 100% - lebar - gap)`), dan section memotong jendela yang di-drag keluar (`overflow-x: clip`). Grid kertas Contact **12×24 → 24×24** (persegi) | Permintaan Endah: "perbaiki overflow contact di 1024px; kotak grid oranye jadi persegi" |
| 2026-12-07 | Hover tombol *Work with me*: teks tetap **putih** di atas piksel oranye (sebelumnya berubah gelap). Catatan: kontras putih di `--color-accent-brand` 3.4:1, di bawah AA 4.5:1 untuk teks 16px | Permintaan Endah: "text putih juga sama seperti default" |
| 2026-12-07 | Grid kertas Contact **24×24 → 12×12** (tetap persegi, rapat seperti semula). Figma disinkronkan: frame *Paper grid* di Home dapat 35 garis horizontal tambahan (garis kini tiap 12px di kedua arah, warna tetap terikat `color/canvas/grid`) | Permintaan Endah: "kotak lebih kecil, rapat seperti sebelumnya; samakan grid Contact di Figma" |
| 2026-12-07 | Grid kertas Contact **12×12 → 24×24** (revert keputusan di atas). Efek kursor ASCII ikut membesar: sel karakter 12×24px (dua karakter per kotak), Geist Mono 19px. Figma belum disinkronkan (frame *Paper grid* di Home masih 12px) | Permintaan Endah: "kotak agak besar seperti sebelumnya, efek kursor mengikuti ukuran kotak" |
| 2026-12-07 | Page Work di **mobile**: globe dicoba di ukuran iPhone — bisa render tapi cluster terpotong di layar portrait dan tap fokus tidak andal, jadi diganti **bento grid ala Griflan**: tiap project = cluster 6 tile yang sama dengan di globe, 2 kolom (pola A/B bergantian), bar judul sticky di bawah header. Kartu list lama tetap untuk desktop fallback; tombol Globe view disembunyikan di mobile | Permintaan Endah: "kalau globe tidak bisa di mobile, jadikan cluster seperti saat diklik, susun bento grid kayak Griflan" |
| 2026-12-07 | Bento mobile Work dapat **active state**: project yang sedang dilihat (melewati garis 40% layar) tampil penuh, project lain tertutup overlay `--color-bg-default` 60% + judul muted, transisi 320ms | Permintaan Endah: "beri overlay di bento yang bukan focus, supaya ada pembeda active state" |
| 2026-12-07 | Bar judul bento mobile: tag jadi **ticker** (bergeser terus ±30px/detik, tepi memudar), judul project tetap diam. Hanya ticker project aktif yang berjalan; reduced motion: diam. Screen reader membaca tag sebagai teks biasa | Permintaan Endah: "tag jadi ticker, title tetap" |
| 2026-12-07 | Contact: bagian atas section (judul, email.me) tertutup di mobile karena section yang ±1670px tinggi dibuat sticky di bawah layar. Sticky reveal kini hanya di ≥1024px dan tinggi layar ≥900px (section 856px muat), selain itu scroll biasa. Mobile: jendela disusun 2 kolom, kartu teks pendek berpasangan (variasi) | Feedback Endah: "contact tertutup, tidak tampil full; kartu teks sedikit jadi 2 kolom" |
| 2026-12-07 | Contact: efek reveal dikembalikan di semua ukuran. Section yang lebih tinggi dari layar kini menempel dengan bagian atasnya di bawah header (sticky `bottom` negatif dari tinggi section), bukan bagian bawahnya, jadi judul dan email.me tidak pernah tertutup. Diverifikasi di iPhone 13, 1440×900, 1440×700, 1024×768: judul, email dan tombol Reset terlihat | Permintaan Endah: "pertahankan efek reveal, tapi jangan tertutup" |
| 2026-12-08 | **Figma disinkronkan ke code** (file Portfolio): komponen *Nav Item* jadi sel Heron 76px (Geist Mono 14px caps, tick sudut, state baru Hover), *Button* + text style *Label/Button* jadi Geist Mono 14px caps, komponen baru **Navbar** 77px (logo mascot oranye, jam, CTA) menggantikan 5 navbar lama. Home: kartu UI Exploration = 4 item Carousel pertama, grid kertas Contact 12 → **24×24** (sama dengan code), footer "About me". Frame baru: **404**, **Case study (template)**, **Work mobile bento (390)** | Permintaan Endah: "synchronise semua page yang ada di code ke canvas Figma" |
| 2026-12-08 | **DESIGN-DIRECTION.md diselaraskan dengan web sekarang.** Yang diperbaiki: tabel warna (token semantic yang benar-benar ada: `bg/text-inverse`, `accent-brand`, `text-accent`, `canvas-*`, `guide-*`, `halftone`; `orange-25/75`), skala tipe (fluid, `button`, `micro`, `count`), font via Fontsource (Geist Pixel dihapus), menu "About me", About panel (lebar ikut nav + scrim 28%), tech stack (vanilla TS tanpa React, Lottie untuk mascot, Markdown bukan MDX, dua page transition), route & struktur folder nyata, token motion dari code, status mascot, case study / 404 / UI Exploration versi sekarang. Fitur yang belum dibangun ditandai *(rencana)*; roadmap diberi status ✅/🟡 | Permintaan Endah: "update design direction supaya tetap align dengan web sekarang" |
| 2026-12-08 | Bug: mascot line drawing (footer, jendela endah.rive, About panel) tampil dengan **blok oranye**, karena SVG logo baru (120×86, `<rect fill="#f25a1f">`) tidak lagi cocok dengan pola penghapus di `MascotLine.astro`. Sekarang semua `<rect>` dibuang dan ukuran mengikuti rasio 120×86; logo header tetap oranye | Endah setuju bug diperbaiki |
| 2026-12-08 | Figma: komponen baru **Mascot / Line** (dari SVG yang sama dengan code, warna lewat variabel) menggantikan mascot lama di footer (Home, 404, case study) dan About panel; komponen *Window* dapat properti *Show mascot* / *Show label*, jendela *endah.rive* kini menampilkan mascot, bukan placeholder | Permintaan Endah: "update mascot di Figma supaya sama" |
