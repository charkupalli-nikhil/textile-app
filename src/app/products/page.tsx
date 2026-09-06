import { getProducts } from '@/app/actions'
import ProductForm from './ProductForm'
import { Package } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  const products = await getProducts()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Package className="text-indigo-500" /> Products / Fabrics
          </h2>
          <p className="text-slate-500 mt-1">Manage different fabric or product sizes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card p-6">
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Add New Product</h3>
            <ProductForm />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="card p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 bg-slate-50 uppercase border-b">
                  <tr>
                    <th className="px-6 py-4">Product Name / Size</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product.id} className="border-b last:border-b-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-800">{product.name}</td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr>
                      <td className="px-6 py-8 text-center text-slate-500">No products added yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
