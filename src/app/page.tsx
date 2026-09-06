import { getProductions, getEmployees, getLooms } from '@/app/actions'
import { CalendarDays, Package, Users, Scissors, IndianRupee } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
  const [productions, employees, looms] = await Promise.all([
    getProductions(),
    getEmployees(),
    getLooms()
  ])

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const thisWeekStart = new Date(today)
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay() + (thisWeekStart.getDay() === 0 ? -6 : 1)) // Monday
  
  const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1)

  // Calculations
  const todaysProduction = productions.filter(p => new Date(p.date) >= today)
  const thisWeeksProduction = productions.filter(p => new Date(p.date) >= thisWeekStart)
  const thisMonthsProduction = productions.filter(p => new Date(p.date) >= thisMonthStart)

  const todaysWages = todaysProduction.reduce((sum, p) => sum + p.wage, 0)
  const thisWeeksWages = thisWeeksProduction.reduce((sum, p) => sum + p.wage, 0)
  const thisMonthsWages = thisMonthsProduction.reduce((sum, p) => sum + p.wage, 0)
  
  const todaysPieces = todaysProduction.reduce((sum, p) => sum + p.pieces, 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Dashboard Overview</h2>
          <p className="text-slate-500 mt-1">Here is what is happening in the factory today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Today's Production" value={`${todaysPieces} pieces`} subtitle={`₹${todaysWages.toFixed(2)} in wages`} icon={<Package className="text-blue-500" />} />
        <StatCard title="This Week's Wages" value={`₹${thisWeeksWages.toFixed(2)}`} subtitle={`${thisWeeksProduction.reduce((s, p) => s + p.pieces, 0)} pieces total`} icon={<IndianRupee className="text-emerald-500" />} />
        <StatCard title="This Month's Wages" value={`₹${thisMonthsWages.toFixed(2)}`} subtitle={`${thisMonthsProduction.reduce((s, p) => s + p.pieces, 0)} pieces total`} icon={<CalendarDays className="text-indigo-500" />} />
        <StatCard title="Active Workforce" value={employees.filter(e => e.isActive).length.toString()} subtitle={`${looms.filter(l => l.status === 'Active').length} Active Looms`} icon={<Users className="text-orange-500" />} />
      </div>

      <div className="card p-6 mt-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-4 border-b pb-4">Recent Production Entries</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Loom</th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3 text-right">Pieces</th>
                <th className="px-4 py-3 text-right">Wages</th>
              </tr>
            </thead>
            <tbody>
              {productions.slice(0, 5).map(p => (
                <tr key={p.id} className="border-b hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-3">{new Date(p.date).toLocaleDateString('en-GB')}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">{p.employee.name}</td>
                  <td className="px-4 py-3">{p.loom.loomNumber}</td>
                  <td className="px-4 py-3">{p.product.name}</td>
                  <td className="px-4 py-3 text-right font-medium">{p.pieces}</td>
                  <td className="px-4 py-3 text-right font-medium text-emerald-600">₹{p.wage.toFixed(2)}</td>
                </tr>
              ))}
              {productions.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">No production records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, subtitle, icon }: { title: string, value: string, subtitle: string, icon: React.ReactNode }) {
  return (
    <div className="card p-6 flex items-start space-x-4">
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h4 className="text-2xl font-bold text-slate-800 mt-1">{value}</h4>
        <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
      </div>
    </div>
  )
}
