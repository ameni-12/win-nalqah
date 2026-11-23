import { Container } from '@/components/ui/Container'

/** Temporary page for routes scheduled in upcoming milestones. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <Container className="py-24">
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="mt-3 text-muted">This section is under construction.</p>
    </Container>
  )
}
