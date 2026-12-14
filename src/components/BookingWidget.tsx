import { useEffect, useState } from 'react'
import { ArrowUpRight, CalendarDays, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getAvailableDates, getAvailableSlots } from '../services/bookingService'

type UpcomingSlot = {
  date: string
  dateLabel: string
  start: string
  timeLabel: string
}

export function BookingWidget() {
  const [slots, setSlots] = useState<UpcomingSlot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    async function loadUpcoming() {
      try {
        const dates = await getAvailableDates()
        const slotLists = await Promise.all(dates.slice(0, 3).map(async (date) => {
          const dateSlots = await getAvailableSlots(date.date)
          return dateSlots.map((slot) => ({
            date: date.date,
            dateLabel: date.label,
            start: slot.start,
            timeLabel: slot.label,
          }))
        }))
        if (active) setSlots(slotLists.flat().slice(0, 3))
      } catch {
        if (active) setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    void loadUpcoming()
    return () => { active = false }
  }, [])

  return (
    <section id="agenda" className="availability-section" aria-labelledby="available-slots-title">
      <div className="container">
        <div className="availability-section-header">
          <div>
            <span className="eyebrow">Agenda abierta</span>
            <h2 id="available-slots-title">Próximos turnos disponibles</h2>
            <p className="availability-description">Consultas iniciales sin costo, por videollamada.</p>
          </div>
          <CalendarDays size={21} aria-hidden="true" />
          <Link to="/reservar" className="button button-outline">
            Ver todos los turnos <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {loading ? (
          <p className="availability-message" role="status">Consultando disponibilidad...</p>
        ) : error ? (
          <p className="availability-message" role="alert">No pudimos cargar los horarios. Probá de nuevo o escribinos por WhatsApp.</p>
        ) : slots.length > 0 ? (
          <ul className="slot-list">
            {slots.map((slot) => (
              <li key={`${slot.date}-${slot.start}`}>
                <span>{slot.dateLabel}</span>
                <span className="slot-time"><Clock3 size={14} aria-hidden="true" /> {slot.timeLabel} h</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="availability-message">No hay horarios disponibles por el momento.</p>
        )}
        <p className="mock-notice">Disponibilidad de demostración hasta conectar el calendario.</p>
      </div>
    </section>
  )
}
