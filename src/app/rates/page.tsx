import { redirect } from 'next/navigation'

export default function RatesPage() {
  redirect('/management?tab=rates')
}
