import { addDays, format, isBefore, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'
import { availability } from '../config/availability'
import { site } from '../config/site'
import type { AvailableDate, AvailableSlot, BookingDetails, BookingResult } from '../types/booking'

const isMockMode = import.meta.env.VITE_BOOKING_MODE !== 'api'

async function getResponseError(response: Response, fallback: string): Promise<Error> {
  const payload: unknown = await response.json().catch(() => null)
  if (typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string') {
    return new Error(payload.error)
  }
  return new Error(fallback)
}

function localDateKey(date: Date): string {
  return formatInTimeZone(date, site.timezone, 'yyyy-MM-dd')
}

function getMockTimes(date: string): AvailableSlot[] {
  const start = fromZonedTime(`${date}T${availability.afternoon.start}:00`, site.timezone)
  return [{
    start: start.toISOString(),
    label: formatInTimeZone(start, site.timezone, 'HH:mm'),
  }]
}

export async function getAvailableDates(): Promise<AvailableDate[]> {
  if (!isMockMode) {
    const response = await fetch('/api/availability')
    if (!response.ok) throw await getResponseError(response, 'No se pudo consultar la disponibilidad.')
    return response.json() as Promise<AvailableDate[]>
  }

  await new Promise((resolve) => window.setTimeout(resolve, 350))
  const now = new Date()
  const todayKey = localDateKey(now)
  const today = parseISO(todayKey)
  const daysToCheck = availability.bookingHorizonWeeks * 7
  const dates: AvailableDate[] = []

  for (let offset = 0; offset <= daysToCheck; offset += 1) {
    const candidate = addDays(today, offset)
    const dateKey = format(candidate, 'yyyy-MM-dd')
    const weekday = Number(format(candidate, 'i'))
    if (!availability.afternoon.weekdays.some((day) => day === weekday) || availability.blackoutDates.includes(dateKey)) continue
    const [hour, minute] = availability.afternoon.start.split(':').map(Number)
    const slotStart = fromZonedTime(`${dateKey}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`, site.timezone)
    if (isBefore(slotStart, now)) continue
    dates.push({
      date: dateKey,
      label: formatInTimeZone(slotStart, site.timezone, 'EEEE d MMMM', { locale: es }),
    })
  }
  return dates
}

export async function getAvailableSlots(date: string): Promise<AvailableSlot[]> {
  if (!isMockMode) {
    const response = await fetch(`/api/availability?date=${encodeURIComponent(date)}`)
    if (!response.ok) throw await getResponseError(response, 'No se pudieron consultar los horarios.')
    return response.json() as Promise<AvailableSlot[]>
  }

  await new Promise((resolve) => window.setTimeout(resolve, 250))
  if (availability.blackoutDates.includes(date)) return []
  const selectedDate = parseISO(date)
  const weekday = Number(format(selectedDate, 'i'))
  if (!availability.afternoon.weekdays.some((day) => day === weekday)) return []
  return getMockTimes(date)
}

export async function createBooking(details: BookingDetails): Promise<BookingResult> {
  if (!isMockMode) {
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(details),
    })
    if (!response.ok) throw await getResponseError(response, 'No se pudo registrar la consulta. Intentá nuevamente.')
    return response.json() as Promise<BookingResult>
  }

  await new Promise((resolve) => window.setTimeout(resolve, 500))
  return {
    bookingId: `mock-${Date.now()}`,
    mock: true,
  }
}

export function formatBookingDate(date: string): string {
  return formatInTimeZone(fromZonedTime(`${date}T12:00:00`, site.timezone), site.timezone, 'EEEE d MMMM yyyy', { locale: es })
}
