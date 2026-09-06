import { getEmployees, getEmployeeBalance, getSettings } from '@/app/actions'
import PaymentForm from './PaymentForm'
import { Wallet } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PaymentsPage() {
  const employees = await getEmployees()
  const settings = await getSettings()

  // Fetch balances for all employees
  const employeeBalances = await Promise.all(
    employees.map(async emp => {
      const bal = await getEmployeeBalance(emp.id)
      return { ...emp, ...bal }
    })
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Wallet className="text-rose-500" /> Payments & Advances
          </h2>
          <p className="text-slate-500 mt-1">Manage employee ledger, advances, and settle payments (JAMA).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Record Transaction</h3>
            <PaymentForm employees={employees} defaultBonusPercent={settings.bonusPercentage} />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="card p-0">
            <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-semibold text-slate-800">Employee Ledgers</h3>
              <div className="text-sm text-slate-500">Current Bonus Rate: <span className="font-semibold">{settings.bonusPercentage}%</span></div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3 text-right">Earned Wages</th>
                    <th className="px-4 py-3 text-right">Bonus Given</th>
                    <th className="px-4 py-3 text-right">Advances</th>
                    <th className="px-4 py-3 text-right">Paid (JAMA)</th>
                    <th className="px-4 py-3 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeBalances.map(emp => (
                    <tr key={emp.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-slate-800">{emp.name}</td>
                      <td className="px-4 py-3 text-right text-slate-500">₹{emp.totalWages.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-emerald-600">₹{emp.totalBonusAdded.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-rose-500">₹{emp.totalAdvances.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-slate-500">₹{emp.totalPayments.toFixed(2)}</td>
                      <td className={`px-4 py-3 text-right font-bold ${emp.balance > 0 ? 'text-rose-600' : emp.balance < 0 ? 'text-emerald-600' : 'text-slate-600'}`}>
                        ₹{Math.abs(emp.balance).toFixed(2)} {emp.balance > 0 ? 'Due' : emp.balance < 0 ? 'Adv' : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
