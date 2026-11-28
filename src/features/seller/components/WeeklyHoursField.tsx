import { Copy } from 'lucide-react'
import { useWatch, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from 'react-hook-form'
import { cn } from '@/lib/cn'
import { inputClassName } from '@/components/ui/input-styles'
import type { OnboardingValues } from '../lib/onboarding-schema'
import { weekdayName } from '../lib/opening-hours'

interface WeeklyHoursFieldProps {
  control: Control<OnboardingValues>
  register: UseFormRegister<OnboardingValues>
  setValue: UseFormSetValue<OnboardingValues>
  errors: FieldErrors<OnboardingValues>
}

/** Seven rows (Monday first): open toggle plus opening and closing times. */
export function WeeklyHoursField({ control, register, setValue, errors }: WeeklyHoursFieldProps) {
  const hours = useWatch({ control, name: 'hours' })
  const groupError = errors.hours?.message ?? errors.hours?.root?.message

  const copyFirstToOpenDays = () => {
    const [first] = hours
    hours.forEach((day, index) => {
      if (index === 0 || !day.open) return
      setValue(`hours.${index}.from`, first.from, { shouldValidate: true })
      setValue(`hours.${index}.to`, first.to, { shouldValidate: true })
    })
  }

  return (
    <fieldset>
      <legend className="sr-only">Opening hours</legend>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {hours.map((day, index) => {
          const name = weekdayName(day.weekday)
          const toError = errors.hours?.[index]?.to?.message
          return (
            <li key={day.weekday} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <label className="flex w-36 items-center gap-3 text-sm font-semibold text-ink">
                <input type="checkbox" className="size-4.5 rounded border-line accent-navy" {...register(`hours.${index}.open`)} />
                {name}
              </label>
              {day.open ? (
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <input
                    type="time"
                    aria-label={`${name} opening time`}
                    className={cn(inputClassName(false), 'h-10 w-32 px-3 text-sm')}
                    {...register(`hours.${index}.from`)}
                  />
                  <span className="text-muted" aria-hidden="true">
                    –
                  </span>
                  <input
                    type="time"
                    aria-label={`${name} closing time`}
                    aria-invalid={Boolean(toError)}
                    className={cn(inputClassName(Boolean(toError)), 'h-10 w-32 px-3 text-sm')}
                    {...register(`hours.${index}.to`)}
                  />
                  {index === 0 && (
                    <button
                      type="button"
                      onClick={copyFirstToOpenDays}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-turquoise-700 hover:bg-turquoise-50"
                    >
                      <Copy className="size-3.5" aria-hidden="true" />
                      Copy to open days
                    </button>
                  )}
                  {toError && <p className="w-full text-sm font-medium text-red-700">{toError}</p>}
                </div>
              ) : (
                <span className="text-sm text-muted">Closed</span>
              )}
            </li>
          )
        })}
      </ul>
      {groupError && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          {groupError}
        </p>
      )}
    </fieldset>
  )
}
