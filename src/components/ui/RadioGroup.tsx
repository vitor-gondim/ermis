import { useId } from 'react'
import { cn } from '../../utils/cn'

export interface RadioOption<T extends string> {
  value: T
  label: string
  description?: string
}

export interface RadioGroupProps<T extends string> {
  legend: string
  options: RadioOption<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
}

/** Grupo de opções excludentes (radio nativo: teclado e leitor de tela funcionam sem esforço extra). */
export function RadioGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  disabled,
}: RadioGroupProps<T>) {
  const name = useId()
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-1 disabled:opacity-60">
      <legend className="mb-1.5 text-xs font-medium text-muted">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2',
            'transition-colors duration-(--duration-fast) hover:border-muted',
            'has-[:focus-visible]:border-ring',
            value === option.value ? 'border-ring bg-raised' : 'border-line',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="mt-0.5 accent-(--ring)"
          />
          <span className="flex flex-col">
            <span className="text-sm">{option.label}</span>
            {option.description && <span className="text-xs text-muted">{option.description}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
