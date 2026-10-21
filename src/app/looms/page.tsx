import { redirect } from 'next/navigation'

export default function LoomsPage() {
  redirect('/management?tab=looms')
}
