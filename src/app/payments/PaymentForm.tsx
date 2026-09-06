'use client'

import { useState } from 'react'
import { addAdvance, addPayment } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function PaymentForm({ employees, defaultBonusPercent }: any) {
  const [type, setType] = useState<'advance' | 'payment'>('payment')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [employeeId, setEmployeeId] = useState('')
  const [amount, setAmount] = useState('')
  const [bonusAdded, setBonusAdded] = useState('')
  const [note, setNote] = useState('')
  const [grey, setGrey] = useState('')
  const [pattern, setPattern] = useState('')
  const [majuri, setMajuri] = useState('')
  
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employeeId || !amount) return
    
    setLoading(true)
    try {
      if (type === 'advance') {
        await addAdvance({
          date: new Date(date),
          employeeId: Number(employeeId),
          amount: Number(amount),
          note
        })
      } else {
        await addPayment({
          date: new Date(date),
          employeeId: Number(employeeId),
          amount: Number(amount),
          bonusAdded: Number(bonusAdded || 0),
          note,
          grey,
          pattern,
          majuri
        })
      }
      
      setAmount('')
      setBonusAdded('')
      setNote('')
      setGrey('')
      setPattern('')
      setMajuri('')
      router.refresh()
    } catch (error: any) {
      console.error(error)
      alert('Failed to record transaction.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex bg-slate-100 p-1 rounded-lg">
        <button 
          type="button" 
          onClick={() => setType('payment')}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === 'payment' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}
        >
          Payment (JAMA)
        </button>
        <button 
          type="button" 
          onClick={() => setType('advance')}
          className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${type === 'advance' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}
        >
          Advance
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
        <input 
          type="date" 
          required 
          value={date} 
          onChange={e => setDate(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Employee</label>
        <select required value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Select Employee...</option>
          {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Amount (₹)</label>
        <input 
          type="number" 
          step="0.01"
          required 
          value={amount} 
          onChange={e => setAmount(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        />
      </div>

      {type === 'payment' && (
        <>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bonus Given (₹)</label>
            <input 
              type="number" 
              step="0.01"
              value={bonusAdded} 
              onChange={e => setBonusAdded(e.target.value)} 
              className="w-full px-3 py-2 border rounded-lg bg-slate-50"
              placeholder={`e.g. Calculated at ~${defaultBonusPercent}%`}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Grey</label>
              <input type="text" value={grey} onChange={e => setGrey(e.target.value)} className="w-full px-2 py-1.5 border rounded-md text-sm bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Pattern</label>
              <input type="text" value={pattern} onChange={e => setPattern(e.target.value)} className="w-full px-2 py-1.5 border rounded-md text-sm bg-slate-50" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Majuri</label>
              <input type="text" value={majuri} onChange={e => setMajuri(e.target.value)} className="w-full px-2 py-1.5 border rounded-md text-sm bg-slate-50" />
            </div>
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
        <input 
          type="text" 
          value={note} 
          onChange={e => setNote(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        />
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full btn-primary mt-4 py-3"
      >
        {loading ? 'Recording...' : `Record ${type === 'payment' ? 'Payment' : 'Advance'}`}
      </button>
    </form>
  )
}
