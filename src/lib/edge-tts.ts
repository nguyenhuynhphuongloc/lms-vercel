import crypto from 'node:crypto'
import tls from 'node:tls'

const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4'
const CHROMIUM_MAJOR_VERSION = '143'
const CHROMIUM_FULL_VERSION = '143.0.3650.75'
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`
const WIN_EPOCH_SECONDS = 11644473600

export const DEFAULT_EDGE_VOICE = 'en-US-AndrewNeural'

// Sec-MS-GEC v2 constants (matching rany2/edge-tts >= 7.3.0)
const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]
const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a, 0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
]
const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0, 0xf9e70ab6,
  0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564,
]
const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]
const SHA256_ADJUSTMENT = 0xc9dc06a7
const SHA256_BLOCK_CONSTANTS = [
  ...SHA256_ROUND_CONSTANTS.slice(0, 14),
  SHA256_ADJUSTMENT,
  ...SHA256_ROUND_CONSTANTS.slice(15),
]
const SHA256_SIGMA0_ADJUSTMENT = 0x059c0b80
const SHA256_SIGMA1_ADJUSTMENT = 0x000b92c0

const CS64_COEFFICIENTS: ReadonlyArray<[number, number]> = [
  [0xe82e91b1, 0xb32700d0],
  [0x44de24c6, 0x88dff51d],
  [0x3beb65bc, 0x29514038],
  [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5],
  [0x314ef5d5, 0x26e55f3c],
  [0xe92491b1, 0x607801c6],
  [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da],
  [0xda79fa60, 0x207cc464],
  [0xbed20560, 0x3c3c74f3],
  [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1],
  [0xcb49e3c6, 0xc5626167],
]
const CS64_FACTOR = 0x82893933
const CS64_ADJUSTMENT0 = 0xf2f90b1a
const CS64_ADJUSTMENT1 = 0x0b1a0000

let clockSkewSeconds = 0

function mul32(a: number, b: number): number {
  return Math.imul(a, b) >>> 0
}

function rotr32(v: number, n: number): number {
  return ((v >>> n) | (v << (32 - n))) >>> 0
}

function rol16(v: number): number {
  return ((v << 16) | (v >>> 16)) >>> 0
}

function sigma0(v: number): number {
  return (rotr32(v, 7) ^ rotr32(v, 18) ^ (v >>> 3)) >>> 0
}

function sigma1(v: number): number {
  return (rotr32(v, 17) ^ rotr32(v, 19) ^ (v >>> 10)) >>> 0
}

function wordsLe4Even(data: Buffer): number[] {
  const padLen = (4 - (data.length % 4)) % 4
  const padded = padLen > 0 ? Buffer.concat([data, Buffer.alloc(padLen)]) : data
  if (padded.length === 0) return []
  const count = padded.length / 4
  const words: number[] = []
  for (let i = 0; i < count; i++) {
    words.push(padded.readUInt32LE(i * 4))
  }
  if (words.length % 2 !== 0) {
    words.push(0)
  }
  return words
}

function expandSha256Schedule(words: number[], firstWord = 16): void {
  for (let i = firstWord; i < 64; i++) {
    const s1 = sigma1(words[i - 2])
    const s0 = sigma0(words[i - 15])
    words.push((s1 + words[i - 7] + s0 + words[i - 16]) >>> 0)
  }
}

function sha256Rounds(state: number[], words: number[], firstRound = 0): number[] {
  let [a, b, c, d, e, f, g, h] = state
  const constants = firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS

  for (let i = firstRound; i < 64; i++) {
    const S1 = (rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)) >>> 0
    const ch = (g ^ (e & (f ^ g))) >>> 0
    const t1 = (h + S1 + ch + constants[i] + words[i]) >>> 0
    const S0 = (rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)) >>> 0
    const maj = ((a & b) | (c & (a | b))) >>> 0
    const t2 = (S0 + maj) >>> 0

    h = g
    g = f
    f = e
    e = (d + t1) >>> 0
    d = c
    c = b
    b = a
    a = (t1 + t2) >>> 0
  }

  return [a, b, c, d, e, f, g, h]
}

function sha256Init(dataPrefix: Buffer): number[] {
  const words = new Array<number>(14).fill(0)
  words.push(((dataPrefix[0] << 16) | (dataPrefix[1] << 8) | dataPrefix[2]) >>> 0)
  words.push(dataPrefix.readUInt32BE(3))

  for (let i = 16; i < 30; i++) {
    let value = SHA256_SCHEDULE[i - 16]
    if (i - 2 >= 14) {
      const s1 =
        i === 16
          ? (sigma1(words[i - 2]) ^ SHA256_SIGMA1_ADJUSTMENT) >>> 0
          : sigma1(words[i - 2])
      value = (value + s1) >>> 0
    }
    if (i - 7 >= 14) {
      value = (value + words[i - 7]) >>> 0
    }
    if (i - 15 >= 14) {
      const s0 =
        i === 29
          ? (sigma0(words[i - 15]) ^ SHA256_SIGMA0_ADJUSTMENT) >>> 0
          : sigma0(words[i - 15])
      value = (value + s0) >>> 0
    }
    words.push(value >>> 0)
  }

  words.push(
    (sigma1(words[28]) +
      words[23] +
      sigma0(words[15]) +
      words[14] +
      SHA256_ADJUSTMENT -
      SHA256_ROUND_CONSTANTS[14]) >>>
      0,
  )

  expandSha256Schedule(words, 31)
  const working = sha256Rounds(SHA256_STATE, words, 14)
  return SHA256_INITIAL.map((x, idx) => (x + working[idx]) >>> 0)
}

function sha256DigestV2(data: Buffer): Buffer {
  const length = 57 + data.length
  const padZeroCount = (((55 - length) % 64) + 64) % 64
  const lenBuf = Buffer.alloc(8)
  lenBuf.writeBigUInt64BE(BigInt(length) * 8n, 0)

  const padded = Buffer.concat([data.subarray(7), Buffer.from([0x80]), Buffer.alloc(padZeroCount), lenBuf])
  let state = sha256Init(data.subarray(0, 7))

  for (let offset = 0; offset < padded.length; offset += 64) {
    const words: number[] = []
    for (let j = 0; j < 16; j++) {
      words.push(padded.readUInt32BE(offset + j * 4))
    }
    expandSha256Schedule(words)
    const working = sha256Rounds(state, words)
    state = state.map((x, idx) => (x + working[idx]) >>> 0)
  }

  const out = Buffer.alloc(32)
  for (let i = 0; i < 8; i++) {
    out.writeUInt32BE(state[i], i * 4)
  }
  return out
}

function cs64Digest(data: Buffer, digest: Buffer): [number, number] {
  const keyA = (digest.readUInt32LE(0) | 1) >>> 0
  const keyB = (digest.readUInt32LE(4) | 1) >>> 0
  const factors = [mul32(keyA, CS64_FACTOR), mul32(keyB, CS64_FACTOR)]

  const terms: number[] = CS64_COEFFICIENTS.map(([coeff], idx) => mul32(coeff, factors[idx % 2]))
  const offsets: number[] = CS64_COEFFICIENTS.map(([, offset]) => offset)

  const words = wordsLe4Even(Buffer.concat([Buffer.from([0x00]), data]))
  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    let term = mul32(word, i % 2 === 0 ? keyA : keyB)
    let offset = mul32(rol16(word), i % 2 === 0 ? 0xef0569fb : 0xc31713db)
    if (i === 0) {
      term = (term + mul32(CS64_ADJUSTMENT0, factors[0])) >>> 0
      offset = (offset + CS64_ADJUSTMENT1) >>> 0
    }
    terms.push(term)
    offsets.push(offset)
  }

  let swapAcc = 0
  let swapLast = 0
  let state = 0
  let acc = 0

  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i]
    const y = terms[i + 1]

    let t = rol16((offsets[i] + x) >>> 0)
    let q = mul32(t, 0x76f50f34)
    swapAcc = (swapAcc + ((mul32(rol16(q), 0xc3efea97) + q) >>> 0)) >>> 0

    t = rol16((offsets[i + 1] + y) >>> 0)
    q = mul32(t, 0x1881ce3c)
    swapLast = (mul32(rol16(q), 0x35bd1ec9) + q) >>> 0
    swapAcc = (swapAcc + swapLast) >>> 0

    state = (mul32(state, keyA) + x) >>> 0
    state = mul32(rol16(state), 0xcf98b111)
    state = mul32(rol16(state), 0x87085b9f)
    state = mul32(rol16(state), 0x12ceb96d)
    state = mul32(rol16(state), 0x257e1d83)
    acc = (acc + state) >>> 0

    t = (mul32(state, keyB) + y) >>> 0
    t = mul32(rol16(t), 0xa27416f5)
    t = mul32(rol16(t), 0xd38396ff)
    state = mul32(rol16(mul32(rol16(t), 0x7c932b89)), 0xbfa49f69)
    acc = (acc + state) >>> 0
  }

  return [(swapLast ^ state) >>> 0, (swapAcc ^ acc) >>> 0]
}

function generateSecMsGecV2(skewSeconds: number): string {
  const unixSeconds = Math.floor(Date.now() / 1000) + skewSeconds
  const winSeconds = unixSeconds + WIN_EPOCH_SECONDS
  const roundedWinSeconds = winSeconds - (winSeconds % 300)
  const ticks = BigInt(roundedWinSeconds) * 10000000n
  const data = Buffer.from(`${ticks.toString()}${TRUSTED_CLIENT_TOKEN}`, 'ascii')

  const digest = sha256DigestV2(data)
  const [cs0, cs1] = cs64Digest(data, digest)
  const csBuf = Buffer.alloc(8)
  csBuf.writeUInt32LE(cs0, 0)
  csBuf.writeUInt32LE(cs1, 4)

  return `${csBuf.toString('hex').toUpperCase()}-${digest.toString('hex').toUpperCase()}`
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function sanitizeText(text: string): string {
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ').trim()
}

function encodeWsFrame(opcode: number, payload: Buffer): Buffer {
  const maskKey = crypto.randomBytes(4)
  const len = payload.length
  let header: Buffer

  if (len < 126) {
    header = Buffer.alloc(6)
    header[0] = 0x80 | (opcode & 0x0f)
    header[1] = 0x80 | len
    maskKey.copy(header, 2)
  } else if (len < 65536) {
    header = Buffer.alloc(8)
    header[0] = 0x80 | (opcode & 0x0f)
    header[1] = 0x80 | 126
    header.writeUInt16BE(len, 2)
    maskKey.copy(header, 4)
  } else {
    header = Buffer.alloc(14)
    header[0] = 0x80 | (opcode & 0x0f)
    header[1] = 0x80 | 127
    header.writeBigUInt64BE(BigInt(len), 2)
    maskKey.copy(header, 10)
  }

  const masked = Buffer.allocUnsafe(len)
  for (let i = 0; i < len; i++) {
    masked[i] = payload[i] ^ maskKey[i & 3]
  }
  return Buffer.concat([header, masked])
}

type SynthesizeAttemptResult =
  | { ok: true; buffer: Buffer }
  | { ok: false; statusCode?: number; serverDate?: string; reason: string }

function runEdgeTtsAttempt(
  text: string,
  options: {
    voice: string
    rate: string
    pitch: string
    volume: string
    timeoutMs: number
  },
): Promise<SynthesizeAttemptResult> {
  return new Promise((resolve) => {
    const connectionId = crypto.randomBytes(16).toString('hex')
    const requestId = crypto.randomBytes(16).toString('hex')
    const muid = crypto.randomBytes(16).toString('hex').toUpperCase()
    const secMsGec = generateSecMsGecV2(clockSkewSeconds)
    const wsKey = crypto.randomBytes(16).toString('base64')

    const path =
      `/consumer/speech/synthesize/readaloud/edge/v1` +
      `?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}` +
      `&ConnectionId=${connectionId}` +
      `&Sec-MS-GEC=${secMsGec}` +
      `&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`

    const socket = tls.connect({
      host: 'speech.platform.bing.com',
      port: 443,
      servername: 'speech.platform.bing.com',
    })

    let settled = false
    let handshakeDone = false
    let recvBuf = Buffer.alloc(0)
    const audioChunks: Buffer[] = []
    let fragmentedOpcode = 0
    let fragmentedParts: Buffer[] = []

    const finish = (result: SynthesizeAttemptResult) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      try {
        socket.destroy()
      } catch {
        // ignore close errors
      }
      resolve(result)
    }

    const timer = setTimeout(() => {
      finish({ ok: false, reason: 'Edge TTS timeout' })
    }, options.timeoutMs)

    const sendMessages = () => {
      const timestamp = new Date()
        .toUTCString()
        .replace('GMT', 'GMT+0000 (Coordinated Universal Time)')

      const configMsg =
        `X-Timestamp:${timestamp}\r\n` +
        `Content-Type:application/json; charset=utf-8\r\n` +
        `Path:speech.config\r\n\r\n` +
        `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`

      const langMatch = options.voice.match(/^([a-z]{2}-[A-Z]{2})/)
      const xmlLang = langMatch ? langMatch[1] : 'en-US'
      const ssmlBody =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'>` +
        `<voice name='${options.voice}'>` +
        `<prosody pitch='${options.pitch}' rate='${options.rate}' volume='${options.volume}'>` +
        `${escapeXml(text)}` +
        `</prosody></voice></speak>`

      const ssmlMsg =
        `X-RequestId:${requestId}\r\n` +
        `Content-Type:application/ssml+xml\r\n` +
        `X-Timestamp:${timestamp}\r\n` +
        `Path:ssml\r\n\r\n` +
        ssmlBody

      socket.write(encodeWsFrame(0x1, Buffer.from(configMsg, 'utf8')))
      socket.write(encodeWsFrame(0x1, Buffer.from(ssmlMsg, 'utf8')))
    }

    const handleFrameMessage = (opcode: number, payload: Buffer) => {
      if (opcode === 0x1) {
        const msg = payload.toString('utf8')
        if (msg.includes('Path:turn.end')) {
          if (audioChunks.length > 0) {
            finish({ ok: true, buffer: Buffer.concat(audioChunks) })
          } else {
            finish({ ok: false, reason: 'No audio chunks received' })
          }
        }
      } else if (opcode === 0x2) {
        if (payload.length < 2) return
        const headerLen = payload.readUInt16BE(0)
        if (payload.length < 2 + headerLen) return
        const headerText = payload.subarray(2, 2 + headerLen).toString('utf8')
        if (headerText.includes('Path:audio')) {
          const audioData = payload.subarray(2 + headerLen)
          if (audioData.length > 0) {
            audioChunks.push(Buffer.from(audioData))
          }
        }
      } else if (opcode === 0x8) {
        if (audioChunks.length > 0) {
          finish({ ok: true, buffer: Buffer.concat(audioChunks) })
        } else {
          finish({ ok: false, reason: 'WebSocket closed before audio finished' })
        }
      } else if (opcode === 0x9) {
        socket.write(encodeWsFrame(0xa, payload))
      }
    }

    const parseWsFrames = () => {
      while (recvBuf.length >= 2) {
        const b0 = recvBuf[0]
        const b1 = recvBuf[1]
        const fin = (b0 & 0x80) !== 0
        const opcode = b0 & 0x0f
        const masked = (b1 & 0x80) !== 0
        let payloadLen = b1 & 0x7f
        let offset = 2

        if (payloadLen === 126) {
          if (recvBuf.length < 4) return
          payloadLen = recvBuf.readUInt16BE(2)
          offset = 4
        } else if (payloadLen === 127) {
          if (recvBuf.length < 10) return
          payloadLen = Number(recvBuf.readBigUInt64BE(2))
          offset = 10
        }

        const maskLen = masked ? 4 : 0
        if (recvBuf.length < offset + maskLen + payloadLen) return

        let payload = recvBuf.subarray(offset + maskLen, offset + maskLen + payloadLen)
        if (masked) {
          const mask = recvBuf.subarray(offset, offset + 4)
          const unmasked = Buffer.allocUnsafe(payloadLen)
          for (let i = 0; i < payloadLen; i++) {
            unmasked[i] = payload[i] ^ mask[i & 3]
          }
          payload = unmasked
        }

        recvBuf = recvBuf.subarray(offset + maskLen + payloadLen)

        if (opcode >= 0x8) {
          handleFrameMessage(opcode, payload)
          if (settled) return
          continue
        }

        if (opcode !== 0) {
          if (fin) {
            handleFrameMessage(opcode, payload)
          } else {
            fragmentedOpcode = opcode
            fragmentedParts = [Buffer.from(payload)]
          }
        } else {
          fragmentedParts.push(Buffer.from(payload))
          if (fin && fragmentedOpcode) {
            const combined = Buffer.concat(fragmentedParts)
            const op = fragmentedOpcode
            fragmentedOpcode = 0
            fragmentedParts = []
            handleFrameMessage(op, combined)
          }
        }

        if (settled) return
      }
    }

    socket.on('secureConnect', () => {
      const req =
        `GET ${path} HTTP/1.1\r\n` +
        `Host: speech.platform.bing.com\r\n` +
        `Upgrade: websocket\r\n` +
        `Connection: Upgrade\r\n` +
        `Sec-WebSocket-Key: ${wsKey}\r\n` +
        `Sec-WebSocket-Version: 13\r\n` +
        `Pragma: no-cache\r\n` +
        `Cache-Control: no-cache\r\n` +
        `Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold\r\n` +
        `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0\r\n` +
        `Accept-Encoding: gzip, deflate, br, zstd\r\n` +
        `Accept-Language: en-US,en;q=0.9\r\n` +
        `Cookie: muid=${muid};\r\n\r\n`

      socket.write(req)
    })

    socket.on('data', (chunk: Buffer) => {
      recvBuf = Buffer.concat([recvBuf, chunk])

      if (!handshakeDone) {
        const headerEnd = recvBuf.indexOf('\r\n\r\n')
        if (headerEnd === -1) return

        const rawHeaders = recvBuf.subarray(0, headerEnd).toString('utf8')
        recvBuf = recvBuf.subarray(headerEnd + 4)

        const statusMatch = rawHeaders.match(/^HTTP\/\d\.\d\s+(\d+)/)
        const statusCode = statusMatch ? Number(statusMatch[1]) : 0
        if (statusCode !== 101) {
          const dateMatch = rawHeaders.match(/^Date:\s*(.+)$/im)
          finish({
            ok: false,
            statusCode,
            serverDate: dateMatch?.[1]?.trim(),
            reason: `Edge TTS handshake failed with HTTP ${statusCode}`,
          })
          return
        }

        handshakeDone = true
        sendMessages()
      }

      if (handshakeDone && recvBuf.length > 0) {
        parseWsFrames()
      }
    })

    socket.on('error', (err) => {
      finish({ ok: false, reason: `Edge TTS socket error: ${err.message}` })
    })

    socket.on('close', () => {
      if (!settled) {
        if (audioChunks.length > 0) {
          finish({ ok: true, buffer: Buffer.concat(audioChunks) })
        } else {
          finish({ ok: false, reason: 'Edge TTS socket closed unexpectedly' })
        }
      }
    })
  })
}

export async function synthesizeEdgeTTS(
  rawText: string,
  options?: {
    voice?: string
    rate?: string
    pitch?: string
    volume?: string
    timeoutMs?: number
  },
): Promise<{ audio?: string; mimeType?: string; error?: string }> {
  const text = sanitizeText(rawText)
  if (!text) return { error: 'Empty text' }

  const opts = {
    voice: options?.voice || process.env.EDGE_TTS_VOICE?.trim() || DEFAULT_EDGE_VOICE,
    rate: options?.rate || '+0%',
    pitch: options?.pitch || '+0Hz',
    volume: options?.volume || '+0%',
    timeoutMs: options?.timeoutMs ?? 12000,
  }

  let res = await runEdgeTtsAttempt(text, opts)

  // Handle clock skew 403 by adjusting to Microsoft server Date header and retrying once
  if (!res.ok && res.statusCode === 403 && res.serverDate) {
    const serverMs = Date.parse(res.serverDate)
    if (!Number.isNaN(serverMs)) {
      clockSkewSeconds = Math.round((serverMs - Date.now()) / 1000)
      res = await runEdgeTtsAttempt(text, opts)
    }
  }

  if (!res.ok) {
    return { error: res.reason }
  }

  return {
    audio: res.buffer.toString('base64'),
    mimeType: 'audio/mpeg',
  }
}
