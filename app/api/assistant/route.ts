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

type StructuredAnswer = {
  title: string
  summary: string
  answerType: string
  sections: {
    heading: string
    type: 'paragraph' | 'steps' | 'checklist' | 'bullets' | 'table' | 'contact' | 'links'
    content?: string
    items?: string[]
  }[]
  importantNotes: string[]
  officialLinks: {
    title: string
    url: string
  }[]
  followUpQuestions: string[]
}

const structuredAnswerSchema = z.object({
  title: z.string(),
  summary: z.string(),
  answerType: z.string().default('general'),
  sections: z.array(
    z.object({
      heading: z.string(),
      type: z.enum([
        'paragraph',
        'steps',
        'checklist',
        'bullets',
        'table',
        'contact',
        'links',
      ]),
      content: z.string().optional(),
      items: z.array(z.string()).default([]),
    })
  ),
  importantNotes: z.array(z.string()).default([]),
  officialLinks: z.array(
    z.object({
      title: z.string(),
      url: z.string(),
    })
  ).default([]),
  followUpQuestions: z.array(z.string()).default([]),
})

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = supabase
      ? await supabase.auth.getUser()
      : { data: { user: null } }

    if (!user) {
      return NextResponse.json(
        { error: 'Sign in as a citizen to use the assistant.' },
        { status: 401 }
      )
    }

    const parsed = schema.safeParse(await req.json())

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a question (up to 3,000 characters).' },
        { status: 400 }
      )
    }

    const { message, language, sessionId } = parsed.data

    let permittedSession: string | null = null

    if (supabase && user && sessionId) {
      const { data } = await supabase
        .from('chat_sessions')
        .select('id')
        .eq('id', sessionId)
        .eq('user_id', user.id)
        .maybeSingle()

      if (data) permittedSession = data.id
    }

    // Identify passport questions so the local passport snapshot
    // is not incorrectly used for unrelated government services.
    const isPassportQuestion =
      /\bpassport\b|ගමන් බලපත්‍ර|கடவுச்சீட்டு/i.test(message)

    const sources = isPassportQuestion ? sourceLinks() : []

    let retrievedContext = ''

    // Retrieve relevant government information from Supabase.
      if (
        supabase &&
        process.env.GEMINI_API_KEY &&
        !isPassportQuestion
      ) {
      try {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
        })

        const embedded = await ai.models.embedContent({
          model:
            process.env.GEMINI_EMBEDDING_MODEL ||
            'gemini-embedding-001',
          contents: message,
          config: {
            outputDimensionality: 768,
            taskType: 'RETRIEVAL_QUERY',
          },
        })

        const vector = embedded.embeddings?.[0]?.values

        if (vector?.length === 768) {
          const { data: chunks, error } = await supabase.rpc(
            'match_document_chunks',
            {
              query_embedding: vector,
              match_count: 3,

              // Search across services instead of limiting
              // every question to passport information.
              filter_service_slug: null,
            }
          )

          if (!error && chunks?.length) {
            retrievedContext = chunks
              .map(
                (chunk: {
                  title: string
                  content: string
                  source_url: string
                  verified_at: string | null
                  section_reference: string | null
                }) =>
                  `SOURCE: ${chunk.title}
URL: ${chunk.source_url}
Verified: ${chunk.verified_at ?? 'date not recorded'}
Section: ${chunk.section_reference ?? 'not specified'}
CONTENT: ${chunk.content}`
              )
              .join('\n\n')

            sources.splice(
              0,
              sources.length,
              ...chunks.map(
                (chunk: {
                  title: string
                  source_url: string
                  verified_at: string | null
                  section_reference: string | null
                }) => ({
                  title: `${chunk.title}${
                    chunk.section_reference
                      ? ` — ${chunk.section_reference}`
                      : ''
                  }${
                    chunk.verified_at
                      ? ` · verified ${chunk.verified_at}`
                      : ' · verification date not recorded'
                  }`,
                  url: chunk.source_url,
                })
              )
            )
          }
        }
      } catch (error) {
        console.warn(
          'Knowledge retrieval unavailable; using available guidance.',
          error
        )
      }
    }

    let answer: string | StructuredAnswer

    if (!process.env.GEMINI_API_KEY) {
      answer =
        'The AI assistant is not connected yet. Add GEMINI_API_KEY to .env.local and restart the development server. You can still use the official links below.'
    } else {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
      })

      const prompt = `
You are CivicLens, a careful Sri Lankan government-service information assistant.

YOUR ROLE:
Help citizens understand Sri Lankan government services and procedures.

USER LANGUAGE:
${language}

Always write the complete answer in the user's selected language.

USER QUESTION:
${message}

RETRIEVED OFFICIAL CONTENT:
${retrievedContext || 'No relevant official knowledge chunks were retrieved.'}

LOCAL PASSPORT KNOWLEDGE SNAPSHOT:
${isPassportQuestion ? passportKnowledge : 'Not applicable to this question.'}

INSTRUCTIONS:

1. Answer the user's actual question.
2. Use retrieved official content as your main source of factual information.
3. Use the local passport snapshot only for passport-related questions.
4. Do not invent government requirements, fees, processing times,
   office hours, appointments, eligibility rules, addresses or URLs.
5. If the available information is insufficient, clearly explain
   what cannot be verified.
6. Distinguish required documents from conditional documents.
7. Use simple, accessible language.
8. Ask relevant follow-up questions when the user's circumstances matter.
9. Include only relevant official links supported by the retrieved
   content or the available passport snapshot.
10. Remind users to verify current information with the relevant
    government authority.

RESPONSE FORMAT:

Return valid JSON only, without Markdown code fences.

Use this structure:

{
  "title": "Short descriptive answer title",
  "summary": "A short introduction to the answer",
  "answerType": "general",
  "sections": [
    {
      "heading": "Section heading",
      "type": "paragraph",
      "content": "Explanation of the topic",
      "items": []
    }
  ],
  "importantNotes": [],
  "officialLinks": [
    {
      "title": "Official resource title",
      "url": "Verified official URL"
    }
  ],
  "followUpQuestions": []
}

AVAILABLE SECTION TYPES:

- paragraph: Explanations and general information.
- steps: Numbered procedures and instructions.
- checklist: Required documents or tasks.
- bullets: Important points.
- table: Comparisons and organized information.
- contact: Verified contact information.
- links: Relevant official resources.

RESPONSE RULES:

- Choose only the sections relevant to the user's question.
- Use numbered steps for procedures and checklists for documents.
- Use bullets for important information.
- Use tables only when comparisons are necessary.
- Keep answers concise, practical and easy to understand.
- Avoid repeating information.
- Use a maximum of 5 steps unless more are necessary.
- Include only relevant verified official links.
- Return empty arrays when information is unavailable.
- Every section must have a heading and a valid section type.
- The items field must contain an array of strings.
- Do not invent official URLs.
- All section headings, content, notes, links titles and follow-up
  questions must use ${language}.
- Do not provide legal advice.

The answer should help the user understand what to do next.
`

      const result = await generateWithRetry(ai, prompt)

      const rawAnswer = result.text?.trim()

      if (!rawAnswer) {
        answer = unavailableAnswer(language)
      } else {
        const parsedAnswer = parseStructuredAnswer(rawAnswer)

        if (parsedAnswer) {
          answer = parsedAnswer
        } else {
          console.error('Could not parse Gemini structured response.')
          answer = unavailableAnswer(language)
        }
      }
    }

    // Save the assistant response to Supabase.
    if (supabase && permittedSession) {
      const savedContent =
        typeof answer === 'string'
          ? answer
          : JSON.stringify(answer)

      await supabase.from('chat_messages').insert({
        session_id: permittedSession,
        role: 'assistant',
        content: savedContent,
        sources,
      })

      await supabase
        .from('chat_sessions')
        .update({
          language,
          updated_at: new Date().toISOString(),
        })
        .eq('id', permittedSession)
    }

    // Track assistant usage.
    if (supabase && user) {
      await supabase.from('usage_events').insert({
        event_name: 'assistant_question',
        service_slug: 'general',
        language,
      })
    }

    return NextResponse.json({ answer, sources })
  } catch (error) {
  console.error('Assistant API error:', error)

  return NextResponse.json(
    {
      error: 'The assistant is temporarily unavailable. Please try again.',
      details:
        error instanceof Error ? error.message : String(error),
    },
    { status: 500 }
  )
}
}

function parseStructuredAnswer(raw: string): StructuredAnswer | null {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()

  const candidates = [cleaned]
  const start = cleaned.indexOf('{')

  if (start >= 0 && start !== 0) {
    candidates.push(cleaned.slice(start))
  }

  for (const candidate of candidates) {
    try {
      const parsed = structuredAnswerSchema.safeParse(JSON.parse(candidate))

      if (parsed.success) return parsed.data
    } catch {
      // Try the next candidate; malformed model output is handled below.
    }
  }

  return null
}

function unavailableAnswer(language: 'English' | 'Sinhala' | 'Tamil'): StructuredAnswer {
  const messages = {
    English: {
      title: 'I could not prepare a clear answer',
      summary: 'Please try asking your question again.',
    },
    Sinhala: {
      title: 'පැහැදිලි පිළිතුරක් සකස් කළ නොහැකි විය',
      summary: 'කරුණාකර ඔබගේ ප්‍රශ්නය නැවත අසන්න.',
    },
    Tamil: {
      title: 'தெளிவான பதிலைத் தயாரிக்க முடியவில்லை',
      summary: 'தயவுசெய்து உங்கள் கேள்வியை மீண்டும் கேளுங்கள்.',
    },
  }

  return {
    ...messages[language],
    answerType: 'general',
    sections: [],
    importantNotes: [],
    officialLinks: [],
    followUpQuestions: [],
  }
}

function sourceLinks() {
  return [
    {
      title: 'Official passport requirements',
      url: 'https://www.immigration.gov.lk/pages_e.php?id=8',
    },
    {
      title: 'Official application forms',
      url: 'https://www.immigration.gov.lk/pages_e.php?id=24',
    },
  ]
}
async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string
) {
  const maxRetries = 1

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-3.5-flash',
        contents: prompt,
        config: {
          temperature: 0.2,
          responseMimeType: 'application/json',
          maxOutputTokens: 2500,
        },
      })
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error)

      const status = (error as { status?: number }).status

      const isTemporaryError =
        status === 503 ||
        message.includes('503') ||
        message.includes('UNAVAILABLE')

      if (!isTemporaryError || attempt === maxRetries) {
        throw error
      }

      const delay = 1000 * Math.pow(2, attempt) +
        Math.random() * 500

      console.warn(
        `Gemini temporarily unavailable. Retry ${attempt + 1} in ${Math.round(delay)}ms.`
      )

      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }

  throw new Error('Gemini request failed after retries.')
}