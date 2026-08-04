# Knowledge Importer

## Requisitos

1. Migración `00016_publish_batch.sql` aplicada en Supabase
2. Variables en `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY` (opcional; ver `KNOWLEDGE_EXTRACTOR`)
   - `KNOWLEDGE_EXTRACTOR=local` para procesar sin OpenAI

## Uso

```bash
npm run dev
```

Abre http://localhost:3000/admin/knowledge

## Flujo

1. **Subir PDF** → Storage `knowledge-imports` + registro en `kb_import_batches`
2. **Analizar manual** → extrae texto del PDF y estructura datos (local o OpenAI), guarda borrador
3. **Revisar** → editar síntomas, patrones, pares biomagnéticos
4. **Aprobar y publicar** → activa KB oficial vía `knowledge.publish_batch()`

## API

| Método | Ruta                                        | Descripción          |
| ------ | ------------------------------------------- | -------------------- |
| POST   | `/api/admin/knowledge/import`               | Subir PDF            |
| GET    | `/api/admin/knowledge/import`               | Listar lotes         |
| POST   | `/api/admin/knowledge/batches/[id]/process` | Procesar con IA      |
| GET    | `/api/admin/knowledge/batches/[id]`         | Detalle revisión     |
| POST   | `/api/admin/knowledge/batches/[id]`         | `publish` / `reject` |
| PATCH  | `/api/admin/knowledge/patterns/[id]`        | Editar patrón        |
| PATCH  | `/api/admin/knowledge/symptoms/[id]`        | Editar síntoma       |
| PATCH  | `/api/admin/knowledge/pairs/[id]`           | Editar par           |
