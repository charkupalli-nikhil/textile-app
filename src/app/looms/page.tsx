import { getLooms } from '@/app/actions'
import LoomForm from './LoomForm'
import { Scissors } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function LoomsPage() {
  const looms = await getLooms()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Scissors className="text-teal-500" /> Looms
          </h2>
          <p className="text-slate-500 mt-1">Manage factory looms and status.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Add New Loom</h3>
            <LoomForm />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="card p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                  <tr>
                    <th className="px-6 py-4">Loom Number</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {looms.map(loom => (
                    <tr key={loom.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800">{loom.loomNumber}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${loom.status === 'Active' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-700'}`}>
                          {loom.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {looms.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-8 text-center text-slate-500">No looms added yet.</td>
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
