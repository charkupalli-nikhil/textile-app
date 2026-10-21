'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Users, Scissors, Package, DollarSign, UserCheck, CheckCircle2 } from 'lucide-react'
import EmployeeForm from '@/app/employees/EmployeeForm'
import LoomForm from '@/app/looms/LoomForm'
import ProductForm from '@/app/products/ProductForm'
import RateForm from '@/app/rates/RateForm'
import { assignLoomToEmployee } from '@/app/actions'

interface ManagementClientProps {
  employees: any[]
  looms: any[]
  products: any[]
  rates: any[]
}

type TabType = 'employees' | 'looms' | 'products' | 'rates'

export default function ManagementClient({
  employees,
  looms,
  products,
  rates
}: ManagementClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = (searchParams.get('tab') as TabType) || 'employees'
  
  const [activeTab, setActiveTab] = useState<TabType>(
    ['employees', 'looms', 'products', 'rates'].includes(initialTab) ? initialTab : 'employees'
  )
  const [assigningLoomId, setAssigningLoomId] = useState<number | null>(null)
  const [assignmentNotice, setAssignmentNotice] = useState<string | null>(null)

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab)
    router.replace(`/management?tab=${tab}`, { scroll: false })
  }

  const handleInlineAssign = async (loomId: number, employeeIdStr: string) => {
    setAssigningLoomId(loomId)
    try {
      const empId = employeeIdStr ? Number(employeeIdStr) : null
      await assignLoomToEmployee(loomId, empId)
      const loom = looms.find(l => l.id === loomId)
      const emp = employees.find(e => e.id === empId)
      setAssignmentNotice(
        empId 
          ? `Loom ${loom?.loomNumber || ''} assigned to ${emp?.name || 'employee'}.`
          : `Loom ${loom?.loomNumber || ''} is now unassigned.`
      )
      setTimeout(() => setAssignmentNotice(null), 3500)
      router.refresh()
    } catch (err) {
      console.error(err)
      alert('Failed to update loom assignment.')
    } finally {
      setAssigningLoomId(null)
    }
  }

  // Quick Stats
  const activeEmployees = employees.filter(e => e.isActive).length
  const activeLooms = looms.filter(l => l.status === 'Active').length
  const assignedLoomsCount = looms.filter(l => l.assignedEmployeeId).length

  // Helper maps for wage rates
  const empMap = new Map(employees.map(e => [e.id, e.name]))
  const loomMap = new Map(looms.map(l => [l.id, l.loomNumber]))
  const prodMap = new Map(products.map(p => [p.id, p.name]))

  return (
    <div className="space-y-6">
      {/* Header & Page Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
            Factory Management
          </h2>
          <p className="text-slate-500 mt-1">
            Manage your employees, loom assignments, products, and wage rates in one centralized place.
          </p>
        </div>

        {assignmentNotice && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-medium animate-fade-in shadow-sm">
            <CheckCircle2 size={16} />
            {assignmentNotice}
          </div>
        )}
      </div>

      {/* KPI Cards Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          onClick={() => handleTabChange('employees')}
          className={`card p-4 cursor-pointer transition-all border ${activeTab === 'employees' ? 'ring-2 ring-blue-500 bg-blue-50/20' : 'hover:bg-slate-50/50'}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Employees</span>
            <Users size={18} className="text-blue-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-800">{employees.length}</span>
            <span className="text-xs text-emerald-600 font-medium">({activeEmployees} Active)</span>
          </div>
        </div>

        <div 
          onClick={() => handleTabChange('looms')}
          className={`card p-4 cursor-pointer transition-all border ${activeTab === 'looms' ? 'ring-2 ring-teal-500 bg-teal-50/20' : 'hover:bg-slate-50/50'}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Looms</span>
            <Scissors size={18} className="text-teal-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-800">{looms.length}</span>
            <span className="text-xs text-teal-600 font-medium">({assignedLoomsCount} Assigned)</span>
          </div>
        </div>

        <div 
          onClick={() => handleTabChange('products')}
          className={`card p-4 cursor-pointer transition-all border ${activeTab === 'products' ? 'ring-2 ring-indigo-500 bg-indigo-50/20' : 'hover:bg-slate-50/50'}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Products</span>
            <Package size={18} className="text-indigo-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-800">{products.length}</span>
            <span className="text-xs text-slate-400 font-medium">Total fabrics</span>
          </div>
        </div>

        <div 
          onClick={() => handleTabChange('rates')}
          className={`card p-4 cursor-pointer transition-all border ${activeTab === 'rates' ? 'ring-2 ring-emerald-500 bg-emerald-50/20' : 'hover:bg-slate-50/50'}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Wage Rates</span>
            <DollarSign size={18} className="text-emerald-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-800">{rates.length}</span>
            <span className="text-xs text-slate-400 font-medium">Rules defined</span>
          </div>
        </div>
      </div>

      {/* Tabs Pill Navigation */}
      <div className="flex bg-slate-200/60 p-1.5 rounded-xl gap-1 max-w-2xl">
        <button
          onClick={() => handleTabChange('employees')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'employees'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Users size={16} className={activeTab === 'employees' ? 'text-blue-500' : ''} />
          Employees ({employees.length})
        </button>

        <button
          onClick={() => handleTabChange('looms')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'looms'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Scissors size={16} className={activeTab === 'looms' ? 'text-teal-500' : ''} />
          Looms ({looms.length})
        </button>

        <button
          onClick={() => handleTabChange('products')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'products'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Package size={16} className={activeTab === 'products' ? 'text-indigo-500' : ''} />
          Products ({products.length})
        </button>

        <button
          onClick={() => handleTabChange('rates')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'rates'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <DollarSign size={16} className={activeTab === 'rates' ? 'text-emerald-500' : ''} />
          Wage Rates ({rates.length})
        </button>
      </div>

      {/* Tab Content Section */}
      <div className="mt-6">
        {/* EMPLOYEES TAB */}
        {activeTab === 'employees' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
                  <Users size={18} className="text-blue-500" />
                  Add New Employee
                </h3>
                <EmployeeForm />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card p-0">
                <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">All Employees Directory</h3>
                  <span className="text-xs text-slate-500 font-medium">Total: {employees.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                      <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Mobile</th>
                        <th className="px-6 py-4">Assigned Looms</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Joining Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map(emp => (
                        <tr key={emp.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-slate-800">{emp.name}</td>
                          <td className="px-6 py-4 text-slate-600">{emp.mobile || '-'}</td>
                          <td className="px-6 py-4">
                            {emp.assignedLooms && emp.assignedLooms.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {emp.assignedLooms.map((l: any) => (
                                  <span key={l.id} className="px-2 py-0.5 bg-teal-50 text-teal-700 border border-teal-200 rounded text-xs font-semibold">
                                    Loom {l.loomNumber}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400 italic">None</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${emp.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                              {emp.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500">
                            {emp.joiningDate ? new Date(emp.joiningDate).toLocaleDateString('en-GB') : '-'}
                          </td>
                        </tr>
                      ))}
                      {employees.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                            No employees added yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* LOOMS TAB */}
        {activeTab === 'looms' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
                  <Scissors size={18} className="text-teal-500" />
                  Add New Loom
                </h3>
                <LoomForm employees={employees} />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card p-0">
                <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-slate-800">Factory Looms & Person Assignment</h3>
                    <p className="text-xs text-slate-500">Assign specific loom to specific person using the dropdown below.</p>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">Total: {looms.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                      <tr>
                        <th className="px-6 py-4">Loom Number</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Assigned Person (Worker)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {looms.map(loom => (
                        <tr key={loom.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-800 flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                            {loom.loomNumber}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${loom.status === 'Active' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-700'}`}>
                              {loom.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 max-w-xs">
                              <UserCheck size={16} className={loom.assignedEmployeeId ? 'text-teal-600' : 'text-slate-400'} />
                              <select
                                disabled={assigningLoomId === loom.id}
                                value={loom.assignedEmployeeId ? String(loom.assignedEmployeeId) : ''}
                                onChange={(e) => handleInlineAssign(loom.id, e.target.value)}
                                className="w-full px-2.5 py-1.5 border rounded-lg text-xs bg-slate-50 text-slate-800 font-medium focus:bg-white focus:ring-1 focus:ring-teal-500"
                              >
                                <option value="">-- Unassigned --</option>
                                {employees.map(emp => (
                                  <option key={emp.id} value={emp.id}>
                                    {emp.name} {emp.isActive ? '' : '(Inactive)'}
                                  </option>
                                ))}
                              </select>
                              {assigningLoomId === loom.id && (
                                <span className="text-xs text-slate-400 animate-pulse">Saving...</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {looms.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                            No looms added yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
                  <Package size={18} className="text-indigo-500" />
                  Add New Product
                </h3>
                <ProductForm />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card p-0">
                <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">Products & Fabrics Catalog</h3>
                  <span className="text-xs text-slate-500 font-medium">Total: {products.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                      <tr>
                        <th className="px-6 py-4"># ID</th>
                        <th className="px-6 py-4">Product Name / Size</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product, idx) => (
                        <tr key={product.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4 text-xs font-mono text-slate-400">#{product.id}</td>
                          <td className="px-6 py-4 font-semibold text-slate-800">{product.name}</td>
                        </tr>
                      ))}
                      {products.length === 0 && (
                        <tr>
                          <td colSpan={2} className="px-6 py-8 text-center text-slate-500">
                            No products added yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* WAGE RATES TAB */}
        {activeTab === 'rates' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="card p-6 sticky top-6">
                <h3 className="text-lg font-semibold mb-4 border-b pb-2 flex items-center gap-2">
                  <DollarSign size={18} className="text-emerald-500" />
                  Set New Wage Rate
                </h3>
                <RateForm employees={employees} looms={looms} products={products} />
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="card p-0">
                <div className="p-4 border-b bg-slate-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-slate-800">Wage Rates Configuration</h3>
                  <span className="text-xs text-slate-500 font-medium">Total: {rates.length}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                      <tr>
                        <th className="px-4 py-3">Effective Date</th>
                        <th className="px-4 py-3">Employee</th>
                        <th className="px-4 py-3">Loom</th>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3 text-right">Rate / Piece</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rates.map(rate => (
                        <tr key={rate.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-700">
                            {new Date(rate.effectiveFrom).toLocaleDateString('en-GB')}
                          </td>
                          <td className="px-4 py-3">
                            {rate.employeeId ? (
                              <span className="font-medium text-slate-800">{empMap.get(rate.employeeId)}</span>
                            ) : (
                              <span className="text-slate-400 italic">Any</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {rate.loomId ? (
                              <span className="font-medium text-slate-800">Loom {loomMap.get(rate.loomId)}</span>
                            ) : (
                              <span className="text-slate-400 italic">Any</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {rate.productId ? (
                              <span className="font-medium text-slate-800">{prodMap.get(rate.productId)}</span>
                            ) : (
                              <span className="text-slate-400 italic">Any</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-600">
                            ₹{rate.ratePerPiece.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                      {rates.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                            No rates defined yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
