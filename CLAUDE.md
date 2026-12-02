# Instruksi untuk Claude

Baca [DESIGN-DIRECTION.md](DESIGN-DIRECTION.md) dan [PLAN.md](PLAN.md) sebelum mulai kerja di repo ini.

## Aturan branch (wajib)

- **Semua pekerjaan dilakukan langsung di branch `main`.** Commit dan push ke `main`.
- **Jangan membuat branch baru** (termasuk branch `claude/...` atau worktree) **tanpa persetujuan eksplisit dari Endah** di percakapan.
- Kalau session dimulai di branch lain, pindah ke `main` dulu (`git checkout main && git pull`) sebelum mengubah file. Jangan membawa commit dari branch lain tanpa bertanya.
- Jangan menghapus, me-rename, atau force-push branch apa pun tanpa persetujuan Endah.
- Kalau ada alasan kuat untuk memakai branch terpisah (misalnya eksperimen besar), tanya Endah dulu dan tunggu jawabannya.
