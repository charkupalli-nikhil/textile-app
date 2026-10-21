'use client'

import React from 'react'

interface DecimalInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string | number
  onChange: (value: string) => void
  maxDecimals?: number
}

export default function DecimalInput({
  value,
  onChange,
  maxDecimals = 2,
  className = 'w-full px-3 py-2 border rounded-lg bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500/50',
  placeholder,
  ...props
}: DecimalInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputVal = e.target.value

    // Allow only numbers and dot
    inputVal = inputVal.replace(/[^0-9.]/g, '')

    const dotIndex = inputVal.indexOf('.')
    if (dotIndex !== -1) {
      // User explicitly has a dot
      const beforeDot = inputVal.slice(0, dotIndex)
      const afterDot = inputVal.slice(dotIndex + 1).replace(/\./g, '')
      inputVal = `${beforeDot}.${afterDot.slice(0, maxDecimals)}`
    } else {
      // If entering anything after 2 digits without typing dot, automatically insert dot
      if (inputVal.length > 2) {
        inputVal = `${inputVal.slice(0, 2)}.${inputVal.slice(2, 2 + maxDecimals)}`
      }
    }

    onChange(inputVal)
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      value={value ?? ''}
      onChange={handleChange}
      className={className}
      placeholder={placeholder}
      {...props}
    />
  )
}
