# Portfolio — Design Direction

> Dokumen acuan untuk portfolio UI/UX + graphic design milik Endah Liyusliha.
> Semua keputusan desain dan teknis merujuk ke sini. Update dokumen ini kalau ada keputusan baru.
> Versi ini hasil sesi brainstorming 2026-12-02 dan menggantikan konsep "Sketchbook monokrom".
> **Diselaraskan dengan web yang sudah dibangun: 2026-12-08.** Yang belum dibangun ditandai *(rencana)*; yang sudah ada ditulis sesuai code.

---

## 1. Tujuan

- **Target utama:** diterima kerja di **studio kreatif**.
- **Target kedua:** **klien freelance**.
- **Kalau dua target ini "berebut"** (urutan section, isi hero, CTA), **studio yang menang**. Klien dilayani lewat daftar **Services** di About panel dan CTA *Work with me* yang selalu ada di header.
- **Yang harus ditangkap visitor dalam 30–60 detik:**
  1. Kamu bisa bikin UX yang terstruktur (case study).
  2. Kamu punya craft di UI, motion, dan interaksi (live components dan situsnya sendiri adalah buktinya).
  3. Kamu punya personality (mascot).
  4. Untuk klien: kamu bisa bantu apa, dan cara menghubungimu.
- **Prinsip utama:** efek tidak boleh menghalangi konten. Work selalu bisa diakses dalam 1 klik.
- **Bahasa situs:** English.

---

## 2. Konsep besar

### Grid yang rapi, mascot yang hidup

Konsepnya **hybrid**. Setiap referensi punya peran yang jelas:

| Peran | Referensi | Dipakai untuk |
|---|---|---|
| **Tulang punggung** | [mistral.ai](https://mistral.ai/) | Sistem grid modul, block warna, hairline, ritme tipografi, di seluruh situs |
| **Header & footer** | [heronaiapp.com](https://heronaiapp.com/) | Sel nav 76px dengan label mono, dissolve piksel saat hover, page transition crosshair, grid sel footer |
| **Aksen** | [paper.design/mono](https://paper.design/mono) | Kertas grid + jendela draggable + jejak ASCII di Contact, wordmark "design" bergaya konstruksi glyph di footer. *(rencana: preloader dan 404)* |
| **Work** | [labs.griflan.com](https://labs.griflan.com/) | Globe tak berujung di desktop, bento grid di mobile |
| **Selected work** | [try.link-kit.com](https://try.link-kit.com/) | Baris kartu 4:5 sudut tajam |
| **UI Exploration** | [bencho.dev](https://bencho.dev/) | Sel live component. Sekarang: section di Home. *(rencana: halaman sendiri + pop up)* |
| **Identitas** | Mascot sendiri | Line-art blob berkacamata; di logo ia duduk di dalam block oranye |

> **Sistemnya kaku dan presisi, mascot-nya lentur dan ekspresif.**

Kontras antara block oranye yang kaku dan mascot line-art yang lentur adalah signature situs ini.

**Pembeda dari Mistral** (supaya tidak terlihat seperti clone):
1. Shade oranye sendiri, sedikit lebih "burnt" (lihat 4.1).
2. Mascot sebagai pusat identitas.
3. Tipografi Geist, bukan font Mistral.

---

## 3. Personality

| Sifat | Artinya di situs |
|---|---|
| **Playful** | Mascot di logo melambai saat di-hover; jendela Contact bisa diacak-acak; anchor wordmark footer bisa ditarik. *(rencana: mascot bereaksi ke kursor & halaman, game kecil di 404)* |
| **Crafted** | Grid modul presisi, hairline 1px, live components yang terasa matang. |
| **Curious** | Work dijelajahi seperti globe; UI Exploration bisa langsung dicoba. |
| **Cute & relaxed** | Copy santai, tidak korporat. Mascot cute dan santai, tapi kerjanya serius. |

**Tone of voice:** santai, singkat, sedikit jenaka, tetap profesional di case study.

---

## 4. Visual system

### 4.0 Arsitektur token — semantic design system

Semua nilai desain disimpan sebagai **token** dalam **tiga lapis**. Setiap lapis hanya boleh merujuk ke lapis di atasnya.

| Lapis | Isi | Contoh | Boleh dipakai di komponen? |
|---|---|---|---|
| **1. Primitive** | Nilai mentah, diberi nama berdasarkan *apa itu* | `--orange-300: #F25A1F`, `--neutral-900`, `--space-10: 40px` | ❌ Tidak |
| **2. Semantic** | Peran, diberi nama berdasarkan *untuk apa* | `--color-accent: var(--orange-300)`, `--color-text-muted`, `--color-border-default` | ✅ Ya, ini yang utama |
| **3. Component** | Keputusan khusus satu komponen | `--size-header: 77px`, `--font-button`, `--text-button`, `--tracking-button` | ✅ Hanya di komponennya sendiri |

**Simple explanation:** primitive = isi palet cat, semantic = label "cat untuk dinding" / "cat untuk pintu". Kalau nanti warna aksen mau diganti, cukup ubah **satu baris semantic**, dan semua komponen ikut berubah tanpa disentuh.

**Aturan:**
- Komponen **tidak boleh** memakai primitive atau nilai mentah (`#F25A1F`, `40px`) secara langsung. Selalu lewat token semantic atau component.
- **Format nama:** `--{kategori}-{peran}-{varian}-{state}`. Contoh: `--color-text-default`, `--color-bg-subtle`, `--color-accent-hover`. Kategori: `color`, `space`, `size`, `font`, `text`, `radius`, `border`, `motion`, `layer`.
- Token baru hanya dibuat kalau dipakai minimal dua kali, atau kalau mewakili keputusan desain yang jelas.
- **Penpot memakai struktur yang sama:** token set `primitive` dan `semantic` (plus `component` kalau perlu). Dengan begitu export `design/tokens.json` bisa dipetakan 1:1 ke `src/styles/tokens.css`.
- Kalau dark mode suatu saat ditambahkan, cukup lapis semantic yang dipetakan ulang. Primitive dan komponen tidak berubah.
- **Sisa token lama:** blok pertama di `tokens.css` (`--color-bg`, `--color-muted`, `--step-*`, `--space-1…24`, `--gutter`, `--radius`, dll.) masih dipakai oleh `global.css`, `ProjectCard`, halaman case study dan 404. Komponen baru tidak boleh memakainya; blok ini dihapus setelah halaman-halaman itu pindah ke token semantic.

### 4.1 Warna

Semua halaman **terang**, termasuk Work. Tidak ada dark mode di fase awal.

**Primitive — netral (mengikuti Mistral):**

| Primitive | Nilai |
|---|---|
| `--neutral-0` | `#FBFBF8` |
| `--neutral-50` | `#F5F4EF` |
| `--neutral-100` | `#EBE9E0` |
| `--neutral-200` | `#E4E3DE` |
| `--neutral-300` | `#C9C9C4` |
| `--neutral-400` | `#A8A8A2` |
| `--neutral-600` | `#71717A` |
| `--neutral-900` | `#18181B` |

**Primitive — ramp oranye (milik sendiri, bukan ramp Mistral):**

| Primitive | Nilai |
|---|---|
| `--orange-25` | `#F6DCCD` (oranye soft: grid kertas, garis bantu) |
| `--orange-75` | `#EE9F7B` (halftone, jendela Contact, label garis bantu) |
| `--orange-100` | `#FFB534` |
| `--orange-200` | `#FF8A2A` |
| `--orange-300` | **`#F25A1F`** (warna brand) |
| `--orange-400` | `#D93A12` |
| `--orange-500` | `#B02A10` |

**Semantic — warna yang dipakai komponen:**

| Semantic | → Primitive | Pemakaian |
|---|---|---|
| `--color-bg-default` | `--neutral-0` | Background utama (off-white) |
| `--color-bg-subtle` | `--neutral-50` | Section selang-seling, hover sel |
| `--color-bg-muted` | `--neutral-100` | Panel, area sekunder |
| `--color-text-default` | `--neutral-900` | Teks utama |
| `--color-text-muted` | `--neutral-600` | Teks sekunder, metadata (≈4.6:1 di atas bg, lolos AA) |
| `--color-border-default` | `--neutral-300` | Hairline grid & border sel (dinaikkan dari `--neutral-200` supaya lebih terlihat) |
| `--color-border-strong` | `--neutral-400` | Border yang perlu lebih tegas |
| `--color-bg-inverse` | `--neutral-900` | Sel hitam (CTA header, tombol primary, hover nav, tab aktif) |
| `--color-text-inverse` | `--neutral-0` | Teks di atas `bg-inverse` |
| `--color-grid-dot` | `--neutral-900` | Titik 4px di persimpangan grid *(token ada, belum dipakai sejak hero dibersihkan)* |
| `--color-accent-brand` | `--orange-300` | Logo, hover CTA *Work with me*, block |
| `--color-text-accent` | `--orange-500` | Label mono oranye kecil (About panel, picker Work); ≥4.5:1 di bg default |
| `--color-block-1` … `--color-block-3` | `--orange-100` … `--orange-300` | Block oranye di hero, warna page transition |
| `--color-halftone` | `--orange-75` | Bayangan halftone wordmark footer |
| `--color-canvas-grid` | `--orange-25` | Garis kertas grid Contact |
| `--color-canvas-window` / `--color-canvas-trail` | `--orange-75` | Border & bayangan jendela Contact / jejak ASCII |
| `--color-guide` / `--color-guide-label` | `--orange-25` / `--orange-75` | Garis metrik & label wordmark footer |
| `--color-focus` | `--neutral-900` | Focus ring |

- Oranye **hanya** untuk block, logo, hover CTA, kertas Contact, wordmark footer, dan label kecil (`--color-text-accent`). Tidak dipakai untuk teks body.
- Tile globe dan bento Work memakai urutan warna tetap dari primitive (oranye, netral, hitam) di `src/lib/globe.ts`.
- Kontras ramp dicek ulang saat desain di Penpot dan masih bisa di-fine-tune.
- Gambar mockup case study boleh berwarna.
- Tipografi, spacing, modul, dan motion di bagian berikutnya mengikuti arsitektur yang sama: nilainya jadi primitive, lalu dipakai lewat token semantic (misalnya `--text-display`, `--space-section`, `--size-module`, `--motion-duration-fast`).

### 4.2 Grid & block — persis sistem Mistral

**Modul:**

| | Desktop (≥ 1024px) | Mobile (< 1024px) |
|---|---|---|
| **Modul makro** | **120px** (1440px = 12 modul) | **60px** |
| **Kolom samping** | 1 modul di kiri dan kanan, masing-masing dengan hairline di sisi dalam | 1 modul di kiri saja |
| **Padding konten di dalam section** | 40px | 16px |

- **Spacing mikro:** kelipatan **4px**. Nilai yang sering dipakai: 16, 24, 40, 80, 120, 160.
- **Padding section:** 160px (section besar) atau 80px.
- **Page transition (aktif: `PAGE_TRANSITION = 'grid'` di `src/consts.ts`):** jendela crosshair ala heronaiapp.com (`PageTransitionGrid.astro`). **4 garis penuh** (2 vertikal, 2 horizontal, `--color-border-strong`) membingkai jendela ke page. Keluar: garis bergerak dari tepi layar ke tengah (760ms, `--ease-in-out` `cubic-bezier(0.65,0,0.35,1)`), di luar jendela page ditutup warna `bg-default`, jadi page terpotong mengecil sampai tinggal **satu tanda silang**. Masuk: tanda silang membuka ke tepi (jeda 140ms, 840ms, kurva `--ease-in-out` yang sama); 4 garis hanya terlihat jauh dari tepi layar (muncul di 25% awal saat menutup, hilang mulai 35% saat membuka) supaya tidak dobel dengan ruler/border tepi; wireframe di-snap ke piksel layar dan di-trace setelah font termuat (maks. 400ms); di dalam jendela terlihat **wireframe page baru** (semua border yang terlihat + blok hitam kecil, di posisi aslinya); di 60% pembukaan cover dan wireframe memudar bersamaan (440ms) dan page asli mengisi wireframe. Reduced motion: crossfade 150ms.
- **Page transition alternatif (`'blocks'`):** block reveal. Kotak seukuran modul (120/60px), dominan hitam (`bg-inverse`) dengan ±10% aksen campuran `block-1` (kuning), `block-2`, `block-3` (oranye), menyapu layar sebagai gelombang dari titik klik (gelombang 300ms + jitter 70ms, ±0.55s, scale 0.85→1 + opacity, ease-out `cubic-bezier(0.23,1,0.32,1)`), lalu page berikutnya terbuka dari titik yang sama setelah jeda 120ms. Link di-prefetch saat hover. Tanpa jeda mascot. Reduced motion: crossfade 150ms.
- **Navbar:** tinggi **77px** = sel 76px + border 1px (mengikuti heronaiapp.com). Label nav **Geist Mono 14px kapital** (`--text-eyebrow`, tracking 0.04em) di **kiri atas** sel; tiap sel minimal 1 modul (`--size-module`) lebar, padding 12/32/0/16, divider 1px. **Sudut kecil 8×8px** di kanan bawah, pindah ke kanan atas saat hover/aktif. Default `--color-text-muted`; aktif = `--color-text-default` di `--color-bg-subtle`. **Hover (mouse saja):** grid kotak piksel **±8px** (10 baris di sel 76px), warna `--color-bg-inverse` dengan abu-abu bertingkat (`steps(3)`); **masuk cepat** (100ms, delay acak 0–90ms), **keluar meninggalkan jejak** (delay 0–260ms menurut jarak dari titik keluar kursor + jitter 60ms, 120ms per kotak; kotak dekat titik keluar paling lama), teks `--color-text-inverse`; bisa berbalik di tengah. Fokus keyboard: langsung hitam tanpa animasi; reduced motion: tanpa transisi. **Jam digital:** **Geist Mono** 20px (`--text-body-lg`, satu tingkat di atas label nav 14px; angka = isi sel, tapi tidak menyaingi heading page), `tabular-nums`, format `08 : 42 : 04 AM` dengan caption **10px** (`--text-micro`) mono kapital muted (tracking 0.05em) **HOURS · MINUTES · SECONDS** di bawah tiap pasangan angka — caption hanya indeks, angka tetap konten utama (unit sama lebar 3rem); AM/PM 12px di kanan atas. **Center/middle** di selnya, tanpa hover. Digit yang berubah **menggulung ke atas** (lama keluar ke atas, baru masuk dari bawah, fade di tepi lewat mask; 600ms `--ease-in-out`); reduced motion: langsung ganti. Screen reader membaca jam sampai menit. **Responsif:** ≥1200px versi penuh; 960–1199px **versi ringkas** satu baris tanpa caption (`08:42:10 AM`), sel jam mengisi ruang kosong; <960px jam disembunyikan supaya nav tidak ter-scroll. **CTA *Work with me*:** sel hitam; hover (mouse) = dissolve piksel yang sama dengan nav tapi warna **`--color-accent-brand`** (oranye), teks tetap putih `--color-text-inverse` seperti default (pilihan Endah; kontras putih di oranye 3.4:1).

**Grid yang terlihat** (persis Mistral, tidak ada pola grid di seluruh background):
- **Hairline solid 1px** warna `--color-border-default` di batas kolom dan sel.
- **Titik hitam 4×4px** di persimpangan garis tertentu *(dihapus dari hero saat hero dibersihkan; boleh dipakai lagi nanti)*.
- **Section dan kartu berupa sel ber-border yang saling menempel** (border yang bertemu "collapse", tidak dobel).
- **Tidak ada hover oranye** di grid.

**Block oranye:**
- Ukurannya **1 modul penuh** (120px; 60px di mobile), plus setengah block (60px).
- Ada juga block yang diputar 45° menjadi diamond.
- Block ditumpuk dari bawah dan menempel ke grid.
- Di hero, block muncul satu per satu saat halaman dimuat (lihat bagian 6).

**Kertas grid (aksen ala Paper Mono)** sekarang hanya di section Contact (24×24, `--color-canvas-grid`). *(rencana: preloader dan 404.)* Geist Pixel tidak dipakai lagi.

### 4.3 Tipografi — Geist family (free, commercial use OK)

| Font | Peran |
|---|---|
| **Geist Sans** | Heading (weight 500) dan body |
| **Geist Mono** | Eyebrow / label 14px uppercase, **semua tombol** (14px caps, tracking 0.04em), label nav, jam header |

Geist Pixel sudah dihapus (paket dan token).

**Skala** (ritme ukuran meminjam Mistral):

| Token | Ukuran / line-height | Tracking | Pemakaian |
|---|---|---|---|
| `display` | 40 → 96 (fluid), lh 1.1 | -0.02em | Hero |
| `h2` | 36 → 56 (fluid), lh 60/56 | -0.01em | Judul section |
| `h2-sm` | 44/52 | -0.01em | Judul section kecil (Figma) |
| `h3` | 24 → 32 (fluid), lh 1.25 | -0.01em | Judul kartu, statement footer (uppercase) |
| `h4` | 24/32 | -0.01em | Judul langkah Approach, heading lain |
| `body-lg` | 20/28 | 0 | Intro, lede, angka jam header |
| `body` | 16/24 | 0 | Teks umum |
| `body-sm` | 13/20 | 0 | Metadata kecil |
| `eyebrow` / `Label/Mono` | 14/20 Geist Mono, uppercase | +0.02em | Label section, metadata, angka sel `01`, index `[01]` |
| `button` / `Label/Button` | 14/20 Geist Mono, uppercase | +0.04em | Semua tombol dan label nav |
| `count` | 12 | — | Angka kecil di tab kategori (superscript), AM/PM jam |
| `micro` | 10, Geist Mono uppercase | +0.05em | Caption jam (HOURS/MINUTES/SECONDS) |

Di kode, setiap peran punya class sendiri di `global.css`: `.t-display`, `.t-h2`, `.t-h3`, `.t-h4`, `.t-body-lg`, `.t-body`, `.t-muted`, `.t-category`, `.t-mono`, `.eyebrow`. Ukuran fluid ada di token `--text-*` (`clamp()`), jadi komponen tidak menulis ukuran sendiri.

Load via **Fontsource** (`@fontsource-variable/geist`, `@fontsource-variable/geist-mono`): self-hosted variable font, di-import di komponen. Token: `--font-geist`, `--font-geist-mono`.

### 4.4 Komponen kunci

| Komponen | Referensi | Spesifikasi |
|---|---|---|
| **Navbar (sticky)** | mistral.ai, heronaiapp.com | Tinggi 77px (sel 76px ala Heron, label Geist Mono 14px caps, logo 120×76 = block oranye dengan mascot yang tangannya menjuntai melewati garis bawah; mascot melambai saat logo di-hover/fokus, animasi Lottie), menempel di atas saat scroll. Sel: logo · Home · About me · Work · UI Exploration · spacer · jam digital live di zona waktu pengunjung (Geist Mono 20px, `03 : 33 : 45 AM` + caption Hours/Minutes/Seconds, digit menggulung tiap detik; ringkas tanpa caption di 960–1199px) · CTA hitam *Work with me*. Di bawah 960px jam disembunyikan, di bawah 768px CTA juga. |
| **About panel** | labs.griflan.com/about | Panel geser dari kiri di bawah navbar; lebar mengikuti tepi kanan sel nav terakhir (UI Exploration), maks 480px kalau tidak terukur, penuh di HP. Scrim tipis 28% `--color-bg-inverse` di belakangnya (header tetap terang). URL jadi `/about/`. Ditutup dengan Esc, klik scrim, klik About me lagi, atau klik Home. Daftar services bergaya daftar isi: label mono oranye (`--color-text-accent`), garis di atas, baris rapat tanpa nomor. |
| **Ruler** | imdaryl.com, scrollbar-but-cooler | Ruler atas di hero (label tiap 120px dari hairline kiri, garis kursor). Ruler kiri (desktop + mouse): hanya di hero dan footer, ruler px statis (tick tiap 8px, label 120, 240, …), tanpa label section. Fitur scrollbar (cursor, drag, tanda section) di-skip dulu. |
| **Sel / kartu** | mistral.ai | Sel ber-border hairline, sudut tajam, padding 40px (16–24px di mobile), saling menempel. |
| **Block stack** | mistral.ai | Tumpukan block oranye selebar modul, dipakai di hero dan sebagai "sofa" mascot. |
| **Button** | heronaiapp.com | `.btn`: Geist Mono 14px caps (tracking 0.04em), tinggi min 48px, padding 12/16, sudut tajam. Primary = hitam, secondary = border hairline. |
| **Sticky side nav** | mistral.ai (feature nav) | *(rencana)* Kolom kiri yang sticky di case study, berfungsi sebagai section marker. |
| **Globe Work** | labs.griflan.com | Lihat 7.2. |
| **Bento Work (mobile)** | labs.griflan.com/projects/mailerbot | Lihat 7.2 (Mobile). |
| **UI Exploration cell** | bencho.dev | Sel bernomor `01`, preview, judul, ringkasan, tombol *+ Try it*; tab kategori Carousel 7 · Button 5 · WebGL 6. Pop up: lihat 7.4 *(rencana)*. |
| **Work card** | try.link-kit.com | Kartu 4:5 sudut tajam di baris horizontal. Seluruh kartu adalah link ke case study. Label kursor "Judul →" mengikuti mouse. |
| **Approach cell + iso icon** | heronaiapp.com | Sel ber-border putus-putus: label + `[01]`, ikon isometrik garis (listen, shape, craft, ship), judul H4, body muted. Ikon bisa diganti kapan saja (komponen `IsoIcon`). |
| **Kanvas draggable (window)** | paper.design/mono | Jendela kecil ala desktop (email, Rive, buku, tools, fun facts, notes) di atas kertas grid ala Paper: grid 1px **24×24 (persegi)** `--color-canvas-grid` (oranye soft), border & bayangan jendela `--color-canvas-window`; jendela utama (email) tetap hitam. Grid ini **hanya** di Contact, bukan di body. **Jejak ASCII:** kursor (mouse saja) meninggalkan noda karakter `. - z Z * a` di grid (dua karakter per kotak, Geist Mono, `--color-canvas-trail`) yang memudar < 1 detik; tidak ada saat reduced motion. Drag lewat title bar, panah keyboard, × memperkecil ke tray, *Reset layout*, *View as list*. Jendela diposisikan per % dari layout 1440 tapi tidak pernah melewati tepi kanan, dan section memotong jendela yang di-drag keluar (`overflow-x: clip`) supaya page tidak ter-scroll ke samping. Efek reveal (Contact diam di bawah sheet yang bergeser pergi) aktif di **semua ukuran**: kalau section muat di layar ia menempel di bawah layar; kalau lebih tinggi dari layar (mobile, laptop pendek) ia menempel dengan **bagian atasnya tepat di bawah header** (`bottom: min(0, 100dvh − header − tinggi section)`, tinggi diukur JS), jadi sheet mengungkap seluruh isi sampai judul, lalu sisanya di-scroll biasa. Tanpa JS section ikut scroll biasa. **Mobile:** daftar jendela 2 kolom — email dan book.cover selebar penuh, kartu pendek (endah.rive, figma.app, fact.txt, fact-02.txt, notes.txt) berpasangan setengah lebar. Dipakai di Contact (Home) dan nanti 404. |
| **Footer grid + wordmark** | heronaiapp.com, paper.design/mono | Grid sel (statement "Interfaces with personality.", Pages: Home · Work · UI Exploration · About me, Elsewhere, Based in + tanggal/jam KL, New project, Say hello, sel mascot line-art), lalu wordmark "design" bergaya konstruksi glyph: anchor, handle Bézier, garis metrik, bayangan halftone oranye. Anchor bisa di-drag dan memantul kembali. Band oranye bergaris dihapus. |
| **Mascot** | — | Lihat bagian 5. |

**Figma ↔ code (sinkron 2026-12-08).** Code adalah sumber; Figma mengikuti. Komponen di page *Components*: **Navbar** (77px, logo oranye + mascot, 4 *Nav Item*, spacer, jam Geist Mono 20px + caption 10px, CTA hitam), **Nav Item** (sel 76px, label Geist Mono 14px caps, tick sudut 8px; state Default / Current / Hover), **Button** dan text style *Label/Button* (Geist Mono 14px caps, tracking 4%). **Mascot / Line** (line drawing dari SVG logo yang sama, tanpa blok oranye; garis `text/default`, isi `bg/default`) dipakai di footer, About panel dan jendela *endah.rive* (komponen *Window* punya properti *Show mascot* / *Show label*). Page *Home* berisi frame: Home desktop, About panel, Work globe / focus / picker, **404**, **Case study (template)** dan **Work mobile bento (390)**. Grid kertas Contact di Figma 24×24, sama dengan code.

---

## 5. Mascot

Desain **sendiri**: blob putih lonjong dengan **outline hitam** (line-art), mata dua titik, tangan dan kaki panjang yang lentur, dan **kacamata** sebagai ciri utama. Warnanya **hitam atau putih saja**, tidak oranye. Mascot ini **bukan pixel art**.

**Kepribadian:** cute, santai, penasaran, gampang kaget.

**Status sekarang (sebelum Rive):** satu sumber art, `src/assets/mascot/logo-mascot.svg` (120×86, block oranye 120×76 + mascot).
- **Logo header:** SVG statis; saat hover/fokus diganti animasi **Lottie** melambai (`src/assets/lottie/mascot-wave.json`, dimuat saat hover pertama). Reduced motion: tetap SVG statis.
- **Line drawing** (`MascotLine.astro`, tanpa block oranye, garis `currentColor`): About panel, jendela *endah.rive* di Contact, sel mascot di footer.
- Behavior dan pose di bawah adalah *(rencana)* untuk versi Rive.

Mascot **hidup di atas dan di sekitar block oranye**: duduk di atasnya, mendorongnya, memanjat tumpukan, atau mengintip dari baliknya. Block-nya ikut bereaksi, misalnya bergeser saat didorong atau jatuh saat mascot diklik.

### Behavior

| State | Pemicu | Gerakan |
|---|---|---|
| Idle | Default | Napas pelan, kedip acak, sesekali benerin kacamata |
| Look | Gerak kursor | Mata (dan kacamata) mengikuti kursor |
| Hover | Kursor di atas mascot | Kaget kecil / nengok, **lalu malu-malu atau melambai** |
| Click | Klik mascot | Reaksi lucu (guling, lompat), beberapa variasi acak |
| Bored | Tidak ada interaksi ±10 detik | Rebahan / main laptop |
| Scroll | Scroll cepat | Ikut "kebawa" (squash & stretch) |

### Pose per halaman

| Halaman | Pose |
|---|---|
| Home (hero) | Rebahan **di atas tumpukan block oranye** sambil main laptop, bereaksi ke kursor. Saat diklik, mendorong atau menjatuhkan satu block. |
| Work | Mengintip dari pinggir layar, ikut miring saat globe diputar |
| UI Exploration | Nongkrong di atas salah satu sel, ikut "mencoba" komponen yang sedang di-hover |
| About | Pose "foto profil" dengan kacamata, plus nongkrong di atas kartu di section kanvas draggable |
| Contact | Pegang/lempar amplop atau melambai |
| Loading | Guling-guling (pose lutut dipeluk) |
| 404 | Tengkurap lemas di sofa, **bangun** saat game selesai |

### Produksi

- **Endah** menggambar mascot sebagai vektor, dipisah per layer (badan, mata kiri, mata kanan, kacamata, tiap tangan, tiap kaki, bayangan), lalu membuat animasinya di **Rive** (lewat Rive CLI di Mac).
- **Kontrak Rive ↔ kode:**
  - State machine bernama **`Mascot`**.
  - Input: `pointerX`, `pointerY`, `isHover`, `click`, `page`, `idleTime`.
- **Claude** menyambungkan input tersebut dari kode.
- **Fallback:** SVG statis untuk `prefers-reduced-motion` dan saat Rive gagal dimuat.
- Mascot diberi `aria-hidden` karena dekoratif.

---

## 6. Motion principles

| Prinsip | Aturan |
|---|---|
| **Purposeful** | Setiap animasi punya alasan: arahkan perhatian, kasih feedback, atau sambungkan konteks. |
| **Snappy UI, bouncy mascot** | UI cepat dan tegas, mascot elastis dan ekspresif. |
| **Physical** | Drag pakai inertia, kartu punya bobot. |
| **Interruptible** | Animasi bisa dipotong user kapan saja, tidak mengunci interaksi. |

**Token motion:**

| Token / nilai di code | Nilai | Pemakaian |
|---|---|---|
| `--motion-ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Masuk, reveal, tooltip, block reveal |
| ease-in-out | `cubic-bezier(0.65, 0, 0.35, 1)` | Page transition grid, digit jam menggulung |
| ease-in-out kuat | `cubic-bezier(0.77, 0, 0.175, 1)` | Transisi fokus globe Work |
| `--motion-duration-fast` | 200ms | Tooltip, hover kecil |
| hover nav / CTA | 100–120ms per kotak, `steps(3)` | Dissolve piksel |
| lambat | 600–900ms | Page transition, jam, terbang ke cluster |
| spring (JS) | k=900, c=30 | Anchor wordmark footer kembali ke tempat |

Ease-in-out belum dijadikan token; kalau dipakai di tempat ketiga, buat `--motion-ease-in-out`. *(rencana: spring UI/playful untuk pop up, mascot, kartu draggable.)*

**Urutan pembuka (kunjungan pertama)** *(rencana, belum dibangun)*:
1. **Preloader:** maksimal ±1.5 detik, hanya di kunjungan pertama. Tampilannya kertas grid + teks Geist Mono + mascot guling-guling.
2. **Hero:** block oranye muncul satu per satu dari bawah.
3. Titik persimpangan grid fade-in.
4. Mascot "mendarat" di atas block.

**Motion di Home (sudah dibangun):**

| Elemen | Gerak |
|---|---|
| About panel | `translateX` 360ms ease-out |
| Ikon Approach | garis tergambar (stroke-dashoffset) saat masuk layar, jeda 150ms per sel; garis putus-putus fade-in setelahnya |
| Wordmark footer | gaya paper.design/mono (nilai diambil dari live page): garis dashed 3 2 + label 10px mono oranye soft, outline 0.5px, anchor sudut kotak 5px, anchor halus diamond oranye, ujung handle ring 4.5px, outline dari font Geist Medium dengan anchor hanya di titik ekstrem & sudut, halftone canvas titik kotak di grid selang-seling (padat di dekat glyph, menipis di tepi). Outline tergambar 1.6s, guides → halftone → anchor muncul berurutan. Anchor yang di-drag kembali dengan spring k=900, c=30 (±250ms, sedikit overshoot) |
| Work card | media zoom 1.03 saat hover; drag-to-scroll dengan mouse |
| UI Exploration | desktop (≥1024px): section menempel dan scroll vertikal menggeser baris sel ke samping (±0.72px per 1px scroll); mobile / reduced motion: scroll horizontal biasa dengan snap |
| Contact | sheet di atasnya bergeser pergi membuka kanvas yang diam (lihat 4.4); jendela di-drag mengikuti pointer, dibatasi kanvas; jejak ASCII kursor |
| Header | dissolve piksel nav & CTA, digit jam menggulung tiap detik, mascot logo melambai (Lottie) |
| Page transition | grid crosshair (default) atau block reveal, lihat 4.2 |

Drag dan ruler hanya aktif di ≥1024px dengan pointer halus (mouse/trackpad).

**Aturan wajib:**
- `prefers-reduced-motion`: semua langsung tampil tanpa animasi, globe tidak melayang sendiri, mascot berupa SVG statis.
- Animasi cuma `transform` dan `opacity` sebisa mungkin.

---

## 7. Information architecture

Menu: **Home · About me · Work · UI Exploration** + CTA *Work with me* (→ `/#contact`).

```
Sudah ada:
/                          Home (Hero, Selected work, UI Exploration, Approach, Contact)
/about/                    Home dengan About panel terbuka
/work/                     Globe (desktop) · bento (mobile) · grid list (fallback)
/work/[slug]               Case study (template sederhana, lihat 7.3)
/404                       Page not found + Back home
/#ui-exploration           section UI Exploration di Home (link nav)
/#contact                  section Contact di Home (CTA header)

Rencana:
/ui-exploration            Grid live components
/ui-exploration/[slug]     Grid + pop up komponen terbuka (halaman statis sungguhan)
```

Contact tetap jadi section di Home (tidak ada halaman `/contact`).

### 7.1 Home
Navbar sticky + ruler scroll di kiri (desktop). Urutan section:

1. **Hero:** dibuat bersih: ruler atas + kiri dan block kuning/oranye + diamond di pojok bawah saja (hairline, busur, titik grid dan mascot line dihapus). Headline "Interfaces with personality.", lede, CTA *View work* (→ Selected work) / *Work with me* (→ Contact).
2. **(01) Selected work** — "Things I've shipped": baris kartu horizontal (scroll + snap, drag dengan mouse), maks 6 project featured, kartu terakhir "All work →". Tanpa cover, kartu menampilkan mockup CSS sesuai kategori (phone / spread / browser).
3. **(02) UI Exploration** — "Try my components": tab kategori tanpa tab "All" (Carousel 7 · Button 5 · WebGL 6, data di `src/data/explorations.ts`); kategori pertama terpilih default. Di desktop section menempel dan scroll menggeser sel ke samping.
4. **(03) Approach** — "How we'll work together": 4 langkah (Listen, Shape, Craft, Ship) dengan ikon isometrik.
5. **(04) Contact** — "Say hello.": kanvas window draggable dengan efek reveal; di bawah 1024px otomatis jadi daftar (2 kolom di HP); tombol *View as list* dan *Reset layout*.
6. **Footer:** grid sel + wordmark "design" + bar bawah (© dan *Back to top ↑*).

Dihapus dari rencana awal: section Services (pindah ke About panel), About snippet (diganti About panel), dan band oranye footer.

### 7.2 Work — globe ala Griflan
- **Bentuk:** dinding tile dibungkus ke **globe**: menggulung ke depan (radius 2625), dilihat dengan kamera **perspektif** (FOV 48°, miring 66°, tinggi 1050). Baris dekat tetap datar (radius samping 16000); mendekati horizon radius sampingnya mengecil sampai 1100, jadi baris terjauh melengkung membentuk kubah/kerucut dan ujungnya memudar. Kolom menguncup ke kutub (`LAT0` 0.5). **Vignette berbentuk kerucut** di layar: di bawah hanya tepi paling luar yang memudar, makin ke horizon area yang terlihat makin sempit (grid ikut memudar sampai 20%), jadi siluet globe menguncup seperti Griflan. **Semua tile pas di kotak grid** (1 sel = 150×175; tile 1–2 sel lebar, inset 8 supaya garis grid terlihat di antara tile); cluster 4×2 sel, jarak antar cluster 2 sel. Seperti Griflan: maksimal 3 baris terlihat (bawah besar dan terpotong tepi bawah, tengah, dan satu baris tipis di horizon), sedikit cluster per baris. Mode fokus tetap datar dari atas.
- **Tak berujung:** berputar terus ke kiri/kanan dan atas/bawah. Satu project bisa muncul beberapa kali, dan duplikatnya dijauhkan satu sama lain.
- **Isi:** case study (cluster besar) + item UI Exploration (cluster kecil), supaya tile unik cukup banyak.
- **Navigasi:**
  - Drag dengan inertia.
  - Scroll vertikal; horizontal / shift+scroll untuk memutar.
  - Keyboard: arrow keys, PageUp/Down, Home/End.
  - Tidak ada zoom.
  - Globe **tidak pernah berhenti** (seperti Griflan): momentum lemparan drag melambat lalu langsung menyatu dengan gerakan melayang tanpa jeda, ke arah lemparan terakhir, dengan kecepatan ±0.2 lebar cluster per detik (mengacu ke video Griflan). Mati saat reduced-motion.
- **Kategori** (UI/UX Design · Web Design · Graphic Design; id di code `ui-ux`, `web`, `editorial`) ada di menu. Memilih project dari menu "menerbangkan" globe ke project itu.
- **Klik cluster:** kamera terbang masuk sampai cluster memenuhi layar (mode fokus ala Griflan). **Signature moment (beda dari Griflan):** selama terbang cluster *menggembung seperti bantal* (pillow bend, puncak di tengah perjalanan, rata saat mendarat). Saat pindah project di mode fokus (scroll/panah), **cluster tetap di tempat dan bekerja persis seperti slider code_4**: cluster digambar sebagai satu bidang (gambar cluster yang dikomposisi, resolusi tinggi), satu notch wheel mouse langsung pindah satu project (trackpad: scrub kontinu 0.0025 per px), posisi mengejar dengan faktor 0.05 lalu snap ke project terdekat, isi seluruh cluster bergulir vertikal tanpa fade. Intensitas bertanda: scroll ke bawah bantal menggembung ke depan (garis luar cluster ditahan di dalam layar, hanya tengahnya yang maju), scroll ke atas melengkung ke belakang + mengecil; intensitas meluruh sendiri (×0.98/frame). Antar project ada jeda kosong (16% tinggi cluster) supaya jelas "ini project berikutnya". Permukaan globe diratakan saat fokus jadi cluster benar-benar persegi panjang, dan cluster full bleed ala Griflan (±97% lebar, hampir setinggi layar). Saat fokus hanya pill atas yang tampil: koordinat, tag, ticker, Index dan List view disembunyikan. Judul pill berganti saat snap. **List view** (tombol pojok kanan bawah) = mode fokus dengan step versi slider: kamera *terbang ke samping* ke cluster berikutnya sementara isi tile wipe dari project lama, dengan pillow bend. Saat aktif tombolnya jadi "Globe view" untuk kembali. Grid kartu HTML tetap ada sebagai fallback (mobile, reduced motion, tanpa WebGL); Index tetap jadi daftar lengkap. Reduced motion: langsung pindah tanpa efek. Pill atas: ← All · nama project ▾ (picker custom ala shadcn Select: daftar per disiplin dengan label mono oranye, tahun di kanan, ✓ di project aktif; "Work with me" tidak diulang karena sudah ada di header). Scroll/panah pindah ke project berikutnya, Esc atau klik area kosong untuk keluar. Belum ada link ke case study (dedicated page per case menyusul). UI Exploration belum masuk globe.
- **Mobile (< 768px): bento ala Griflan** (dari recording Endah, ref. labs.griflan.com/projects/mailerbot). Globe tidak dipakai di mobile: di layar portrait cluster terpotong di kiri-kanan dan tap sulit karena globe terus bergerak. Sebagai gantinya tiap project tampil sebagai **cluster yang sama (6 tile, warna & isi placeholder sama dengan globe)** disusun **2 kolom, gap 4px**: pola A = tile judul lebar, 2 persegi, tile lebar, 2 persegi; pola B = tile judul lebar, 4 persegi, tile lebar penutup (bergantian per project). Di atas tiap cluster ada **bar judul sticky** (nama project 16px diam di kiri + tag mono 12px kapital muted sebagai **ticker** yang bergeser ke kiri ±30px/detik tanpa putus, tepi memudar lewat mask; hanya ticker project aktif yang berjalan, reduced motion: diam) yang menempel di bawah header dan didorong bar project berikutnya. Filter disiplin tetap di atas; tombol Globe view disembunyikan di mobile. **Active state:** project yang melewati garis 40% layar (di bawah header) aktif; project lain diberi overlay `--color-bg-default` 60% di atas tile-nya dan judul bar jadi muted, berganti halus (320ms ease, tanpa transisi saat reduced motion).
- **Overlay:** (baris tagline dihapus 2026-12-07; globe langsung di bawah nav) koordinat Kuala Lumpur di pojok atas, ticker di bawah tengah, tombol Index (kiri bawah) dan List view (kanan bawah).
- **Tampilan:** tema terang, garis lintang/bujur memakai warna hairline.
- **Fallback:** grid list biasa (dengan filter kategori) untuk mobile lemah, `prefers-reduced-motion`, dan browser tanpa WebGL.

### 7.3 Case study (template)

**Sekarang** (`src/pages/work/[...slug].astro`): judul 67px + lede muted di kiri, meta (Client, Role, Year, Discipline, tampil kalau diisi) mono di kanan; cover full-width kalau ada; isi Markdown di kolom tengah ±690px; tag mono caps muted; link *← All work*; lalu footer. Konten dari `src/content/projects/*.md`.

**Rencana struktur lengkap:**
1. Hero: judul, cover, role, timeline, tools, tim.
2. Overview: konteks & masalah.
3. Process: riset → insight → flow → wireframe → iterasi.
4. Key decisions & alasannya.
5. Final design (mockup).
6. Outcome / impact.
7. Reflection.
8. Next project.

**Layout (rencana):** sticky nav di kiri (section marker, ala feature nav Mistral), konten bertumpuk dalam sel ber-border di kanan.

### 7.4 UI Exploration — ala bencho.dev, pakai grid Mistral

**Sekarang:** hanya section (02) di Home (lihat 7.1), preview masih placeholder. Halaman sendiri dan pop up di bawah ini *(rencana)*.

**Grid:**
- **3 kolom sel seragam** (tinggi sama, ±400×480px) di area tengah. Di mobile jadi 1 kolom.
- Sel ber-border hairline, sudut tajam, saling menempel.
- Setiap sel berisi **satu live component** di tengah, yang baru di-mount saat masuk layar.
- **Hover:** bar di bawah sel menampilkan nama komponen + tombol replay/open. Di HP, nama selalu tampil.
- **Filter chip per jenis interaksi:** Hover, Press, Drag, Slide, Type, Loading, dan seterusnya. Gayanya kotak ber-border, bukan pill.

**Pop up (klik sel):**
- Modal di tengah dengan backdrop gelap transparan, dibingkai hairline.
- **Kiri:** stage besar untuk mencoba komponen.
- **Kanan:** panel berisi judul, tag, catatan desain singkat, dan daftar state.
- URL berubah ke `/ui-exploration/<slug>`. Setiap slug adalah **halaman statis sungguhan** (grid + pop up sudah terbuka), jadi link yang dibagikan dan refresh selalu jalan.
- Ditutup dengan Esc, klik di luar, atau tombol ×.
- Di HP: stage di atas, panel di bawah.
- Tidak ada tab Code (audiensnya studio dan klien, bukan developer).

### 7.5 About
- **Sudah dibangun sebagai panel geser** dari kiri di atas Home (`/about/` merender Home dengan panel terbuka, jadi link dan refresh tetap jalan). Lebar panel mengikuti tepi kanan link nav terakhir (UI Exploration), jadi border kanannya sejajar garis nav; di belakangnya ada scrim gelap tipis (28% `--color-bg-inverse`, header tetap terang) dan klik scrim menutup panel. Bisa dibuka di semua halaman. Isi sekarang: mascot line-art, "Hi, I'm Endah.", bio, Services (UI/UX Design, Web Design, Graphic Design) bergaya daftar isi dengan label mono `--color-text-accent`, kontak. Label nav: **About me**.
- Rencana lanjutan (bisa masuk panel atau halaman penuh nanti):
- Bio dengan suara sendiri, foto, pengalaman, skill, tools, CV (PDF).
- Section **kanvas draggable**: kartu-kartu kecil berisi tools favorit, buku/majalah editorial yang menginspirasi, dan fun facts, yang bisa diacak-acak. Mascot nongkrong di atas salah satunya.

### 7.6 Contact
- Section di Home (`#contact`), bukan halaman sendiri. Kanvas dan efek reveal: lihat 4.4 (*Kanvas draggable*).
- **Tertindih (ref. paper.design/mono):** halaman di atasnya adalah satu lembar (sheet) yang menindih kanvas Contact. Contact menempel di bawah layar, dan saat scroll tepi bawah sheet (garis + bayangan tipis) meluncur naik membuka kanvas yang diam.
- Email ada di jendela *email.me* dan di footer. *(rencana: klik untuk copy, link CV, Services singkat untuk klien freelance.)*

### 7.7 404
**Sekarang:** judul "Page not found" + link *← Back home*, lalu footer.

**Rencana:**
- Kanvas draggable berisi block oranye yang berserakan, dengan mascot tengkurap lemas.
- Pengunjung menyusun block jadi tumpukan, lalu mascot bangun, naik ke atas tumpukan, dan muncul tombol *Back home*.
- Game-nya singkat (5–10 detik). Tombol *Back home* **selalu terlihat dari awal**.

---

## 8. Tech stack

| Kebutuhan | Pilihan | Alasan |
|---|---|---|
| Framework | **Astro** (static output) | HTML statis = cepat by default, JS hanya untuk islands. SEO + OG per case study tetap gampang. |
| Bahasa | **TypeScript** (strict) | Aman saat proyek membesar |
| Interaksi | **Vanilla TypeScript** di `<script>` komponen Astro (tanpa React). Animasi lewat CSS transition dan WAAPI | Nol framework runtime; React/Motion hanya kalau nanti benar-benar perlu (pop up UI Exploration, Rive) |
| Styling | **CSS variables** (`src/styles/tokens.css`) + scoped style | Token jadi sumber utama |
| Font | **Geist, Geist Mono** via Fontsource (`@fontsource-variable/*`) | Satu keluarga, free commercial use, self-hosted |
| Page transition | **Vanilla, full page load** (tanpa ClientRouter): `PageTransitionGrid.astro` (default) dan `PageTransition.astro` (block reveal), dipilih lewat `PAGE_TRANSITION` di `src/consts.ts` | ClientRouter + shared element globe → case study bisa jadi langkah berikutnya |
| Globe Work | **Three.js** (WebGL), logika di `src/lib/globe.ts` | Jalan di hampir semua browser, tidak seperti WebGPU |
| Drag | Pointer events vanilla (Contact, Selected work, anchor wordmark) | Cukup untuk sekarang |
| Mascot | Sekarang **SVG + Lottie** (`lottie-web`); *(rencana: Rive runtime)* | State machine interaktif nanti |
| Konten | **Content collections + Markdown** (`src/content/projects/*.md`, schema di `src/content.config.ts`); UI Exploration di `src/data/explorations.ts` | Tambah project = tambah 1 file, frontmatter divalidasi schema |
| CMS | **Tidak ada dulu** | Konten ditulis di file Markdown. Kalau nanti butuh editor visual: Keystatic di atas file yang sama. |
| Smooth scroll / GSAP | **Tidak dipakai dulu** | Mistral pun pakai scroll native. Tambahkan hanya kalau ada kebutuhan jelas. |
| Gambar | `astro:assets` (`<Image />`, AVIF/WebP) | Performa |
| Preview | **GitHub Pages** di `endahbyu.github.io/Portfolio/` | Gratis, auto-deploy tiap push ke `main` (repo harus public) |
| Deploy final | **VPS sendiri** (Caddy serve `dist/`) | Setelah desain dan konten fix |
| Tes workflow lokal | **`act`** (Docker) | Hanya saat mengubah file workflow GitHub Actions |
| Analytics | Plausible / Umami | Lihat project mana yang paling dilihat |

**Base path:**
- Di GitHub Pages situsnya tinggal di sub-folder `/Portfolio/`. `astro.config.mjs` membaca `SITE_URL` dan `BASE_PATH` dari environment, dengan default `https://endahbyu.github.io` + `/Portfolio`.
- **Semua link internal dan file di `public/`** (`.riv`, favicon, dll.) wajib lewat `withBase()` dari `src/lib/url.ts`. Jangan hardcode `/`. Gambar lewat `astro:assets` sudah otomatis ikut base.
- Saat pindah ke VPS dengan domain sendiri, cukup set `SITE_URL=https://<domain>` dan `BASE_PATH=/` di workflow deploy.

**Prinsip JS:** halaman default-nya HTML statis; tiap komponen membawa script kecilnya sendiri. Yang berat (Three.js globe, Lottie) hanya dimuat di halaman/saat interaksi yang membutuhkannya.

### Struktur folder (sekarang)

```
src/
  pages/
    index.astro                Home
    about.astro                Home + About panel terbuka
    work/index.astro           Globe (desktop) + bento (mobile) + fallback list
    work/[...slug].astro       Case study
    404.astro
  layouts/      BaseLayout (head, SEO, Header, Footer, page transition)
  components/
    Header.astro               nav, jam, CTA
    AboutPanel.astro
    Footer.astro, Wordmark.astro
    MascotLogo.astro, MascotLine.astro
    PageTransition.astro, PageTransitionGrid.astro
    ExplorationCarousel.astro
    ProjectCard.astro, ProjectGrid.astro
    home/        Home, Hero, SideRuler, SelectedWork, Approach, IsoIcon, Contact
  content/projects/*.md        project / case study
  content.config.ts            schema frontmatter
  data/         explorations.ts, wordmark.ts
  lib/          url.ts (withBase), projects.ts, globe.ts
  styles/
    tokens.css   token lama + primitive → semantic → component (lihat 4.0)
    global.css   reset + class tipografi + .btn
  assets/       mascot/logo-mascot.svg, lottie/mascot-wave.json, projects/*
```

*(rencana: `pages/ui-exploration/`, komponen mascot Rive, pop up UI Exploration.)*

---

## 9. Kualitas & aturan teknis

- **Performa:** Lighthouse 90+ di mobile. LCP < 2.5s. Lazy-load gambar, live components, dan Rive di bawah fold. Globe dimuat hanya di halaman Work.
- **Accessibility:**
  - Semua interaksi bisa pakai keyboard: globe (arrow keys), kartu draggable (fokus + panah, Enter), dan pop up (focus trap, Esc menutup).
  - Kontras teks minimal AA. Oranye tidak dipakai untuk teks body.
  - Alt text di semua gambar. Mascot `aria-hidden`.
  - Focus ring terlihat jelas.
  - `prefers-reduced-motion` dihormati (lihat bagian 6).
- **Mobile:** hover tidak ada di HP, jadi nama komponen selalu tampil dan interaksi diganti tap/scroll. Modul grid jadi 60px.
- **SEO:** metadata + OG image per halaman, per case study, dan per komponen UI Exploration.
- **Konten mudah ditambah:** project baru dan komponen baru cukup dengan satu file MDX.

---

## 10. Aset yang perlu disiapkan

- [ ] Mascot vektor (line-art, kacamata), dipisah per layer
- [ ] File Rive dengan state machine `Mascot` (lihat bagian 5) + pose per halaman
- [ ] 3–4 case study terpilih dari portfolio lama (endahdesign.framer.ai), teks dirapikan ke template 7.3
- [ ] Mockup resolusi tinggi per case study (6 gambar/video per project untuk cluster globe)
- [ ] Daftar UI components untuk UI Exploration + catatan desain dan tag interaksinya
- [ ] Isi kanvas About: tools, buku/majalah, fun facts
- [ ] Positioning satu kalimat + copy Services
- [ ] Bio, foto, CV PDF, link sosial
- [ ] Nama domain (untuk tahap VPS)

---

## 11. Roadmap

1. ✅ **Foundation:** token (warna, modul, font, motion), sel/grid Mistral, navbar, base-path helper, deploy preview ke GitHub Pages.
2. ✅ **Layout:** footer grid + wordmark, block hero, page transition (grid + blocks).
3. 🟡 **Konten statis:** Home lengkap; case study dan 404 masih versi sederhana; konten masih placeholder.
4. 🟡 **UI Exploration:** section di Home sudah ada; live components, pop up dan halaman per komponen belum.
5. 🟡 **Work:** globe WebGL + mode fokus + bento mobile sudah; template case study lengkap dan shared element transition belum.
6. 🟡 **Kanvas draggable:** Contact sudah; game 404 belum.
7. **Mascot:** Rive state machine, dipasang di Home dulu, lalu halaman lain.
8. **Polish:** preloader, animasi hero, performa, a11y, mobile, reduced-motion, OG image.
9. **Test** ke 3–5 orang (termasuk non-designer), iterasi, pindah ke VPS + domain, launch.

---

## 12. Referensi

| Elemen | Situs |
|---|---|
| Grid, block, tipografi, warna netral | https://mistral.ai/ |
| Nav, page transition, footer grid | https://heronaiapp.com/ |
| Kartu Selected work | https://try.link-kit.com/ |
| Canvas grid, kartu draggable | https://paper.design/mono |
| Globe Work | https://labs.griflan.com/ |
| UI Exploration + pop up | https://bencho.dev/ |
| Portfolio lama | https://endahdesign.framer.ai/ |
