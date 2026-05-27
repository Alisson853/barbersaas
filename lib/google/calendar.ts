// Google Calendar OAuth2 + API
// Cada barbearia usa suas próprias credenciais (ou fallback global)

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_CAL_BASE  = 'https://www.googleapis.com/calendar/v3'
const GOOGLE_AUTH_URL  = 'https://accounts.google.com/o/oauth2/v2/auth'

export interface GoogleCredentials {
  clientId: string
  clientSecret: string
  redirectUri: string
}

function getCredentials(tenantCreds?: Partial<GoogleCredentials>): GoogleCredentials {
  return {
    clientId:     tenantCreds?.clientId     || process.env.GOOGLE_CLIENT_ID     || '',
    clientSecret: tenantCreds?.clientSecret || process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri:  tenantCreds?.redirectUri  || process.env.GOOGLE_REDIRECT_URI  || '',
  }
}

// ── OAuth URL ──────────────────────────────────────────────────
export function buildAuthUrl(state: string, tenantCreds?: Partial<GoogleCredentials>): string {
  const { clientId, redirectUri } = getCredentials(tenantCreds)
  const params = new URLSearchParams({
    client_id:     clientId,
    redirect_uri:  redirectUri,
    response_type: 'code',
    scope:         'https://www.googleapis.com/auth/calendar.events',
    access_type:   'offline',
    prompt:        'consent',
    state,
  })
  return `${GOOGLE_AUTH_URL}?${params}`
}

// ── Exchange code → tokens ─────────────────────────────────────
export interface TokenResponse {
  access_token: string
  refresh_token?: string
  expires_in: number
  token_type: string
}

export async function exchangeCode(
  code: string,
  tenantCreds?: Partial<GoogleCredentials>
): Promise<TokenResponse> {
  const { clientId, clientSecret, redirectUri } = getCredentials(tenantCreds)

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id:     clientId,
      client_secret: clientSecret,
      redirect_uri:  redirectUri,
      grant_type:    'authorization_code',
    }),
    cache: 'no-store',
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error(data.error_description || data.error || 'Falha ao trocar código OAuth')
  }
  return data
}

// ── Refresh access token ───────────────────────────────────────
export async function refreshAccessToken(
  refreshToken: string,
  tenantCreds?: Partial<GoogleCredentials>
): Promise<string> {
  const { clientId, clientSecret } = getCredentials(tenantCreds)

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id:     clientId,
      client_secret: clientSecret,
      grant_type:    'refresh_token',
    }),
    cache: 'no-store',
  })

  const data = await res.json()
  if (!res.ok) {
    throw new Error('Falha ao renovar access_token do Google Calendar')
  }
  return data.access_token
}

// ── Criar evento ───────────────────────────────────────────────
export interface CalendarEvent {
  summary: string
  description?: string
  date: string
  startTime: string
  durationMinutes?: number
  timeZone?: string
}

export async function createCalendarEvent(
  event: CalendarEvent,
  refreshToken: string,
  calendarId: string = 'primary',
  tenantCreds?: Partial<GoogleCredentials>
): Promise<string | null> {
  try {
    const accessToken = await refreshAccessToken(refreshToken, tenantCreds)
    const endTime = addMinutes(event.startTime, event.durationMinutes || 60)
    const tz = event.timeZone || 'America/Sao_Paulo'

    const res = await fetch(
      `${GOOGLE_CAL_BASE}/calendars/${encodeURIComponent(calendarId)}/events`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: event.summary,
          description: event.description,
          start: { dateTime: `${event.date}T${event.startTime}:00`, timeZone: tz },
          end:   { dateTime: `${event.date}T${endTime}:00`,         timeZone: tz },
          reminders: {
            useDefault: false,
            overrides: [{ method: 'popup', minutes: 60 }],
          },
        }),
        cache: 'no-store',
      }
    )

    const data = await res.json()
    return data.id || null
  } catch (err) {
    console.warn('[GCal] Erro ao criar evento:', err)
    return null
  }
}

// ── Deletar evento ─────────────────────────────────────────────
export async function deleteCalendarEvent(
  eventId: string,
  refreshToken: string,
  calendarId: string = 'primary',
  tenantCreds?: Partial<GoogleCredentials>
): Promise<void> {
  try {
    const accessToken = await refreshAccessToken(refreshToken, tenantCreds)
    await fetch(
      `${GOOGLE_CAL_BASE}/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
      {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` },
        cache: 'no-store',
      }
    )
  } catch (err) {
    console.warn('[GCal] Erro ao deletar evento:', err)
  }
}

// ── Google Calendar link público ───────────────────────────────
export function buildGCalLink(params: {
  title: string
  date: string
  time: string
  details?: string
  durationMinutes?: number
}): string {
  const dt    = params.date.replace(/-/g, '') + 'T' + params.time.replace(':', '') + '00'
  const end   = addMinutes(params.time, params.durationMinutes || 60)
  const dtEnd = params.date.replace(/-/g, '') + 'T' + end.replace(':', '') + '00'

  return (
    'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    `&text=${encodeURIComponent(params.title)}` +
    `&dates=${dt}/${dtEnd}` +
    (params.details ? `&details=${encodeURIComponent(params.details)}` : '')
  )
}

// ── Helpers ────────────────────────────────────────────────────
function addMinutes(time: string, mins: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + mins
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
