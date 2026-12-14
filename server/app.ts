import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { addDays, format, getISODay, parseISO } from 'date-fns'
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import express, { type NextFunction, type Request, type Response } from 'express'
import { google, type calendar_v3 } from 'googleapis'
import { z } from 'zod'
import { availability, type AvailabilityWindow } from '../src/config/availability.ts'

const app = express()
const router = express.Router()
const timeZone = availability.timezone
const slotDurationMs = availability.slotDurationMinutes * 60_000
const bookingSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  reason: z.string().trim().min(5).max(400),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  start: z.string().datetime(),
})

type Slot = { start: string; label: string }
type ApiError = Error & { status: number; expose: true }
type ConfiguredSchedule = {
  afternoon: AvailabilityWindow
  mornings: AvailabilityWindow[]
  bufferMinutes: number
}

function apiError(message: string, status: number): ApiError {
  return Object.assign(new Error(message), { status, expose: true as const })
}

function calendarClient(): { client: calendar_v3.Calendar; calendarId: string } {
  const { GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_CALENDAR_ID } = process.env
  if (!GOOGLE_CLIENT_EMAIL || !GOOGLE_PRIVATE_KEY || !GOOGLE_CALENDAR_ID) {
    throw apiError('La integración con Google Calendar todavía no está configurada.', 503)
  }
  const auth = new google.auth.JWT({
    email: GOOGLE_CLIENT_EMAIL,
    key: GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/calendar'],
  })
  return {
    client: google.calendar({ version: 'v3', auth }),
    calendarId: GOOGLE_CALENDAR_ID,
  }
}

function getConfiguredSchedule(): ConfiguredSchedule {
  const { end } = availability.afternoon
  const { bufferMinutes } = availability
  if (!end || bufferMinutes === null) {
    throw apiError('La disponibilidad está incompleta. Confirmá cierre y buffer en src/config/availability.ts.', 503)
  }
  return {
    afternoon: { weekdays: availability.afternoon.weekdays, start: availability.afternoon.start, end },
    mornings: availability.mornings,
    bufferMinutes,
  }
}

function buildSlots(date: string): Slot[] {
  const schedule = getConfiguredSchedule()
  if (availability.blackoutDates.includes(date)) return []
  const parsedDate = parseISO(date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || format(parsedDate, 'yyyy-MM-dd') !== date) return []
  const day = getISODay(parsedDate)
  const windows = [schedule.afternoon, ...schedule.mornings]
  const slots: Slot[] = []

  for (const window of windows) {
    if (!window.weekdays.some((weekday) => weekday === day)) continue
    const [startHour, startMinute] = window.start.split(':').map(Number)
    const [endHour, endMinute] = window.end.split(':').map(Number)
    const windowStart = startHour * 60 + startMinute
    const windowEnd = endHour * 60 + endMinute
    const durationMinutes = availability.slotDurationMinutes
    const incrementMinutes = durationMinutes + schedule.bufferMinutes
    if (!Number.isFinite(windowStart) || !Number.isFinite(windowEnd) || windowEnd <= windowStart) continue
    for (let minute = windowStart; minute + durationMinutes <= windowEnd; minute += incrementMinutes) {
      const localTime = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`
      const start = fromZonedTime(`${date}T${localTime}:00`, timeZone)
      if (start.getTime() <= Date.now()) continue
      slots.push({
        start: start.toISOString(),
        label: formatInTimeZone(start, timeZone, 'HH:mm'),
      })
    }
  }
  return slots
}

function slotRange(slot: Slot): { start: Date; end: Date } {
  const start = new Date(slot.start)
  return { start, end: new Date(start.getTime() + slotDurationMs) }
}

async function getBusyTimes(
  slots: Slot[],
  client: calendar_v3.Calendar,
  calendarId: string,
): Promise<calendar_v3.Schema$TimePeriod[]> {
  if (slots.length === 0) return []
  const { bufferMinutes } = getConfiguredSchedule()
  const firstSlot = slotRange(slots[0])
  const lastSlot = slotRange(slots[slots.length - 1])
  const bufferMs = bufferMinutes * 60_000
  const response = await client.freebusy.query({
    requestBody: {
      timeMin: new Date(firstSlot.start.getTime() - bufferMs).toISOString(),
      timeMax: new Date(lastSlot.end.getTime() + bufferMs).toISOString(),
      timeZone,
      items: [{ id: calendarId }],
    },
  })
  return response.data.calendars?.[calendarId]?.busy ?? []
}

function isSlotFree(slot: Slot, busyTimes: calendar_v3.Schema$TimePeriod[]): boolean {
  const { bufferMinutes } = getConfiguredSchedule()
  const { start, end } = slotRange(slot)
  const bufferMs = bufferMinutes * 60_000
  const paddedStart = start.getTime() - bufferMs
  const paddedEnd = end.getTime() + bufferMs
  return !busyTimes.some((busy) => {
    if (!busy.start || !busy.end) return false
    return new Date(busy.start).getTime() < paddedEnd && new Date(busy.end).getTime() > paddedStart
  })
}

async function filterFreeSlots(slots: Slot[]): Promise<Slot[]> {
  if (slots.length === 0) return []
  const { client, calendarId } = calendarClient()
  const busyTimes = await getBusyTimes(slots, client, calendarId)
  return slots.filter((slot) => isSlotFree(slot, busyTimes))
}

function validDateInHorizon(date: string): boolean {
  const todayKey = formatInTimeZone(new Date(), timeZone, 'yyyy-MM-dd')
  const today = parseISO(todayKey)
  const lastDay = addDays(today, availability.bookingHorizonWeeks * 7)
  return date >= todayKey && date <= format(lastDay, 'yyyy-MM-dd')
}

router.get('/health', (_request, response) => {
  response.json({ status: 'ok' })
})

router.get(['/availability', '/api/availability'], async (request, response, next) => {
  try {
    getConfiguredSchedule()
    const requestedDate = typeof request.query.date === 'string' ? request.query.date : undefined
    if (requestedDate) {
      if (!validDateInHorizon(requestedDate)) throw apiError('La fecha está fuera del período de reserva.', 400)
      response.json(await filterFreeSlots(buildSlots(requestedDate)))
      return
    }

    const todayKey = formatInTimeZone(new Date(), timeZone, 'yyyy-MM-dd')
    const today = parseISO(todayKey)
    const allSlots = Array.from({ length: availability.bookingHorizonWeeks * 7 + 1 }, (_, index) =>
      buildSlots(format(addDays(today, index), 'yyyy-MM-dd')),
    ).flat()
    const freeSlots = await filterFreeSlots(allSlots)
    const uniqueDates = [...new Set(freeSlots.map((slot) => formatInTimeZone(new Date(slot.start), timeZone, 'yyyy-MM-dd')))]
    response.json(uniqueDates.map((date) => {
      const [year, month, day] = date.split('-').map(Number)
      const localDate = new Date(Date.UTC(year, month - 1, day, 12))
      return {
        date,
        label: new Intl.DateTimeFormat('es-AR', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(localDate),
      }
    }))
  } catch (error) {
    next(error)
  }
})

router.post(['/bookings', '/api/bookings'], async (request, response, next) => {
  try {
    const parsed = bookingSchema.safeParse(request.body)
    if (!parsed.success) throw apiError('Revisá los datos del formulario e intentá nuevamente.', 400)
    const details = parsed.data
    if (!validDateInHorizon(details.date)) throw apiError('La fecha está fuera del período de reserva.', 400)

    const slot = buildSlots(details.date).find((candidate) => candidate.start === details.start)
    if (!slot) throw apiError('Ese horario ya no está disponible. Elegí otro horario.', 409)
    const { client, calendarId } = calendarClient()
    const busyTimes = await getBusyTimes([slot], client, calendarId)
    if (!isSlotFree(slot, busyTimes)) throw apiError('Ese horario acaba de ocuparse. Elegí otro horario.', 409)

    const { start, end } = slotRange(slot)
    const event = await client.events.insert({
      calendarId,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
      requestBody: {
        summary: 'Consulta inicial — Patricio Fresia',
        description: 'Consulta inicial agendada a través del sitio web.',
        start: { dateTime: start.toISOString(), timeZone },
        end: { dateTime: end.toISOString(), timeZone },
        attendees: [{ email: details.email, displayName: details.fullName }],
        conferenceData: {
          createRequest: {
            requestId: randomUUID(),
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
      },
    })
    const meetLink = event.data.hangoutLink
      ?? event.data.conferenceData?.entryPoints?.find((entry) => entry.entryPointType === 'video')?.uri
    if (!event.data.id || !meetLink) {
      if (event.data.id) await client.events.delete({ calendarId, eventId: event.data.id, sendUpdates: 'all' })
      throw apiError('Google Calendar no devolvió un enlace de Meet. No se confirmó la reserva.', 502)
    }

    response.status(201).json({ bookingId: event.data.id, meetLink, mock: false })
  } catch (error) {
    next(error)
  }
})

app.use(express.json({ limit: '15kb' }))
app.use('/api', router)
app.use(router)
app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
  const status = typeof error === 'object' && error !== null && 'status' in error
    ? Number(error.status)
    : 500
  const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
  const isPublicError = typeof error === 'object' && error !== null && 'expose' in error && error.expose === true
  if (status >= 500) console.error(`Booking API error: ${message}`)
  response.status(status).json({ error: isPublicError ? message : 'No se pudo completar la operación. Intentá nuevamente.' })
})

export default app
