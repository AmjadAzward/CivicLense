import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'
import { passportKnowledge } from '@/lib/knowledge'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
const schema = z.object({
  message: z.string().trim().min(1).max(3000),
  language: z.enum(['English', 'Sinhala', 'Tamil']).default('English'),
  sessionId: z.string().uuid().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } }
    if (!user) return NextResponse.json({ error: 'Sign in as a citizen to use the assistant.' }, { status: 401 })
    const parsed = schema.safeParse(await req.json())
    if (!parsed.success) return NextResponse.json({ error: 'Enter a question (up to 3,000 characters).' }, { status: 400 })
    const { message, language, sessionId } = parsed.data
    let permittedSession: string | null = null
    if (supabase && user && sessionId) {
      const { data } = await supabase.from('chat_sessions').select('id').eq('id', sessionId).eq('user_id', user.id).maybeSingle()
      if (data) permittedSession = data.id
    }

    const sources = sourceLinks()
    let retrievedContext = ''
    if (supabase && process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
        const embedded = await ai.models.embedContent({
          model: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',
          contents: message,
          config: { outputDimensionality: 768, taskType: 'RETRIEVAL_QUERY' },
        })
        const vector = embedded.embeddings?.[0]?.values
        if (vector?.length === 768) {
          const { data: chunks, error } = await supabase.rpc('match_document_chunks', {
            query_embedding: vector, match_count: 5, filter_service_slug: 'passport',
          })
          if (!error && chunks?.length) {
            retrievedContext = chunks.map((chunk: { title: string; content: string; source_url: string; verified_at: string | null; section_reference: string | null }) =>
              `SOURCE: ${chunk.title}\nURL: ${chunk.source_url}\nVerified: ${chunk.verified_at ?? 'date not recorded'}\nSection: ${chunk.section_reference ?? 'not specified'}\nCONTENT: ${chunk.content}`,
            ).join('\n\n')
            sources.splice(0, sources.length, ...chunks.map((chunk: { title: string; source_url: string; verified_at: string | null; section_reference: string | null }) => ({
              title: `${chunk.title}${chunk.section_reference ? ` — ${chunk.section_reference}` : ''}${chunk.verified_at ? ` · verified ${chunk.verified_at}` : ' · verification date not recorded'}`,
              url: chunk.source_url,
            })))
          }
        }
      } catch (error) {
        console.warn('Knowledge retrieval unavailable; using the local guidance snapshot.', error)
      }
    }
    let answer: string
    if (!process.env.GEMINI_API_KEY) {
      answer = 'The AI assistant is not connected yet. Add GEMINI_API_KEY to .env.local and restart the development server. You can still use the official links below.'
    } else {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
      const result = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: `You are CivicLens, a careful Sri Lankan government-service guide. Respond in ${language}, using simple accessible language. Only state factual passport requirements supported by the retrieved official content below or the local knowledge snapshot. Do not invent requirements, fees, processing times, office hours, appointments, eligibility or legal advice. Distinguish generally listed documents from conditional documents. If circumstances matter, ask a short follow-up. If a question is outside the available guidance, say you cannot verify it and direct the user to an official source. End by reminding the user to verify live guidance before applying.\nRETRIEVED OFFICIAL CONTENT (may be empty):\n${retrievedContext || 'No published knowledge chunks were retrieved.'}\nLOCAL KNOWLEDGE SNAPSHOT:\n${passportKnowledge}\nUSER QUESTION:\n${message}`,
        config: { temperature: 0.2 },
      })
      answer = result.text || 'I could not prepare an answer. Please try again.'
    }
    if (supabase && permittedSession) {
      await supabase.from('chat_messages').insert({ session_id: permittedSession, role: 'assistant', content: answer, sources })
      await supabase.from('chat_sessions').update({ language, updated_at: new Date().toISOString() }).eq('id', permittedSession)
    }
    if (supabase && user) await supabase.from('usage_events').insert({ event_name: 'assistant_question', service_slug: 'passport', language })
    return NextResponse.json({ answer, sources })
  } catch (error) {
    console.error('Assistant API error', error)
    return NextResponse.json({ error: 'The assistant is temporarily unavailable. Please try again.' }, { status: 500 })
  }
}

function sourceLinks() {
  return [
    { title: 'Official passport requirements', url: 'https://www.immigration.gov.lk/pages_e.php?id=8' },
    { title: 'Official application forms', url: 'https://www.immigration.gov.lk/pages_e.php?id=24' },
  ]
}
