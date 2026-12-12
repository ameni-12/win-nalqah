import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2, Clock, Loader2, Mail, MapPin } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { ROUTES } from '@/config/routes'
import { useSession } from '@/features/auth/hooks/useSession'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getErrorMessage } from '@/lib/api-error'
import { toast } from '@/lib/toast-store'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { TextAreaField } from '@/components/ui/TextAreaField'
import { TextField } from '@/components/ui/TextField'
import { useSendContactMessage } from '../hooks/useSendContactMessage'
import { contactSchema, MESSAGE_MAX_LENGTH, type ContactValues } from '../lib/contact-schema'

const CONTACT_DETAILS = [
  { icon: Mail, label: 'Email', value: 'hello@winnalqah.example' },
  { icon: Clock, label: 'Support hours', value: 'Monday to Saturday, 9:00 – 18:00' },
  { icon: MapPin, label: 'Based in', value: 'Tunis, Tunisia' },
] as const

export function ContactPage() {
  useDocumentTitle('Contact')
  const { user } = useSession()
  const send = useSendContactMessage()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    // Signed-in visitors don't retype what we already know.
    values: { name: user?.name ?? '', email: user?.email ?? '', subject: '', message: '' },
    resetOptions: { keepDirtyValues: true },
  })

  const messageLength = useWatch({ control, name: 'message' }).length

  const onSubmit = handleSubmit((values) =>
    send.mutate(values, {
      onSuccess: () => toast({ title: 'Message sent', description: 'We usually reply within two working days.' }),
    }),
  )

  const sendAnother = () => {
    send.reset()
    reset({ name: user?.name ?? '', email: user?.email ?? '', subject: '', message: '' })
  }

  return (
    <>
      <section className="bg-beige">
        <Container className="py-10 sm:py-14">
          <Breadcrumbs items={[{ label: 'Home', to: ROUTES.home }, { label: 'Contact' }]} />
          <h1 className="mt-5 text-4xl font-semibold sm:text-5xl">Contact us</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            A question about an order, a shop or your seller account? Send us a message and we will get back to you.
          </p>
        </Container>
      </section>

      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <section aria-labelledby="contact-form-title">
          <SectionHeader id="contact-form-title" title="Send us a message" />

          {send.isSuccess ? (
            <div role="status" className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-line motion-safe:animate-[fade-up_350ms_ease-out_both]">
              <CheckCircle2 className="mx-auto size-12 text-turquoise-700" aria-hidden="true" />
              <h3 className="mt-4 text-2xl font-semibold">Thank you, your message is on its way</h3>
              <p className="mt-2 text-muted">
                Your reference is <strong className="text-ink">{send.data.reference}</strong>. We usually reply within
                two working days.
              </p>
              <Button variant="outline" className="mt-6" onClick={sendAnother}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
              {send.isError && (
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-200">
                  {getErrorMessage(send.error)}
                </p>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
                <TextField
                  label="Email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>
              <TextField label="Subject" error={errors.subject?.message} {...register('subject')} />
              <TextAreaField
                label="Message"
                error={errors.message?.message}
                labelAside={
                  <span className="text-xs text-muted" aria-hidden="true">
                    {messageLength}/{MESSAGE_MAX_LENGTH}
                  </span>
                }
                {...register('message')}
              />
              <Button type="submit" size="lg" disabled={send.isPending}>
                {send.isPending && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
                {send.isPending ? 'Sending…' : 'Send message'}
              </Button>
            </form>
          )}
        </section>

        <aside aria-label="Contact details" className="h-fit rounded-2xl bg-beige p-6">
          <ul className="space-y-5">
            {CONTACT_DETAILS.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex gap-3">
                <Icon className="mt-0.5 size-5 shrink-0 text-brown" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="text-sm text-muted">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </Container>
    </>
  )
}
