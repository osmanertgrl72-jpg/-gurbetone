---
name: GitHub Repository
description: GurbetOne projesinin GitHub repo bilgileri ve push akışı
---

**Remote URL:** `https://github.com/osmanertgrl72-jpg/-gurbetone.git`
**Remote name:** `origin`
**Branch:** `main`

**Why:** Kullanıcı kodların GitHub'da yedeklenmesini ve sahipliğini istiyor. Her önemli değişiklikten sonra `git add -A && git commit -m "..." && git push origin main` ile push edilmeli.

**How to apply:** Her önemli feature veya fix sonrası `gitPush({ branch: "main", provider: "github" })` callback'ini CodeExecution üzerinden çağır.
