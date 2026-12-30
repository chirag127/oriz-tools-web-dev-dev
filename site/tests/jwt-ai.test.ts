import { beforeEach, expect, it, vi } from 'vitest'
import type { Mock } from 'vitest'
import type { ReactElement, ReactNode } from 'react'
import type * as React from 'react'
import type * as Ai from '@chirag127/oriz-ai'
import { decodeJwt } from '../src/lib/tools'

const transport = vi.hoisted(() => ({ fetch: vi.fn(), ollamaUrl: 'http://localhost:11434', setters: [] as Mock[] }))
vi.mock('react', async (original) => ({
  ...await original<typeof React>(),
  useState: (initial: unknown) => {
    const setter = vi.fn()
    transport.setters.push(setter)
    return [initial, setter]
  },
}))
vi.mock('@chirag127/oriz-ui', () => ({ Badge: 'Badge', Button: 'Button' }))
vi.mock('@chirag127/oriz-ai', async (original) => {
  const actual = await original<typeof Ai>()
  return {
    ...actual,
    createAiClient: () => actual.createAiClient({
      fetch: transport.fetch as typeof fetch,
      storage: null,
      defaultRetries: 0,
      order: ['ollama', 'g4f', 'grexlabs'],
      enabled: { ollama: true },
      ollamaUrl: transport.ollamaUrl,
      models: { ollama: 'fixture' },
    }),
  }
})

function elements(node: ReactNode): ReactElement<{ children?: ReactNode; onClick?: () => Promise<void> }>[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!node || typeof node !== 'object' || !('props' in node)) return []
  const element = node as ReactElement<{ children?: ReactNode; onClick?: () => Promise<void> }>
  return [element, ...elements(element.props.children)]
}

async function explain(payload: string) {
  // Reload the module so each case creates a client with its own destination.
  const { default: AiExplain } = await import('../src/components/AiExplain')
  const button = elements(AiExplain({ kind: 'jwt', value: payload, label: 'explain payload with AI' }))
    .find((element) => element.type === 'Button')
  if (!button?.props.onClick) throw new Error('AI action missing')
  await button.props.onClick()
}

beforeEach(() => {
  vi.resetModules()
  transport.fetch.mockReset()
  transport.setters.length = 0
  transport.ollamaUrl = 'http://localhost:11434'
})

it('does not fall back to remote or logging providers after a permitted loopback fails', async () => {
  transport.fetch.mockRejectedValue(new Error('unavailable'))
  await explain('{"sub":"synthetic-claim"}')
  expect(transport.fetch).toHaveBeenCalledOnce()
  expect(transport.fetch.mock.calls[0][0]).toBe('http://localhost:11434/v1/chat/completions')
  expect(transport.fetch.mock.calls[0][1].redirect).toBe('error')
})

it('rejects a remote Ollama destination and does not send claims elsewhere', async () => {
  transport.ollamaUrl = 'https://example.invalid'
  await explain('{"sub":"synthetic-claim"}')
  expect(transport.fetch).not.toHaveBeenCalled()
})

it('sends only the decoded payload on an explicitly enabled loopback path', async () => {
  transport.fetch.mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: 'explanation' } }] }), {
    headers: { 'content-type': 'application/json' },
  }))
  const header = Buffer.from(JSON.stringify({ alg: 'none' })).toString('base64url')
  const claims = Buffer.from(JSON.stringify({ sub: 'synthetic-claim' })).toString('base64url')
  const token = `${header}.${claims}.synthetic-signature`
  const decoded = decodeJwt(token)
  expect(decoded.ok).toBe(true)
  await explain(decoded.payload)
  expect(transport.fetch).toHaveBeenCalledOnce()
  const [url, options] = transport.fetch.mock.calls[0]
  expect(url).toBe('http://localhost:11434/v1/chat/completions')
  expect(options.redirect).toBe('error')
  const request = JSON.parse(options.body)
  expect(request.messages.at(-1).content).toContain(decoded.payload)
  expect(JSON.stringify(request)).not.toContain(token)
  expect(JSON.stringify(request)).not.toContain('synthetic-signature')
  expect(transport.setters[0]).toHaveBeenCalledWith('explanation')
})
