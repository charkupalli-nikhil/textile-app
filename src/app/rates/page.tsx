import { getWageRates, getEmployees, getLooms, getProducts } from '@/app/actions'
import RateForm from './RateForm'
import { DollarSign } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function RatesPage() {
  const [rates, employees, looms, products] = await Promise.all([
    getWageRates(),
    getEmployees(),
    getLooms(),
    getProducts()
  ])

  // Helper maps for display
  const empMap = new Map(employees.map(e => [e.id, e.name]))
  const loomMap = new Map(looms.map(l => [l.id, l.loomNumber]))
  const prodMap = new Map(products.map(p => [p.id, p.name]))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <DollarSign className="text-emerald-500" /> Wage Rates
          </h2>
          <p className="text-slate-500 mt-1">Set rates per piece based on employee, loom, or product.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Set New Rate</h3>
            <RateForm employees={employees} looms={looms} products={products} />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="card p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                  <tr>
                    <th className="px-4 py-3">Effective Date</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Loom</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3 text-right">Rate / Piece</th>
                  </tr>
                </thead>
                <tbody>
                  {rates.map(rate => (
                    <tr key={rate.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-700">{new Date(rate.effectiveFrom).toLocaleDateString('en-GB')}</td>
                      <td className="px-4 py-3">{rate.employeeId ? empMap.get(rate.employeeId) : <span className="text-slate-400 italic">Any</span>}</td>
                      <td className="px-4 py-3">{rate.loomId ? loomMap.get(rate.loomId) : <span className="text-slate-400 italic">Any</span>}</td>
                      <td className="px-4 py-3">{rate.productId ? prodMap.get(rate.productId) : <span className="text-slate-400 italic">Any</span>}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">₹{rate.ratePerPiece.toFixed(2)}</td>
                    </tr>
                  ))}
                  {rates.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No rates defined yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
