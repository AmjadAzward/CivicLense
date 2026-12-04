import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { createHash } from 'node:crypto'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const maxDuration = 60
const schema = z.object({
  serviceSlug: z.string().min(1).max(100),
  sourceId: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(3).max(180),
  sourceUrl: z.string().url().max(2000).refine((value) => value.startsWith('https://'), 'Official source URL must use HTTPS.'),
  language: z.enum(['English', 'Sinhala', 'Tamil', 'Mixed']),
  publicationDate: z.string().date().nullable().optional(),
  verifiedAt: z.string().date().nullable().optional(),
  status: z.enum(['draft', 'published']),
  content: z.string().trim().min(40).max(120000),
})

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 })
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Sign in with a staff account to continue.' }, { status: 401 })
  const { data: roles } = await supabase.from('user_roles').select('role').eq('user_id', user.id)
  if (!roles?.some((row) => row.role === 'admin' || row.role === 'editor')) return NextResponse.json({ error: 'Admin or editor access is required.' }, { status: 403 })

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Check the knowledge document fields.' }, { status: 400 })
  const input = parsed.data
  if (input.status === 'published' && !input.verifiedAt) return NextResponse.json({ error: 'Add the date you checked this source before publishing it.' }, { status: 400 })
  if (input.status === 'published' && !process.env.GEMINI_API_KEY) return NextResponse.json({ error: 'Add GEMINI_API_KEY on the server before publishing searchable content. You can save this document as a draft now.' }, { status: 503 })

  const { data: service } = await supabase.from('services').select('slug').eq('slug', input.serviceSlug).maybeSingle()
  if (!service) return NextResponse.json({ error: 'Select a service that exists in the catalogue.' }, { status: 400 })
  if (input.sourceId) {
    const { data: source } = await supabase.from('service_sources').select('id').eq('id', input.sourceId).eq('service_slug', input.serviceSlug).maybeSingle()
    if (!source) return NextResponse.json({ error: 'The selected source does not belong to this service.' }, { status: 400 })
  }

  const textChunks = splitText(input.content)
  if (textChunks.length > 100) return NextResponse.json({ error: 'This text is too long after chunking. Split it into smaller source sections.' }, { status: 400 })
  let vectors: number[][] = []
  let embeddingModel: string | null = null
  if (process.env.GEMINI_API_KEY) {
    embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001'
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
      for (let start = 0; start < textChunks.length; start += 8) {
        const batch = textChunks.slice(start, start + 8)
        const result = await ai.models.embedContent({ model: embeddingModel, contents: batch, config: { outputDimensionality: 768, taskType: 'RETRIEVAL_DOCUMENT', title: input.title } })
        const values = result.embeddings?.map((item) => item.values ?? []) ?? []
        if (values.length !== batch.length || values.some((item) => item.length !== 768)) throw new Error('Embedding model returned an unexpected vector size.')
        vectors.push(...values)
      }
    } catch (error) {
      console.error('Knowledge embedding failed', error)
      if (input.status === 'published') return NextResponse.json({ error: 'Could not prepare search embeddings, so this document was not published. Check the Gemini key and try again.' }, { status: 502 })
      vectors = []
      embeddingModel = null
    }
  }

  const contentHash = createHash('sha256').update(input.content).digest('hex')
  const { data: document, error: documentError } = await supabase.from('knowledge_documents').insert({
    service_slug: input.serviceSlug, source_id: input.sourceId ?? null, title: input.title,
    source_url: input.sourceUrl, language: input.language,
    publication_date: input.publicationDate ?? null, verified_at: input.verifiedAt ?? null,
    status: 'draft', content_hash: contentHash, uploaded_by: user.id,
  }).select('id').single()
  if (documentError || !document) return NextResponse.json({ error: documentError?.message ?? 'Could not create the knowledge record.' }, { status: 400 })

  const chunkRows = textChunks.map((content, index) => ({
    document_id: document.id, chunk_index: index, content, language: input.language,
    embedding: vectors[index]?.length === 768 ? vectors[index] : null,
    embedding_model: vectors[index] ? embeddingModel : null,
  }))
  const { error: chunkError } = await supabase.from('document_chunks').insert(chunkRows)
  if (chunkError) {
    await supabase.from('knowledge_documents').delete().eq('id', document.id)
    return NextResponse.json({ error: `Could not save searchable text: ${chunkError.message}` }, { status: 400 })
  }
  if (input.status === 'published') {
    const { error } = await supabase.from('knowledge_documents').update({ status: 'published' }).eq('id', document.id)
    if (error) {
      await supabase.from('knowledge_documents').delete().eq('id', document.id)
      return NextResponse.json({ error: `Content was saved but could not be published: ${error.message}` }, { status: 400 })
    }
  }
  return NextResponse.json({ id: document.id, chunks: chunkRows.length, status: input.status, embedded: vectors.length === chunkRows.length })
}

function splitText(text: string) {
  const paragraphs = text.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean)
  const chunks: string[] = []
  let current = ''
  for (const paragraph of paragraphs) {
    if (paragraph.length > 1400) {
      if (current) { chunks.push(current); current = '' }
      for (let offset = 0; offset < paragraph.length; offset += 1200) chunks.push(paragraph.slice(offset, offset + 1200))
      continue
    }
    if (current && current.length + paragraph.length + 2 > 1200) { chunks.push(current); current = '' }
    current = current ? `${current}\n\n${paragraph}` : paragraph
  }
  if (current) chunks.push(current)
  return chunks
}
