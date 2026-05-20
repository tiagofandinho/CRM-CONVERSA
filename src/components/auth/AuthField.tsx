import type { InputHTMLAttributes, ReactNode } from 'react'

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  labelAction?: ReactNode
}

export function AuthField({ label, id, labelAction, ...props }: AuthFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        {labelAction}
      </div>
      <input
        id={id}
        className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#155B9C] focus:ring-2 focus:ring-[#155B9C]/20 outline-none transition-all text-sm"
        {...props}
      />
    </div>
  )
}
