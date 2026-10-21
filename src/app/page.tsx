import { getAvailableWeeks, getWeeklyReport } from '@/lib/excelWeeklyService';
import WeeklyDashboard from './components/WeeklyDashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const availableWeeks = getAvailableWeeks();
  const initialReport = getWeeklyReport('25.08.26') || (availableWeeks[0] ? getWeeklyReport(availableWeeks[0].sheetName) : null);

  if (!initialReport) {
    return (
      <div className="p-12 text-center text-slate-400 bg-slate-900 border border-slate-800 rounded-2xl">
        <h2 className="text-xl font-bold text-white mb-2">Weekly Report Data Unavailable</h2>
        <p>Unable to locate or parse the Excel file wages 26-27.xlsx.</p>
      </div>
    );
  }

  return (
    <WeeklyDashboard 
      initialReport={initialReport} 
      availableWeeks={availableWeeks} 
    />
  );
}
