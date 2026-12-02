import { Option, Schema } from 'effect'

const Envelope = Schema.Struct({
  version: Schema.Literal(1),
  family: Schema.String,
  config: Schema.Unknown,
})
const prefix = 'e1.'
const maximumLength = 16000
// Leave room for route, appearance query and HTTP request headers.
const maximumEncodedLength = 8000
const canonical = (_key: string, value: unknown): unknown =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(
        Object.entries(value).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)),
      )
    : value

const EnvelopeJson = Schema.fromJsonString(Envelope, { replacer: canonical })

/** Native codes are self-contained; React preset codes use a separate format. */
export function encodePlaygroundPreset(family: string, config: unknown): string | undefined {
  const bytes = new TextEncoder().encode(
    Schema.encodeSync(EnvelopeJson)({ version: 1, family, config }),
  )
  if (bytes.byteLength > (maximumEncodedLength - prefix.length) * 0.75) return undefined
  return (
    prefix +
    btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
  )
}

export function decodePlaygroundPreset<A>(
  code: string | null,
  family: string,
  schema: Schema.Codec<A, unknown>,
): A | undefined {
  if (!code?.startsWith(prefix) || code.length > maximumLength) return undefined
  try {
    const bytes = Uint8Array.from(
      atob(code.slice(prefix.length).replaceAll('-', '+').replaceAll('_', '/')),
      (character) => character.charCodeAt(0),
    )
    const decodedEnvelope = Schema.decodeUnknownOption(EnvelopeJson)(
      new TextDecoder('utf-8', { fatal: true }).decode(bytes),
    )
    if (Option.isNone(decodedEnvelope)) return undefined
    const parsed = decodedEnvelope.value
    if (parsed.family !== family || !Schema.is(schema)(parsed.config)) return undefined
    const decoded = Schema.decodeUnknownOption(schema)(parsed.config)
    return Option.isSome(decoded) ? decoded.value : undefined
  } catch {
    return undefined
  }
}
