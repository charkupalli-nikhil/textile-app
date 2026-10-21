'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

// Employees
export async function getEmployees() {
  return prisma.employee.findMany({ 
    include: { assignedLooms: true },
    orderBy: { id: 'desc' } 
  })
}

export async function addEmployee(data: { name: string, mobile?: string, joiningDate?: Date, notes?: string }) {
  const result = await prisma.employee.create({ data })
  revalidatePath('/employees')
  revalidatePath('/management')
  return result
}

export async function updateEmployee(id: number, data: { name?: string, mobile?: string, joiningDate?: Date, notes?: string, isActive?: boolean }) {
  const result = await prisma.employee.update({ where: { id }, data })
  revalidatePath('/employees')
  revalidatePath('/management')
  return result
}

// Looms
export async function getLooms() {
  return prisma.loom.findMany({ 
    include: { assignedEmployee: true },
    orderBy: { loomNumber: 'asc' } 
  })
}

export async function addLoom(data: { loomNumber: string, status?: string, assignedEmployeeId?: number | null }) {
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
}

export async function updateLoom(id: number, data: { loomNumber?: string, status?: string, assignedEmployeeId?: number | null }) {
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
}

export async function assignLoomToEmployee(loomId: number, employeeId: number | null) {
  const result = await prisma.loom.update({
    where: { id: loomId },
    data: { assignedEmployeeId: employeeId ? Number(employeeId) : null }
  })
  revalidatePath('/looms')
  revalidatePath('/management')
  revalidatePath('/production')
  return result
}

// Products
export async function getProducts() {
  return prisma.product.findMany({ orderBy: { name: 'asc' } })
}

export async function addProduct(data: { name: string }) {
  const result = await prisma.product.create({ data })
  revalidatePath('/products')
  revalidatePath('/management')
  return result
}

// Wage Rates
export async function getWageRates() {
  return prisma.wageRate.findMany({ orderBy: { effectiveFrom: 'desc' } })
}

export async function addWageRate(data: { employeeId?: number, loomId?: number, productId?: number, ratePerPiece: number, effectiveFrom: Date }) {
  const result = await prisma.wageRate.create({ data })
  revalidatePath('/rates')
  revalidatePath('/management')
  return result
}

// Settings
export async function getSettings() {
  let settings = await prisma.settings.findFirst()
  if (!settings) {
    settings = await prisma.settings.create({ data: { bonusPercentage: 4.0 } })
  }
  return settings
}

export async function updateSettings(id: number, data: { bonusPercentage: number }) {
  const result = await prisma.settings.update({ where: { id }, data })
  revalidatePath('/')
  return result
}

// Production
export async function addProduction(data: { date: Date, employeeId: number, loomId: number, productId: number, pieces: number, kg: number, category?: string }) {
  // Find applicable rate
  // Rules for rate: matches employee, loom, product where available, closest effectiveFrom <= date
  const rates = await prisma.wageRate.findMany({
    where: {
      effectiveFrom: { lte: data.date }
    },
    orderBy: { effectiveFrom: 'desc' }
  })
  
  // Basic matching logic: find rate that matches most specifically, or fallback to general
  // In a real complex scenario, exact matching priorities are needed. We'll pick the first rate that fits.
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
}

export async function getProductions(filter?: { startDate?: Date, endDate?: Date, employeeId?: number }) {
  let whereClause: any = {}
  if (filter?.startDate && filter?.endDate) {
    whereClause.date = { gte: filter.startDate, lte: filter.endDate }
  }
  if (filter?.employeeId) {
    whereClause.employeeId = filter.employeeId
  }
  
  return prisma.production.findMany({
    where: whereClause,
    include: { employee: true, loom: true, product: true },
    orderBy: { date: 'desc' }
  })
}

// Advances & Payments
export async function addAdvance(data: { date: Date, employeeId: number, amount: number, note?: string }) {
  const result = await prisma.advance.create({ data })
  revalidatePath('/payments')
  return result
}

export async function addPayment(data: { date: Date, employeeId: number, amount: number, bonusAdded: number, note?: string, grey?: string, pattern?: string, majuri?: string }) {
  const result = await prisma.payment.create({ data })
  revalidatePath('/payments')
  return result
}

export async function getEmployeeBalance(employeeId: number) {
  const productions = await prisma.production.findMany({ where: { employeeId } })
  const advances = await prisma.advance.findMany({ where: { employeeId } })
  const payments = await prisma.payment.findMany({ where: { employeeId } })
  
  const totalWages = productions.reduce((acc, p) => acc + p.wage, 0)
  const totalAdvances = advances.reduce((acc, a) => acc + a.amount, 0)
  const totalPayments = payments.reduce((acc, p) => acc + p.amount, 0)
  const totalBonusAdded = payments.reduce((acc, p) => acc + p.bonusAdded, 0)
  
  // Pending Balance = (Wages + Bonus) - Advances - Payments
  const balance = (totalWages + totalBonusAdded) - (totalAdvances + totalPayments)
  
  return { totalWages, totalAdvances, totalPayments, totalBonusAdded, balance }
}
