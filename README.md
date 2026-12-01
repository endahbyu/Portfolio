# Portfolio

Portfolio editorial & UI/UX design, dibangun dengan [Astro](https://astro.build).

- **[DESIGN-DIRECTION.md](DESIGN-DIRECTION.md)**: konsep, visual system, mascot, motion, IA, tech stack.
- **[PLAN.md](PLAN.md)**: fase build, status, open questions, decision log.

## Commands

| Command           | Fungsi                                      |
| ----------------- | ------------------------------------------- |
| `npm install`     | Install dependencies                        |
| `npm run dev`     | Dev server di `http://localhost:4321`       |
| `npm run build`   | Type-check + build static site ke `./dist/` |
| `npm run preview` | Preview hasil build                         |

## Struktur

```
src/
├── consts.ts              # nama situs, nav, daftar discipline
├── content.config.ts      # schema case study (frontmatter)
├── content/projects/      # 1 file .md/.mdx = 1 case study
├── assets/projects/       # gambar cover & isi case study (dioptimasi otomatis)
├── styles/
│   ├── tokens.css         # design tokens: colour, type scale, spacing, grid
│   └── global.css         # reset + utilities (.container, .grid, .prose)
├── layouts/BaseLayout.astro   # <head>, SEO/OG meta, header, footer
├── components/            # Header, Footer, ProjectCard, ProjectGrid
├── lib/projects.ts        # helper ambil & urutkan project
└── pages/
    ├── index.astro        # home + featured work
    ├── work/index.astro   # semua project, dikelompokkan per discipline
    ├── work/[...slug].astro  # halaman case study
    ├── about.astro
    └── 404.astro
```

## Menambah case study

Buat file baru di `src/content/projects/nama-project.md`:

```md
---
title: Judul Project
summary: Satu kalimat ringkas.
discipline: editorial # atau ui-ux
year: 2026
client: Nama Client
role: Art direction
tags: [magazine]
cover: ../../assets/projects/nama-project/cover.jpg
coverAlt: Deskripsi gambar
featured: true # tampil di home
draft: false   # true = hanya tampil di dev
order: 1       # lebih kecil = lebih awal
---

Isi case study…
```

URL-nya otomatis jadi `/work/nama-project/`. Frontmatter yang salah akan gagal saat build, jadi typo ketahuan lebih awal.

## Sebelum deploy

- Ganti `site` di `astro.config.mjs` ke domain final (dipakai untuk canonical URL & sitemap).
- Output-nya static (`dist/`), bisa di-deploy ke Netlify, Vercel, Cloudflare Pages atau GitHub Pages.
