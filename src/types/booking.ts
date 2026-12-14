export type AvailableDate = {
  date: string
  label: string
}

export type AvailableSlot = {
  start: string
  label: string
}

export type BookingDetails = {
  fullName: string
  email: string
  phone: string
  reason: string
  date: string
  start: string
}

export type BookingResult = {
  bookingId: string
  meetLink?: string
  mock: boolean
}
