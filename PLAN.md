# Portfolio — Build Plan

> Rencana kerja dan status build. Acuan desain ada di [DESIGN-DIRECTION.md](DESIGN-DIRECTION.md).
> Update file ini setiap ada fase selesai, keputusan baru, atau perubahan rencana.

**Status legend:** ✅ selesai · 🔍 sedang direview · 🚧 dikerjakan · ⏳ belum mulai

---

## Cara kerja

1. Setiap fase dikerjakan, lalu **direview satu per satu** sebelum lanjut ke fase berikutnya.
2. Keputusan yang diambil saat review dicatat di **Decision log** (bagian bawah).
3. Pertanyaan yang belum dijawab dicatat di **Open questions**.
4. Kalau implementasi beda dari DESIGN-DIRECTION.md, catat di sini dan update dokumen desainnya.

---

## Ringkasan fase

| # | Fase | Status |
|---|---|---|
| 0 | Setup project (Astro) | ✅ (deploy belum di-port) |
| D | **Desain + design system di Penpot (oleh Endah)** | 🚧 |
| 1 | Foundation: token, font, grid, button (disesuaikan dengan design system Penpot) | ⏸ menunggu fase D |
| 2 | Layout: header/nav, section marker, page transition, smooth scroll | ⏳ |
| 3 | Konten statis semua halaman + deploy pertama | ⏳ |
| 4 | Work: gallery imersif + template case study | ⏳ |
| 5 | Playground: kanvas + kartu draggable | ⏳ |
| 6 | Mascot: Rive state machine | ⏳ |
| 7 | Polish: performa, a11y, mobile, reduced-motion, OG image | ⏳ |
| 8 | User test, iterasi, launch | ⏳ |

---

## Fase 0 — Setup project ✅ (dibuat ulang dengan Astro)

> Versi Next.js lama ada di repo `endahbyu/nextjs.Portfolio`. Repo ini mulai dari nol dengan Astro (lihat Decision log 2026-12-01).

- [x] Astro 7 (static output) + TypeScript strict + `astro check`
- [x] Alias import `@/*`
- [x] Content collection `projects` dengan schema frontmatter (`src/content.config.ts`)
- [x] Sitemap (`@astrojs/sitemap`), canonical + OG meta di `BaseLayout`
- [x] Halaman awal: Home, Work, Case study, About, 404 (placeholder)
- [x] Push ke `main`
- [ ] Port file deployment dari repo lama, disesuaikan untuk static (lihat di bawah)

**Alur deploy (VPS, bukan Vercel) — rencana untuk Astro:**
- Push ke branch lain / PR → **CI** (`npm run build`, sudah termasuk `astro check`) di runner GitHub.
- Push ke `main` → **Deploy** di runner self-hosted di VPS: build → copy `dist/` ke `/var/www/portfolio/releases/<sha>` → symlink `current` → health check → rollback otomatis kalau gagal. Simpan 5 release terakhir.
- Output static, jadi **Caddy langsung serve file** dari `current/` (`file_server`). Tidak perlu Node service, systemd unit `portfolio.service` tidak dipakai lagi.
- File yang perlu di-port & disederhanakan: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `deploy/Caddyfile`, `deploy/setup-server.sh`.

---

## Fase D — Desain di Penpot 🚧

Endah mendesain halaman dan design system di **Penpot**. Setelah selesai, Claude membaca desainnya
lalu menyesuaikan kode di Fase 1 (token, grid, button) agar sama persis dengan desain.

- [ ] Design system: warna, tipografi, spacing, grid, komponen (button, label, card, dll.)
- [ ] Desain halaman: Home, Work, Case study, Playground, About, Contact, 404
- [ ] Siapkan handoff ke kode (lihat di bawah)

**Handoff Penpot → kode:**
- **Design tokens:** buat token di panel Tokens Penpot (warna, tipografi, spacing, radius), lalu export sebagai JSON
  dan simpan di `design/tokens.json`. File ini jadi sumber untuk `src/styles/tokens.css`.
- **Halaman & komponen:** kirim link view-only file Penpot, atau export board per halaman (PNG/SVG) ke `design/screens/`.
  Nilai detail (spacing, ukuran, CSS) dicek lewat Inspect mode.
- **Opsional:** sambungkan Penpot MCP supaya Claude bisa membaca file Penpot langsung.

---

## Fase 1 — Foundation ⏸

> ⚠️ Token di scaffold Astro sekarang masih **placeholder generik** dan belum ikut DESIGN-DIRECTION.md
> (masih warm off-white + aksen oranye, font serif, dark mode, grid 12 kolom).
> Harus diganti ke sistem monokrom + Geist + grid 3 kolom, lalu disesuaikan lagi dengan design system Penpot setelah Fase D.

**Tujuan:** semua fondasi visual siap dipakai komponen lain.

| Item | File | Status |
|---|---|---|
| Design tokens (warna monokrom, type Geist, spacing, layout, motion) | `src/styles/tokens.css` | ⏳ ganti dari placeholder |
| Reset + kelas tipografi (`display`, `h1`, `label`, dll.) | `src/styles/global.css` | ⏳ |
| Motion tokens untuk JS (ease, durasi, spring) | `src/scripts/motion.ts` | ⏳ |
| Font Geist Sans + Geist Mono (Astro Fonts API) | `astro.config.mjs`, `BaseLayout.astro` | ⏳ |
| Font Geist Pixel | — | ⏳ dimuat saat pertama dibutuhkan |
| Grid editorial 3 kolom (`Grid`, `Col`, `SectionLabel`) | `src/components/layout/` | ⏳ |
| Button tactile (solid / outline, md / lg, link / button) | `src/components/ui/Button.astro` | ⏳ |
| Matikan dark mode (belum di fase awal) | `src/styles/tokens.css` | ⏳ |

**Cek wajib:**
- [ ] `npm run build` lolos (sudah termasuk `astro check`)
- [ ] Cek visual di browser (desktop + mobile)

**Definition of done:** token disetujui, grid dan button disetujui secara visual, build lolos.

---

## Fase 2 — Layout ⏳

- [ ] Install: `gsap`, `lenis`
- [ ] Header + nav (Home · Work · Playground · About · Contact), versi mobile — sekarang baru Work + About
- [ ] Footer
- [ ] Section marker / progress kiri (ref: brettmcm.com)
- [ ] Smooth scroll Lenis (mati saat reduced-motion, re-init setelah navigasi `ClientRouter`)
- [ ] Page transition antar halaman pakai Astro View Transitions (`<ClientRouter />`)
- [ ] Custom cursor (opsional, mati di touch)

---

## Fase 3 — Konten statis + deploy ⏳

- [ ] Tambah `@astrojs/mdx`; collection `projects` (sudah ada) + `playground` (baru)
- [ ] Sesuaikan schema `projects` dengan template case study (timeline, tools, tim, kategori `Product` / `Web` / `Mobile`)
- [ ] Pindahkan 3–4 case study dari endahdesign.framer.ai
- [ ] Halaman: Home, Work, Case study, Playground, About, Contact, 404 (tanpa animasi besar) — Playground & Contact belum ada
- [ ] Metadata dasar per halaman
- [ ] Deploy pertama ke VPS

---

## Fase 4 — Work ⏳

- [ ] Work gallery imersif (ref: labs.griflan.com)
- [ ] Shared-element transition gallery → case study (`transition:name` di cover)
- [ ] Template case study + section marker + progress membaca

---

## Fase 5 — Playground ⏳

- [ ] Kanvas grid
- [ ] Kartu "window" draggable dengan inertia (GSAP Draggable + InertiaPlugin), klik untuk naik ke atas (ref: paper.design/mono)
- [ ] Detail kartu (modal/window membesar)
- [ ] Filter tag + tombol "Tidy up"
- [ ] Kontrol keyboard untuk kartu
- [ ] Versi mobile (list/masonry)

---

## Fase 6 — Mascot ⏳

**Butuh dari Endah dulu:** mascot vektor + kacamata, dipisah per layer.

- [ ] Animasi di Rive + State Machine (input: `pointerX`, `pointerY`, `isHover`, `click`, `page`, `idleTime`)
- [ ] Komponen `Mascot.astro` (`@rive-app/canvas` + fallback SVG statis, dimuat saat terlihat)
- [ ] Pasang di Home dulu, lalu halaman lain sesuai tabel pose di DESIGN-DIRECTION.md §5

---

## Fase 7 — Polish ⏳

- [ ] Lighthouse mobile 90+, LCP < 2.5s
- [ ] Audit a11y (keyboard, kontras, alt text, focus ring)
- [ ] Cek reduced-motion di semua halaman
- [ ] Cek mobile (tanpa hover)
- [ ] OG image per halaman & per case study
- [ ] Analytics (Plausible / Umami self-hosted)

---

## Fase 8 — Test & launch ⏳

- [ ] Test ke 3–5 orang (termasuk non-designer)
- [ ] Iterasi dari feedback
- [ ] Hubungkan domain
- [ ] Launch

---

## Aset dari Endah

- [ ] Mascot vektor + kacamata, per layer
- [ ] Pose mascot per halaman
- [ ] Pilihan 3–4 case study
- [ ] Mockup resolusi tinggi
- [ ] Aset playground + tag
- [ ] Positioning satu kalimat
- [ ] Bio, foto, CV PDF, link sosial
- [ ] Nama domain

---

## Open questions

| # | Pertanyaan | Fase |
|---|---|---|
| 1 | `--muted`: `#6B6B6B` (sesuai dokumen, lolos AA) atau `#5F5F5F` (sekarang di kode)? | 1 |
| 2 | Breakpoint 768 / 1200 oke, atau ikut grid di Penpot? | 1 |
| 3 | `--dur-slow` 700ms oke? | 1 |
| 4 | Scaffold Astro pakai kategori `editorial` / `ui-ux`, sedangkan DESIGN-DIRECTION fokus UI/UX dengan filter `Product` / `Web` / `Mobile`. Karya editorial ikut ditampilkan (sebagai kategori sendiri) atau tidak? | 3 |
| 5 | Tailwind dipakai lagi, atau cukup CSS variables + scoped style bawaan Astro? | 1 |
| 6 | `site` di `astro.config.mjs` masih `https://example.com`. Domain final? | 3 |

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
| 2026-12-02 | Tool desain: **Penpot** (menggantikan pen.dev) | Endah mendesain di Penpot; tokens di-export ke `design/tokens.json` |
| 2026-12-01 | **Ganti framework: Next.js → Astro** (menggantikan keputusan 2026-10-19) | Portfolio mayoritas konten statis; Astro kirim nol JS by default, interaktivitas cukup lewat islands |
| 2026-12-01 | Page transition pakai Astro View Transitions | Bawaan Astro, termasuk shared element |
| 2026-12-01 | Drag playground pakai GSAP Draggable + Inertia (bukan Motion/Framer) | Tidak perlu React; satu library dengan animasi scroll |
| 2026-12-01 | Rive pakai runtime vanilla `@rive-app/canvas` | Tidak perlu React |
| 2026-12-01 | Deploy VPS: Caddy serve static `dist/`, tanpa Node service | Output Astro static, setup server lebih simpel |
