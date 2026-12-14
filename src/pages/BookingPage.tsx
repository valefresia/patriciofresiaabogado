import { useEffect, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '../components/SectionHeading'
import { site } from '../config/site'
import { availability } from '../config/availability'
import { createBooking, formatBookingDate, getAvailableDates, getAvailableSlots } from '../services/bookingService'
import type { AvailableDate, AvailableSlot, BookingResult } from '../types/booking'

const bookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Ingresá tu nombre y apellido.').max(100, 'El nombre es demasiado extenso.'),
  email: z.string().trim().email('Ingresá un email válido.').max(254, 'El email es demasiado extenso.'),
  phone: z.string().trim().min(7, 'Ingresá un teléfono válido.').max(30, 'El teléfono es demasiado extenso.'),
  reason: z.string().trim().min(5, 'Contanos brevemente el motivo de la consulta.').max(400, 'Usá hasta 400 caracteres.'),
  privacyAccepted: z.boolean().refine((value) => value, 'Necesitamos tu aceptación para continuar.'),
})

type BookingFormValues = z.infer<typeof bookingSchema>

export function BookingPage() {
  const [dates, setDates] = useState<AvailableDate[]>([])
  const [slots, setSlots] = useState<AvailableSlot[]>([])
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null)
  const [loadingDates, setLoadingDates] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<BookingResult | null>(null)
  const slotRequestId = useRef(0)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({ resolver: zodResolver(bookingSchema), mode: 'onTouched' })

  useEffect(() => {
    let active = true
    getAvailableDates()
      .then((availableDates) => { if (active) setDates(availableDates) })
      .catch((dateError: unknown) => {
        if (active) setError(dateError instanceof Error ? dateError.message : 'No pudimos consultar los días disponibles. Intentá nuevamente más tarde.')
      })
      .finally(() => { if (active) setLoadingDates(false) })
    return () => { active = false }
  }, [])

  async function chooseDate(date: string) {
    const requestId = slotRequestId.current + 1
    slotRequestId.current = requestId
    setSelectedDate(date)
    setSelectedSlot(null)
    setSlots([])
    setError('')
    setLoadingSlots(true)
    try {
      const availableSlots = await getAvailableSlots(date)
      if (requestId === slotRequestId.current) setSlots(availableSlots)
    } catch (slotError) {
      if (requestId === slotRequestId.current) {
        setError(slotError instanceof Error ? slotError.message : 'No pudimos consultar los horarios de ese día. Intentá nuevamente.')
      }
    } finally {
      if (requestId === slotRequestId.current) setLoadingSlots(false)
    }
  }

  async function onSubmit(values: BookingFormValues) {
    if (!selectedSlot) {
      setError('Seleccioná un horario antes de continuar.')
      return
    }
    setError('')
    try {
      const booking = await createBooking({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        reason: values.reason,
        date: selectedDate,
        start: selectedSlot.start,
      })
      setResult(booking)
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : 'No se pudo completar la reserva.')
    }
  }

  return (
    <main className="booking-page section">
      <div className="container booking-container">
        <Link className="back-link" to="/"><ArrowLeft size={16} aria-hidden="true" /> Volver al inicio</Link>
        {result ? (
          <section className="booking-success" aria-live="polite">
            <span className="success-icon"><CheckCircle2 size={30} aria-hidden="true" /></span>
            <span className="eyebrow">Consulta inicial sin costo</span>
            <h1>{result.mock ? 'Reserva de prueba preparada' : 'Tu consulta fue agendada'}</h1>
            <p>{result.mock
              ? 'La reserva está en modo de demostración: no se envió una invitación ni un enlace de Google Meet. El calendario todavía no está conectado.'
              : 'Recibirás por email los detalles y el enlace para la videollamada.'}</p>
            <div className="success-summary">
              <strong>{formatBookingDate(selectedDate)}</strong>
              <span>{selectedSlot?.label} h · Videollamada por Google Meet</span>
              <span>Duración aproximada: 30 a 45 minutos</span>
            </div>
            {result.meetLink && <a className="button" href={result.meetLink} target="_blank" rel="noreferrer">Ingresar a Google Meet <Video size={16} /></a>}
            <Link className="text-link" to="/">Volver al inicio</Link>
          </section>
        ) : (
          <>
            <SectionHeading level="h1" eyebrow="Reserva online" title="Agendá tu consulta sin costo" description="Elegí un día y un horario. La consulta inicial es por videollamada." />
            <div className="booking-layout">
              <div className="booking-form-column">
                <section className="booking-step">
                  <div className="booking-step-heading"><span>1</span><div><h2>Elegí una fecha</h2><p>Horarios en la zona de Tucumán.</p></div></div>
                  {loadingDates ? <p className="form-status" role="status">Cargando disponibilidad...</p> : dates.length > 0 ? (
                    <div className="date-options" aria-label="Fechas disponibles">
                      {dates.map((date) => (
                        <button className={`date-option${selectedDate === date.date ? ' is-selected' : ''}`} key={date.date} type="button" onClick={() => void chooseDate(date.date)} aria-pressed={selectedDate === date.date}>
                          <span>{date.label.split(' ')[0]}</span><strong>{new Intl.DateTimeFormat('es-AR', { timeZone: site.timezone, day: '2-digit', month: 'short' }).format(new Date(`${date.date}T12:00:00-03:00`))}</strong>
                        </button>
                      ))}
                    </div>
                  ) : <p className="form-status">{error || 'No hay horarios disponibles en este momento.'}</p>}
                  {!loadingDates && dates.length > 0 && <p className="help-text">Los turnos se muestran hasta {availability.bookingHorizonWeeks} semanas. {error && <span role="alert">{error}</span>}</p>}
                </section>

                {selectedDate && (
                  <section className="booking-step">
                    <div className="booking-step-heading"><span>2</span><div><h2>Elegí un horario</h2><p>{formatBookingDate(selectedDate)}</p></div></div>
                    {loadingSlots ? <p className="form-status" role="status">Buscando horarios...</p> : slots.length > 0 ? (
                      <div className="time-options">
                        {slots.map((slot) => (
                          <button key={slot.start} type="button" className={`time-option${selectedSlot?.start === slot.start ? ' is-selected' : ''}`} onClick={() => setSelectedSlot(slot)} aria-pressed={selectedSlot?.start === slot.start}>
                            <Clock3 size={15} aria-hidden="true" /> {slot.label} h
                          </button>
                        ))}
                      </div>
                    ) : <p className="form-status">{error || 'No hay horarios disponibles para esta fecha.'}</p>}
                    <p className="help-text">Duración aproximada: 30 a 45 minutos. La duración no se elige al reservar.</p>
                  </section>
                )}

                {selectedSlot && (
                  <form className="booking-step booking-details-form" onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate>
                    <div className="booking-step-heading"><span>3</span><div><h2>Tus datos de contacto</h2><p>Usaremos estos datos para comunicarnos con vos.</p></div></div>
                    <label className="form-field">Nombre y apellido<input autoComplete="name" {...register('fullName')} aria-invalid={Boolean(errors.fullName)} />{errors.fullName && <span className="field-error">{errors.fullName.message}</span>}</label>
                    <div className="form-row">
                      <label className="form-field">Email<input type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} />{errors.email && <span className="field-error">{errors.email.message}</span>}</label>
                      <label className="form-field">Teléfono<input type="tel" autoComplete="tel" {...register('phone')} aria-invalid={Boolean(errors.phone)} />{errors.phone && <span className="field-error">{errors.phone.message}</span>}</label>
                    </div>
                    <label className="form-field">Motivo breve de consulta<textarea rows={3} maxLength={400} placeholder="Contanos en pocas palabras cómo podemos orientarte." {...register('reason')} aria-invalid={Boolean(errors.reason)} /></label>
                    <p className="sensitive-note">Por favor, no incluyas datos sensibles, nombres de terceros ni detalles confidenciales del caso en este formulario.</p>
                    {errors.reason && <span className="field-error">{errors.reason.message}</span>}
                    <label className="privacy-checkbox"><input type="checkbox" {...register('privacyAccepted')} /><span>Leí y acepto la <Link to="/privacidad" target="_blank">política de privacidad</Link>.</span></label>
                    {errors.privacyAccepted && <span className="field-error">{errors.privacyAccepted.message}</span>}
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button className="button submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Procesando...' : 'Confirmar consulta sin costo'} <ArrowRight size={17} aria-hidden="true" /></button>
                    <p className="form-mock-warning">Modo de demostración: la confirmación no enviará una invitación real.</p>
                  </form>
                )}
              </div>
              <aside className="booking-summary-card">
                <span className="eyebrow">Tu consulta</span>
                <h2>Una primera conversación, sin costo.</h2>
                <div className="summary-detail"><Video size={17} aria-hidden="true" /><span>Videollamada por Google Meet</span></div>
                <div className="summary-detail"><Clock3 size={17} aria-hidden="true" /><span>Duración aproximada: 30 a 45 minutos</span></div>
                <p>Una vez conectado el calendario, recibirás el enlace por correo electrónico.</p>
                <div className="summary-placeholder">Los días y horarios visibles son de demostración mientras se configura Google Calendar.</div>
              </aside>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
