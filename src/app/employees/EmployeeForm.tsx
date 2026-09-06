'use client'

import { useState } from 'react'
import { addEmployee } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function EmployeeForm() {
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addEmployee({ name, mobile })
      setName('')
      setMobile('')
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Failed to add employee')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
        <input 
          type="text" 
          required 
          value={name} 
          onChange={e => setName(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
          placeholder="e.g. Shaikh"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Mobile (Optional)</label>
        <input 
          type="text" 
          value={mobile} 
          onChange={e => setMobile(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
          placeholder="e.g. 9876543210"
        />
      </div>
      <button 
        type="submit" 
        disabled={loading || !name}
        className="w-full btn-primary mt-2"
      >
        {loading ? 'Adding...' : 'Add Employee'}
      </button>
    </form>
  )
}
