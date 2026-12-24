import { NextResponse } from 'next/server'
import { getAssistantReply, validateMessages } from '@/lib/assistant/providers'

// Assistant endpoint. With no API keys configured it answers from the
// built-in offline knowledge and makes no external calls. Messages are
// validated, never logged and never stored.
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 })
  }

  const messages = validateMessages(
    (body as { messages?: unknown } | null)?.messages,
  )
  if (!messages) {
    return NextResponse.json(
      { error: 'Expected { messages: [{ role, content }] } with the last message from the user.' },
      { status: 400 },
    )
  }

  const { reply, source } = await getAssistantReply(messages, process.env)
  return NextResponse.json({ reply, source })
}
