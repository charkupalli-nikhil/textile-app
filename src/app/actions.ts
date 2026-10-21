'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Employees
export async function getEmployees() {
  try {
    return await prisma.employee.findMany({ 
      include: { assignedLooms: true },
      orderBy: { id: 'desc' } 
    })
  } catch (err) {
    console.error('getEmployees error:', err)
    return []
  }
}

export async function addEmployee(data: { name: string, mobile?: string, joiningDate?: Date, notes?: string }) {
  try {
    const result = await prisma.employee.create({ data })
    revalidatePath('/employees')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('addEmployee error:', err)
    throw err
  }
}

export async function updateEmployee(id: number, data: { name?: string, mobile?: string, joiningDate?: Date, notes?: string, isActive?: boolean }) {
  try {
    const result = await prisma.employee.update({ where: { id }, data })
    revalidatePath('/employees')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('updateEmployee error:', err)
    throw err
  }
}

// Looms
export async function getLooms() {
  try {
    return await prisma.loom.findMany({ 
      include: { assignedEmployee: true },
      orderBy: { loomNumber: 'asc' } 
    })
  } catch (err) {
    console.error('getLooms error:', err)
    return []
  }
}

export async function addLoom(data: { loomNumber: string, status?: string, assignedEmployeeId?: number | null }) {
  try {
    const result = await prisma.loom.create({ 
      data: {
        loomNumber: data.loomNumber,
        status: data.status || 'Active',
        assignedEmployeeId: data.assignedEmployeeId ? Number(data.assignedEmployeeId) : null
      }
    })
    revalidatePath('/looms')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('addLoom error:', err)
    throw err
  }
}

export async function updateLoom(id: number, data: { loomNumber?: string, status?: string, assignedEmployeeId?: number | null }) {
  try {
    const result = await prisma.loom.update({ 
      where: { id }, 
      data: {
        ...(data.loomNumber ? { loomNumber: data.loomNumber } : {}),
        ...(data.status ? { status: data.status } : {}),
        ...(data.assignedEmployeeId !== undefined ? { assignedEmployeeId: data.assignedEmployeeId ? Number(data.assignedEmployeeId) : null } : {})
      } 
    })
    revalidatePath('/looms')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('updateLoom error:', err)
    throw err
  }
}

export async function assignLoomToEmployee(loomId: number, employeeId: number | null) {
  try {
    const result = await prisma.loom.update({
      where: { id: loomId },
      data: { assignedEmployeeId: employeeId ? Number(employeeId) : null }
    })
    revalidatePath('/looms')
    revalidatePath('/management')
    revalidatePath('/production')
    return result
  } catch (err) {
    console.error('assignLoomToEmployee error:', err)
    throw err
  }
}

// Products
export async function getProducts() {
  try {
    return await prisma.product.findMany({ orderBy: { name: 'asc' } })
  } catch (err) {
    console.error('getProducts error:', err)
    return []
  }
}

export async function addProduct(data: { name: string }) {
  try {
    const result = await prisma.product.create({ data })
    revalidatePath('/products')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('addProduct error:', err)
    throw err
  }
}

// Wage Rates
export async function getWageRates() {
  try {
    return await prisma.wageRate.findMany({ orderBy: { effectiveFrom: 'desc' } })
  } catch (err) {
    console.error('getWageRates error:', err)
    return []
  }
}

export async function addWageRate(data: { employeeId?: number, loomId?: number, productId?: number, ratePerPiece: number, effectiveFrom: Date }) {
  try {
    const result = await prisma.wageRate.create({ data })
    revalidatePath('/rates')
    revalidatePath('/management')
    return result
  } catch (err) {
    console.error('addWageRate error:', err)
    throw err
  }
}

// Settings
export async function getSettings() {
  try {
    let settings = await prisma.settings.findFirst()
    if (!settings) {
      settings = await prisma.settings.create({ data: { bonusPercentage: 4.0 } })
    }
    return settings
  } catch (err) {
    console.error('getSettings error:', err)
    return { id: 1, bonusPercentage: 4.0 }
  }
}

export async function updateSettings(id: number, data: { bonusPercentage: number }) {
  try {
    const result = await prisma.settings.update({ where: { id }, data })
    revalidatePath('/')
    return result
  } catch (err) {
    console.error('updateSettings error:', err)
    throw err
  }
}

// Production
export async function addProduction(data: { date: Date, employeeId: number, loomId: number, productId: number, pieces: number, kg: number, category?: string }) {
  try {
    const rates = await prisma.wageRate.findMany({
      where: {
        effectiveFrom: { lte: data.date }
      },
      orderBy: { effectiveFrom: 'desc' }
    })
    
    let applicableRate = rates.find(r => 
      (r.employeeId === data.employeeId || r.employeeId === null) &&
      (r.loomId === data.loomId || r.loomId === null) &&
      (r.productId === data.productId || r.productId === null)
    )

    if (!applicableRate) {
      throw new Error('No applicable wage rate found for this date and combination')
    }

    const wage = data.pieces * applicableRate.ratePerPiece

    const result = await prisma.production.create({
      data: {
        ...data,
        rateApplied: applicableRate.ratePerPiece,
        wage
      }
    })
    revalidatePath('/production')
    return result
  } catch (err) {
    console.error('addProduction error:', err)
    throw err
  }
}

export async function getProductions(filter?: { startDate?: Date, endDate?: Date, employeeId?: number }) {
  try {
    let whereClause: any = {}
    if (filter?.startDate && filter?.endDate) {
      whereClause.date = { gte: filter.startDate, lte: filter.endDate }
    }
    if (filter?.employeeId) {
      whereClause.employeeId = filter.employeeId
    }
    
    return await prisma.production.findMany({
      where: whereClause,
      include: { employee: true, loom: true, product: true },
      orderBy: { date: 'desc' }
    })
  } catch (err) {
    console.error('getProductions error:', err)
    return []
  }
}

// Advances & Payments
export async function addAdvance(data: { date: Date, employeeId: number, amount: number, note?: string }) {
  try {
    const result = await prisma.advance.create({ data })
    revalidatePath('/payments')
    return result
  } catch (err) {
    console.error('addAdvance error:', err)
    throw err
  }
}

export async function addPayment(data: { date: Date, employeeId: number, amount: number, bonusAdded: number, note?: string, grey?: string, pattern?: string, majuri?: string }) {
  try {
    const result = await prisma.payment.create({ data })
    revalidatePath('/payments')
    return result
  } catch (err) {
    console.error('addPayment error:', err)
    throw err
  }
}

export async function getEmployeeBalance(employeeId: number) {
  try {
    const productions = await prisma.production.findMany({ where: { employeeId } })
    const advances = await prisma.advance.findMany({ where: { employeeId } })
    const payments = await prisma.payment.findMany({ where: { employeeId } })
    
    const totalWages = productions.reduce((acc, p) => acc + p.wage, 0)
    const totalAdvances = advances.reduce((acc, a) => acc + a.amount, 0)
    const totalPayments = payments.reduce((acc, p) => acc + p.amount, 0)
    const totalBonusAdded = payments.reduce((acc, p) => acc + p.bonusAdded, 0)
    
    const balance = (totalWages + totalBonusAdded) - (totalAdvances + totalPayments)
    
    return { totalWages, totalAdvances, totalPayments, totalBonusAdded, balance }
  } catch (err) {
    console.error('getEmployeeBalance error:', err)
    return { totalWages: 0, totalAdvances: 0, totalPayments: 0, totalBonusAdded: 0, balance: 0 }
  }
}
