# Psicorei

SaaS de bienestar integral — backend Supabase.

## Backend

Ver [supabase/README.md](supabase/README.md) para aplicar migraciones, roles y configuración.

## Quick start (base de datos)

1. Crea proyecto en Supabase
2. Ejecuta migraciones `00001` → `00016` en SQL Editor
3. Asigna rol `psicorei_admin` a tu usuario

## Knowledge Importer

Ver [docs/knowledge-importer.md](docs/knowledge-importer.md).

```bash
cp .env.example .env.local
# Completa Supabase + OPENAI_API_KEY
npm run dev
```

Abre http://localhost:3000/admin/knowledge
