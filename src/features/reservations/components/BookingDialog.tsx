import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, Clock, Loader2, Users } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { paths } from '@/config/routes'
import { getErrorMessage } from '@/lib/api-error'
import { cn } from '@/lib/cn'
import { formatDuration, formatPrice, formatRelativeSlot, formatTime } from '@/lib/format'
import { toast } from '@/lib/toast-store'
import type { User } from '@/types/account'
import type { Service, ServiceSlot } from '@/types/marketplace'
import { Button } from '@/components/ui/Button'
import { inputClassName } from '@/components/ui/input-styles'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/TextField'
import { useRequestReservation } from '../hooks/useReservations'
import { bookingSchema, type BookingValues } from '../lib/booking-schema'

interface BookingDialogProps {
  service: Service
  slot: ServiceSlot
  partySize: number
  user: User
  onClose: () => void
  /** Called when the request fails, e.g. so the picker can refresh seat counts. */
  onFailed?: () => void
}

export function BookingDialog({ service, slot, partySize, user, onClose, onFailed }: BookingDialogProps) {
  const navigate = useNavigate()
  const request = useRequestReservation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: { name: user.name, phone: user.phone ?? '', note: '' },
  })

  const total = service.price === null ? null : service.price * partySize

  const onSubmit = handleSubmit((values) =>
    request.mutate(
      {
        serviceId: service.id,
        slotStart: slot.start,
        partySize,
        contact: { name: values.name, phone: values.phone },
        note: values.note,
      },
      {
        onSuccess: (reservation) => {
          toast({
            title: `Booking ${reservation.number} requested`,
            description: `${service.shop.name} will confirm shortly.`,
          })
          onClose()
          navigate(`${paths.reservation(reservation.id)}?booked=1`)
        },
        onError: () => onFailed?.(),
      },
    ),
  )

  const facts = [
    { icon: CalendarDays, label: formatRelativeSlot(slot.start) },
    { icon: Clock, label: `${formatTime(slot.start)} – ${formatTime(slot.end)} · ${formatDuration(service.durationMinutes)}` },
    { icon: Users, label: partySize === 1 ? '1 person' : `${partySize} people` },
  ]

  return (
    <Modal title="Request booking" description={`${service.name} · ${service.shop.name}`} onClose={onClose}>
      <ul className="grid gap-2 rounded-xl bg-beige-50 p-4 text-sm ring-1 ring-line">
        {facts.map((fact) => (
          <li key={fact.label} className="flex items-center gap-2.5 font-medium text-navy">
            <fact.icon className="size-4 text-turquoise-700" aria-hidden="true" />
            {fact.label}
          </li>
        ))}
        <li className="mt-1 flex items-center justify-between border-t border-line pt-3">
          <span className="text-muted">{total === null ? 'Price' : 'Total, paid at the shop'}</span>
          <span className="text-lg font-semibold text-navy">{total === null ? 'Quoted after your visit' : formatPrice(total)}</span>
        </li>
      </ul>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" autoComplete="name" error={errors.name?.message} {...register('name')} />
          <TextField
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="20 123 456"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>
        <div>
          <label htmlFor="booking-note" className="mb-1.5 block text-sm font-semibold text-ink">
            Note for the shop <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="booking-note"
            rows={3}
            placeholder="Anything they should know before your visit"
            aria-invalid={Boolean(errors.note)}
            className={cn(inputClassName(Boolean(errors.note)), 'h-auto py-3')}
            {...register('note')}
          />
          {errors.note && <p className="mt-1.5 text-sm font-medium text-red-700">{errors.note.message}</p>}
        </div>

        {request.isError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
            {getErrorMessage(request.error)}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={request.isPending}>
            {request.isPending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            {request.isPending ? 'Sending request…' : 'Send booking request'}
          </Button>
        </div>
        <p className="text-xs text-muted">
          No payment now. The shop confirms your booking, or suggests another time if this one doesn’t work.
        </p>
      </form>
    </Modal>
  )
}
