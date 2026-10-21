'use client'

import { useState } from 'react'
import { addProduction } from '@/app/actions'
import { useRouter } from 'next/navigation'
import DecimalInput from '@/app/components/DecimalInput'

export default function ProductionForm({ employees, looms, products }: any) {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [employeeId, setEmployeeId] = useState('')
  const [loomId, setLoomId] = useState('')
  const [productId, setProductId] = useState('')
  const [category, setCategory] = useState('')
  const [pieces, setPieces] = useState('')
  const [kg, setKg] = useState('')
  
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleEmployeeChange = (id: string) => {
    setEmployeeId(id)
    if (id) {
      const emp = employees.find((e: any) => String(e.id) === id)
      if (emp?.assignedLooms && emp.assignedLooms.length > 0) {
        setLoomId(String(emp.assignedLooms[0].id))
      } else {
        const matchingLoom = looms.find((l: any) => String(l.assignedEmployeeId) === id)
        if (matchingLoom) {
          setLoomId(String(matchingLoom.id))
        }
      }
    }
  }

  const handleLoomChange = (id: string) => {
    setLoomId(id)
    if (id) {
      const matchingLoom = looms.find((l: any) => String(l.id) === id)
      if (matchingLoom?.assignedEmployeeId) {
        setEmployeeId(String(matchingLoom.assignedEmployeeId))
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!employeeId || !loomId || !productId || !pieces || !kg) return
    
    setLoading(true)
    try {
      await addProduction({ 
        date: new Date(date),
        employeeId: Number(employeeId),
        loomId: Number(loomId),
        productId: Number(productId),
        category: category || undefined,
        pieces: Number(pieces),
        kg: Number(kg)
      })
      // Reset only pieces and kg for faster subsequent entry
      setPieces('')
      setKg('')
      router.refresh()
    } catch (error: any) {
      console.error(error)
      alert(error.message || 'Failed to add production. Ensure a wage rate exists.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
        <select 
          required 
          value={employeeId} 
          onChange={e => handleEmployeeChange(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        >
          <option value="">Select Employee...</option>
          {employees.map((e: any) => (
            <option key={e.id} value={e.id}>
              {e.name} {e.assignedLooms?.length ? `(Loom ${e.assignedLooms.map((l: any) => l.loomNumber).join(', ')})` : ''}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Loom</label>
        <select 
          required 
          value={loomId} 
          onChange={e => handleLoomChange(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        >
          <option value="">Select Loom...</option>
          {looms.map((l: any) => (
            <option key={l.id} value={l.id}>
              {l.loomNumber} {l.assignedEmployee ? `— ${l.assignedEmployee.name}` : ''}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
        <select required value={productId} onChange={e => setProductId(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Select Product...</option>
          {products.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
        <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-3 py-2 border rounded-lg bg-slate-50">
          <option value="">Select Category (Optional)...</option>
          <option value="Grey">Grey</option>
          <option value="Pattern">Pattern</option>
        </select>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Pieces</label>
          <DecimalInput 
            required 
            value={pieces} 
            onChange={setPieces} 
            placeholder="e.g. 12.50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">KG</label>
          <DecimalInput 
            required 
            value={kg} 
            onChange={setKg} 
            placeholder="e.g. 11.50"
          />
        </div>
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full btn-primary mt-4 py-3"
      >
        {loading ? 'Saving...' : 'Save & Add Another'}
      </button>
    </form>
  )
}
