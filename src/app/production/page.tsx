import { getProductions, getEmployees, getLooms, getProducts } from '@/app/actions'
import ProductionForm from './ProductionForm'
import { CalendarDays } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ProductionPage() {
  const [productions, employees, looms, products] = await Promise.all([
    getProductions(),
    getEmployees(),
    getLooms(),
    getProducts()
  ])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <CalendarDays className="text-orange-500" /> Daily Production
          </h2>
          <p className="text-slate-500 mt-1">Enter daily production records. Wages are auto-calculated.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">New Entry</h3>
            <ProductionForm employees={employees} looms={looms} products={products} />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="card p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Loom</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3 text-right">Pieces</th>
                    <th className="px-4 py-3 text-right">KG</th>
                    <th className="px-4 py-3 text-right">Rate</th>
                    <th className="px-4 py-3 text-right">Wage</th>
                  </tr>
                </thead>
                <tbody>
                  {productions.map(p => (
                    <tr key={p.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3">{new Date(p.date).toLocaleDateString('en-GB')}</td>
                      <td className="px-4 py-3 font-medium text-slate-700">{p.employee.name}</td>
                      <td className="px-4 py-3">{p.loom.loomNumber}</td>
                      <td className="px-4 py-3">{p.product.name}</td>
                      <td className="px-4 py-3 text-right font-medium">{p.pieces}</td>
                      <td className="px-4 py-3 text-right text-slate-500">{p.kg}</td>
                      <td className="px-4 py-3 text-right text-slate-500">₹{p.rateApplied.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-600">₹{p.wage.toFixed(2)}</td>
                    </tr>
                  ))}
                  {productions.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-500">No production records found.</td>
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
