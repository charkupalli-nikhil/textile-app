'use client'

import { useState } from 'react'
import { addProduct } from '@/app/actions'
import { useRouter } from 'next/navigation'

export default function ProductForm() {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await addProduct({ name })
      setName('')
      router.refresh()
    } catch (error) {
      console.error(error)
      alert('Failed to add product.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Product Name or Size</label>
        <input 
          type="text" 
          required 
          value={name} 
          onChange={e => setName(e.target.value)} 
          className="w-full px-3 py-2 border rounded-lg bg-slate-50"
          placeholder="e.g. Size 5 or Fabric A"
        />
      </div>
      <button 
        type="submit" 
        disabled={loading || !name}
        className="w-full btn-primary mt-2"
      >
        {loading ? 'Adding...' : 'Add Product'}
      </button>
    </form>
  )
}
