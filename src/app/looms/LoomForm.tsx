'use client'

import { useState } from 'react'
import { addLoom } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function LoomForm({ employees = [] }: { employees?: any[] }) {
  const [loomNumber, setLoomNumber] = useState('')
  const [assignedEmployeeId, setAssignedEmployeeId] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addLoom({ 
        loomNumber,
        assignedEmployeeId: assignedEmployeeId ? Number(assignedEmployeeId) : null
      })
      setLoomNumber('')
      setAssignedEmployeeId('')
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Failed to add loom. It might already exist.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Loom Number / ID</label>
        <input 
          type="text" 
          required 
          value={loomNumber} 
          onChange={e => setLoomNumber(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
          placeholder="e.g. 1212"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Assign to Person (Optional)</label>
        <select 
          value={assignedEmployeeId} 
          onChange={e => setAssignedEmployeeId(e.target.value)}
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
        >
          <option value="">Unassigned</option>
          {employees.map((emp: any) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>
      </div>

      <button 
        type="submit" 
        disabled={loading || !loomNumber}
        className="w-full btn-primary mt-2"
      >
        {loading ? 'Adding...' : 'Add Loom'}
      </button>
    </form>
  )
}
