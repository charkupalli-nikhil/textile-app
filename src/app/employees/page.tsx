import { redirect } from 'next/navigation'

export default function EmployeesPage() {
  redirect('/management?tab=employees')
}
