import { useMutation } from '@tanstack/react-query'
import { sendContactMessage } from '../api/contact.service'

/** Mutation that sends the contact form; the page handles success and error display. */
export function useSendContactMessage() {
  return useMutation({ mutationFn: sendContactMessage })
}
