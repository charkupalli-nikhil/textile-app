import path from 'path';
import fs from 'fs';
import * as xlsxModule from 'xlsx';

const xlsx: any = (xlsxModule as any).read 
  ? xlsxModule 
  : ((xlsxModule as any).default?.read ? (xlsxModule as any).default : require('xlsx'));

export interface DailyProduction {
  cuts: number;
  kg: number;
  pieces: number;
}

export interface LoomRow {
  row: number;
  loom: string;
  employee: string;
  isFirstRowForEmployee: boolean;
  bonus: number | null;
  advance: number | null;
  netWages: number | null;
  size: string;
  sizeCategory: string;
  piecesPerSet: number;
  tue: DailyProduction;
  thu: DailyProduction;
  fri: DailyProduction;
  sat: DailyProduction;
  sun: DailyProduction;
  mon: DailyProduction;
  totalCuts: number;
  totalPieces: number;
  totalKgs: number;
  ratePerSet: number;
  ratePerPiece: number;
  loomWage: number;
  average: number;
}

export interface EmployeeSummary {
  name: string;
  looms: string[];
  totalCuts: number;
  totalPieces: number;
  totalKgs: number;
  average: number; // kg per single piece
  grossWages: number;
  bonus: number;
  advance: number;
  netWages: number;
}

export interface QualitySummary {
  category: string;
  loomCount: number;
  totalPieces: number;
  totalKgs: number;
  average: number;
}

export interface FabricValuation {
  patternKgs: number;
  patternRate: number;
  patternAmount: number;
  greyKgs: number;
  greyRate: number;
  greyAmount: number;
  totalAmount: number;
}

export interface ExpenseItem {
  label: string;
  amount: number;
}

export interface WeeklyExpenses {
  receiver: number;
  payouts: ExpenseItem[];
  totalPayouts: number;
  remaining: number;
}

export interface DayTotal {
  cuts: number;
  kg: number;
  pieces: number;
}

export interface WeekTotals {
  activeLooms: number;
  totalCuts: number;
  totalPieces: number;
  totalKgs: number;
  tue: DayTotal;
  thu: DayTotal;
  fri: DayTotal;
  sat: DayTotal;
  sun: DayTotal;
  mon: DayTotal;
  totalLoomWages: number;
  totalBonus: number;
  totalAdvance: number;
  totalNetWages: number;
  factoryAverage: number;
}

export interface WeeklyReport {
  sheetName: string;
  dateLabel: string;
  dateTimestamp: number;
  loomRows: LoomRow[];
  employeeSummaries: EmployeeSummary[];
  qualitySummaries: QualitySummary[];
  fabricValuation: FabricValuation;
  expenses: WeeklyExpenses;
  totals: WeekTotals;
}

export interface WeekMeta {
  sheetName: string;
  dateLabel: string;
  dateTimestamp: number;
  totalPieces: number;
  totalKgs: number;
  totalNetWages: number;
  activeLooms: number;
}

function getWorkbook(): any {
  const resourcesPath = (process as any).resourcesPath;
  const primary = resourcesPath && fs.existsSync(path.join(resourcesPath, 'wages 26-27.xlsx'))
    ? path.join(resourcesPath, 'wages 26-27.xlsx')
    : path.resolve(process.cwd(), 'wages 26-27.xlsx');
  const fallback = resourcesPath && fs.existsSync(path.join(resourcesPath, 'wages 26-27.backup.xlsx'))
    ? path.join(resourcesPath, 'wages 26-27.backup.xlsx')
    : path.resolve(process.cwd(), 'wages 26-27.backup.xlsx');
  const target = fs.existsSync(primary) ? primary : fallback;
  try {
    const buf = fs.readFileSync(target);
    return xlsx.read(buf, { type: 'buffer', cellFormula: true, cellStyles: true });
  } catch (err) {
    if (fs.existsSync(fallback)) {
      const buf = fs.readFileSync(fallback);
      return xlsx.read(buf, { type: 'buffer', cellFormula: true, cellStyles: true });
    }
    throw err;
  }
}

export function parseDateFromSheetName(name: string): { date: Date; label: string } {
  const match = name.match(/(\d{1,2})\.(\d{1,2})\.(\d{2,4})/);
  if (!match) {
    return { date: new Date(), label: name };
  }
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  let year = parseInt(match[3], 10);
  if (year < 100) year += 2000;
  const date = new Date(year, month - 1, day);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const label = `${day.toString().padStart(2, '0')} ${monthNames[month - 1]} ${year}`;
  return { date, label };
}

export function getAvailableWeeks(): WeekMeta[] {
  let wb: any;
  try {
    wb = getWorkbook();
  } catch (e) {
    return [];
  }
  if (!wb) return [];
  const weeks: WeekMeta[] = [];

  for (const name of wb.SheetNames) {
    if (name === 'Sheet1') continue;
    const s = wb.Sheets[name];
    if (!s || !s['!ref']) continue;

    const { date, label } = parseDateFromSheetName(name);
    let totalPieces = 0;
    let totalKgs = 0;
    let activeLooms = 0;
    let totalNetWages = 0;

    for (let r = 2; r <= 28; r++) {
      const loom = s['A' + r]?.v;
      if (loom === undefined || loom === null || loom === '') continue;
      const cuts = typeof s['S' + r]?.v === 'number' ? s['S' + r].v : (parseFloat(s['S' + r]?.v) || 0);
      const kgs = typeof s['T' + r]?.v === 'number' ? s['T' + r].v : (parseFloat(s['T' + r]?.v) || 0);
      const sizeStr = s['F' + r]?.v ? String(s['F' + r].v).trim() : '';
      let pcsPerSet = 1;
      const parts = sizeStr.split(/[\s-]+/);
      if (parts.length >= 2 && !isNaN(Number(parts[1]))) {
        pcsPerSet = Number(parts[1]);
      }
      if (cuts > 0 || kgs > 0) activeLooms++;
      totalPieces += cuts * pcsPerSet;
      totalKgs += kgs;
      const net = typeof s['E' + r]?.v === 'number' ? s['E' + r].v : (parseFloat(s['E' + r]?.v) || 0);
      totalNetWages += net;
    }

    weeks.push({
      sheetName: name,
      dateLabel: label,
      dateTimestamp: date.getTime(),
      totalPieces,
      totalKgs,
      totalNetWages,
      activeLooms
    });
  }

  weeks.sort((a, b) => b.dateTimestamp - a.dateTimestamp);
  return weeks;
}

export function getWeeklyReport(targetSheetName?: string): WeeklyReport | null {
  let wb: any;
  try {
    wb = getWorkbook();
  } catch (e) {
    return null;
  }
  if (!wb) return null;
  const validSheets = wb.SheetNames.filter((n: string) => n !== 'Sheet1');
  if (validSheets.length === 0) return null;

  const sheetName = targetSheetName && wb.SheetNames.includes(targetSheetName)
    ? targetSheetName
    : (validSheets.includes('25.08.26') ? '25.08.26' : validSheets[validSheets.length - 1]);

  const s = wb.Sheets[sheetName];
  if (!s || !s['!ref']) return null;

  const { date, label: dateLabel } = parseDateFromSheetName(sheetName);

  const employeeNamesByRow: { [row: number]: string } = {};
  for (let r = 2; r <= 28; r++) {
    const raw = s['B' + r]?.v;
    if (raw && String(raw).trim()) {
      employeeNamesByRow[r] = String(raw).trim();
    }
  }

  // Pre-fill paired operators
  if (!employeeNamesByRow[8] && employeeNamesByRow[9]) {
    employeeNamesByRow[8] = employeeNamesByRow[9];
  }
  if (!employeeNamesByRow[14] && employeeNamesByRow[15]) {
    employeeNamesByRow[14] = employeeNamesByRow[15];
  }
  if (employeeNamesByRow[20]) {
    if (!employeeNamesByRow[21]) employeeNamesByRow[21] = employeeNamesByRow[20];
    if (!employeeNamesByRow[22]) employeeNamesByRow[22] = employeeNamesByRow[20];
  }

  const loomRows: LoomRow[] = [];
  const seenEmployeesInWeek = new Set<string>();

  for (let r = 2; r <= 28; r++) {
    const loomVal = s['A' + r]?.v;
    if (loomVal === undefined || loomVal === null || loomVal === '') continue;
    const loomNum = String(loomVal).trim();
    if (!loomNum) continue;

    const empName = employeeNamesByRow[r] || '-';
    const isFirstRowForEmployee = empName !== '-' && !seenEmployeesInWeek.has(empName);
    if (empName !== '-') seenEmployeesInWeek.add(empName);

    const bonusRaw = s['C' + r]?.v;
    const advRaw = s['D' + r]?.v;
    const wagesRaw = s['E' + r]?.v;

    const sizeRaw = s['F' + r]?.v ? String(s['F' + r].v).trim() : '';
    let sizeCategory = sizeRaw;
    let piecesPerSet = 1;
    if (sizeRaw) {
      const parts = sizeRaw.split(/[\s-]+/);
      if (parts.length >= 2 && !isNaN(Number(parts[1]))) {
        sizeCategory = parts[0];
        piecesPerSet = Number(parts[1]);
      } else if (parts.length === 1 && !isNaN(Number(parts[0]))) {
        sizeCategory = parts[0];
      }
    }

    const getVal = (col: string): number => {
      const v = s[col + r]?.v;
      return typeof v === 'number' ? v : (parseFloat(v) || 0);
    };

    const makeDaily = (cutCol: string, kgCol: string): DailyProduction => {
      const cuts = getVal(cutCol);
      const kg = getVal(kgCol);
      return { cuts, kg, pieces: cuts * piecesPerSet };
    };

    const tue = makeDaily('G', 'H');
    const thu = makeDaily('I', 'J');
    const fri = makeDaily('K', 'L');
    const sat = makeDaily('M', 'N');
    const sun = makeDaily('O', 'P');
    const mon = makeDaily('Q', 'R');

    const totalCuts = getVal('S');
    const totalKgs = getVal('T');
    const loomWage = getVal('U');
    const totalPieces = totalCuts * piecesPerSet;
    const average = totalPieces > 0 ? (totalKgs / totalPieces) : 0;
    const ratePerSet = totalCuts > 0 ? (loomWage / totalCuts) : 0;
    const ratePerPiece = totalPieces > 0 ? (loomWage / totalPieces) : (ratePerSet / piecesPerSet);

    loomRows.push({
      row: r,
      loom: loomNum,
      employee: empName,
      isFirstRowForEmployee,
      bonus: bonusRaw !== undefined ? Number(bonusRaw) : null,
      advance: advRaw !== undefined ? Number(advRaw) : null,
      netWages: wagesRaw !== undefined ? Number(wagesRaw) : null,
      size: sizeRaw,
      sizeCategory,
      piecesPerSet,
      tue,
      thu,
      fri,
      sat,
      sun,
      mon,
      totalCuts,
      totalPieces,
      totalKgs,
      ratePerSet,
      ratePerPiece,
      loomWage,
      average
    });
  }

  const empMap: { [name: string]: EmployeeSummary } = {};
  for (const row of loomRows) {
    if (!row.employee || row.employee === '-') continue;
    if (!empMap[row.employee]) {
      empMap[row.employee] = {
        name: row.employee,
        looms: [],
        totalCuts: 0,
        totalPieces: 0,
        totalKgs: 0,
        average: 0,
        grossWages: 0,
        bonus: 0,
        advance: 0,
        netWages: 0
      };
    }
    const emp = empMap[row.employee];
    emp.looms.push(row.loom);
    emp.totalCuts += row.totalCuts;
    emp.totalPieces += row.totalPieces;
    emp.totalKgs += row.totalKgs;
    emp.grossWages += row.loomWage;
    if (row.bonus !== null) emp.bonus += row.bonus;
    if (row.advance !== null) emp.advance += row.advance;
    if (row.netWages !== null) emp.netWages += row.netWages;
  }

  const employeeSummaries = Object.values(empMap).map(e => ({
    ...e,
    average: e.totalPieces > 0 ? (e.totalKgs / e.totalPieces) : 0
  }));

  const qualitySummaries: QualitySummary[] = [];
  for (let r = 26; r <= 29; r++) {
    const cat = s['Y' + r]?.v;
    if (cat && String(cat).trim()) {
      const loomCount = Number(s['X' + r]?.v) || 0;
      const totalPieces = Number(s['Z' + r]?.v) || 0;
      const totalKgs = Number(s['AA' + r]?.v) || 0;
      const average = totalPieces > 0 ? (totalKgs / totalPieces) : (Number(s['AB' + r]?.v) || 0);
      qualitySummaries.push({
        category: String(cat).trim(),
        loomCount,
        totalPieces,
        totalKgs,
        average
      });
    }
  }

  const patternKgs = Number(s['T32']?.v) || 0;
  const patternRate = Number(s['U32']?.v) || 48;
  const patternAmount = Number(s['V32']?.v) || (patternKgs * patternRate);
  const greyKgs = Number(s['T33']?.v) || 0;
  const greyRate = Number(s['U33']?.v) || 42;
  const greyAmount = Number(s['V33']?.v) || (greyKgs * greyRate);
  const fabricValuation: FabricValuation = {
    patternKgs,
    patternRate,
    patternAmount,
    greyKgs,
    greyRate,
    greyAmount,
    totalAmount: patternAmount + greyAmount
  };

  const payouts: ExpenseItem[] = [];
  for (let r = 25; r <= 39; r++) {
    const label = s['AC' + r]?.v;
    const amount = Number(s['AD' + r]?.v);
    if (label && !isNaN(amount) && amount > 0) {
      payouts.push({ label: String(label).trim(), amount });
    }
  }
  const receiver = Number(s['AD41']?.v) || 0;
  const totalPayouts = Number(s['AD40']?.v) || payouts.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Number(s['AD42']?.v) || (receiver - totalPayouts);
  const expenses: WeeklyExpenses = {
    receiver,
    payouts,
    totalPayouts,
    remaining
  };

  const daySum = (key: 'tue' | 'thu' | 'fri' | 'sat' | 'sun' | 'mon'): DayTotal => {
    let cuts = 0, kg = 0, pieces = 0;
    for (const r of loomRows) {
      cuts += r[key].cuts;
      kg += r[key].kg;
      pieces += r[key].pieces;
    }
    return { cuts, kg, pieces };
  };

  const activeLooms = loomRows.filter(r => r.totalCuts > 0 || r.totalKgs > 0).length;
  const totalCuts = loomRows.reduce((sum, r) => sum + r.totalCuts, 0);
  const totalPieces = loomRows.reduce((sum, r) => sum + r.totalPieces, 0);
  const totalKgs = loomRows.reduce((sum, r) => sum + r.totalKgs, 0);
  const totalLoomWages = loomRows.reduce((sum, r) => sum + r.loomWage, 0);
  const totalBonus = Number(s['C29']?.v) || employeeSummaries.reduce((sum, e) => sum + e.bonus, 0);
  const totalAdvance = Number(s['D29']?.v) || employeeSummaries.reduce((sum, e) => sum + e.advance, 0);
  const totalNetWages = Number(s['E29']?.v) || employeeSummaries.reduce((sum, e) => sum + e.netWages, 0);
  const factoryAverage = totalPieces > 0 ? (totalKgs / totalPieces) : 0;

  const totals: WeekTotals = {
    activeLooms,
    totalCuts,
    totalPieces,
    totalKgs,
    tue: daySum('tue'),
    thu: daySum('thu'),
    fri: daySum('fri'),
    sat: daySum('sat'),
    sun: daySum('sun'),
    mon: daySum('mon'),
    totalLoomWages,
    totalBonus,
    totalAdvance,
    totalNetWages,
    factoryAverage
  };

  return {
    sheetName,
    dateLabel,
    dateTimestamp: date.getTime(),
    loomRows,
    employeeSummaries,
    qualitySummaries,
    fabricValuation,
    expenses,
    totals
  };
}
