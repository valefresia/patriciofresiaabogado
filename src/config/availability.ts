export type AvailabilityWindow = {
  weekdays: readonly number[]
  start: string
  end: string
}

export const availability = {
  timezone: 'America/Argentina/Tucuman',
  afternoon: {
    weekdays: [1, 3, 5],
    start: '14:30',
    end: null as string | null, // TODO: confirmar la hora de cierre con el abogado.
  },
  mornings: [] as AvailabilityWindow[], // TODO: confirmar días y franja horaria de mañana.
  slotDurationMinutes: 45,
  bufferMinutes: null as number | null, // TODO: confirmar si el buffer será de 30 o 45 minutos.
  bookingHorizonWeeks: 4, // TODO: confirmar este horizonte con el abogado.
  blackoutDates: [] as string[], // Fechas locales YYYY-MM-DD (feriados, viajes, etc.).
} as const
