import { useMutation } from '@tanstack/react-query'
import { sendContactMessage } from '../api/contact.service'

export function useSendContactMessage() {
  return useMutation({ mutationFn: sendContactMessage })
}
