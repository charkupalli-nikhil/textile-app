import { Suspense } from 'react'
import { getEmployees, getLooms, getProducts, getWageRates } from '@/app/actions'
import ManagementClient from './ManagementClient'

export const dynamic = 'force-dynamic'

export default async function ManagementPage() {
  const [employees, looms, products, rates] = await Promise.all([
    getEmployees(),
    getLooms(),
    getProducts(),
    getWageRates()
  ])

  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading Management...</div>}>
      <ManagementClient
        employees={employees}
        looms={looms}
        products={products}
        rates={rates}
      />
    </Suspense>
  )
}
