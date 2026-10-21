'use client'

import { useState } from 'react'
import { addAdvance, addPayment } from '@/app/actions'
import { useRouter } from 'next/navigation'
import DecimalInput from '@/app/components/DecimalInput'

export default function PaymentForm({ employees, defaultBonusPercent }: any) {
  const [type, setType] = useState<'advance' | 'payment'>('payment')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [employeeId, setEmployeeId] = useState('')
  const [amount, setAmount] = useState('')
  
  // Bonus states
  const [bonusMode, setBonusMode] = useState<'rupees' | 'percent'>('rupees')
  const [bonusValue, setBonusValue] = useState('')
  
  const [note, setNote] = useState('')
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
        let finalBonusAdded = 0
        if (bonusValue) {
          if (bonusMode === 'percent') {
            finalBonusAdded = (Number(amount) * Number(bonusValue)) / 100
          } else {
            finalBonusAdded = Number(bonusValue)
          }
        }

        await addPayment({
          date: new Date(date),
          employeeId: Number(employeeId),
          amount: Number(amount),
          bonusAdded: finalBonusAdded,
          note
        })
      }
      
      setAmount('')
      setBonusValue('')
      setNote('')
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
        <DecimalInput 
          required 
          value={amount} 
          onChange={setAmount} 
          placeholder="e.g. 1500.00"
        />
      </div>

      {type === 'payment' && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-slate-700">Bonus Given</label>
            <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border">
              <button 
                type="button" 
                onClick={() => setBonusMode('rupees')}
                className={`px-2 py-0.5 text-xs font-medium rounded-sm ${bonusMode === 'rupees' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
              >
                ₹
              </button>
              <button 
                type="button" 
                onClick={() => setBonusMode('percent')}
                className={`px-2 py-0.5 text-xs font-medium rounded-sm ${bonusMode === 'percent' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
              >
                %
              </button>
            </div>
          </div>
          <DecimalInput 
            value={bonusValue} 
            onChange={setBonusValue} 
            placeholder={bonusMode === 'percent' ? `e.g. ${defaultBonusPercent}` : "e.g. 500.00"}
          />
        </div>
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
