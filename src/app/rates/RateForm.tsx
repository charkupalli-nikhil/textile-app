'use client'

import { useState } from 'react'
import { addWageRate } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function RateForm({ employees, looms, products }: any) {
  const [employeeId, setEmployeeId] = useState('')
  const [loomId, setLoomId] = useState('')
  const [productId, setProductId] = useState('')
  const [ratePerPiece, setRatePerPiece] = useState('')
  const [effectiveFrom, setEffectiveFrom] = useState(new Date().toISOString().split('T')[0])
  
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addWageRate({ 
        employeeId: employeeId ? Number(employeeId) : undefined,
        loomId: loomId ? Number(loomId) : undefined,
        productId: productId ? Number(productId) : undefined,
        ratePerPiece: Number(ratePerPiece),
        effectiveFrom: new Date(effectiveFrom)
      })
      setRatePerPiece('')
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Failed to add rate.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Effective Date</label>
        <input 
          type="date" 
          required 
          value={effectiveFrom} 
          onChange={e => setEffectiveFrom(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Employee (Optional)</label>
        <select value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Any Employee</option>
          {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Loom (Optional)</label>
        <select value={loomId} onChange={e => setLoomId(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Any Loom</option>
          {looms.map((l: any) => <option key={l.id} value={l.id}>{l.loomNumber}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Product (Optional)</label>
        <select value={productId} onChange={e => setProductId(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Any Product</option>
          {products.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Rate per Piece (₹)</label>
        <input 
          type="number" 
          step="0.01"
          required 
          value={ratePerPiece} 
          onChange={e => setRatePerPiece(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
          placeholder="e.g. 2.50"
        />
      </div>
      <button 
        type="submit" 
        disabled={loading || !ratePerPiece}
        className="w-full btn-primary mt-2"
      >
        {loading ? 'Adding...' : 'Set Rate'}
      </button>
    </form>
  )
}
