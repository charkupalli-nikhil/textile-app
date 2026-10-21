import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { Download, LayoutDashboard, CalendarDays, Wallet, SlidersHorizontal, FileSpreadsheet } from "lucide-react";


export const metadata: Metadata = {
  title: "Textile Manager Pro - Weekly Wages & Production Master",
  description: "Comprehensive Loom Operations, Weekly Wages, and Employee Averages Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`font-sans bg-slate-900 text-slate-800 antialiased`}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className="w-64 bg-slate-950 text-white flex flex-col shadow-2xl border-r border-slate-800/80 shrink-0">
            <div className="p-5 border-b border-slate-800/80 bg-slate-950/60">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white font-black text-lg">
                  T
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-cyan-300 tracking-tight">
                    TextilePro
                  </h1>
                  <p className="text-[10px] text-cyan-400/90 font-semibold uppercase tracking-wider">Enterprise Weaving</p>
                </div>
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1.5">
              <SidebarLink href="/" icon={<FileSpreadsheet size={19} />} label="Weekly Report" badge="Main" />
              <SidebarLink href="/production" icon={<CalendarDays size={19} />} label="Daily Production" />
              <SidebarLink href="/payments" icon={<Wallet size={19} />} label="Payments & Adv" />
              <div className="pt-4 pb-1">
                <p className="px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Configuration</p>
              </div>
              <SidebarLink href="/management" icon={<SlidersHorizontal size={19} />} label="Management" />
            </nav>
            <div className="p-3.5 border-t border-slate-800/80 bg-slate-950/80 text-[11px] text-slate-400 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="font-medium text-slate-300">Live Excel Sync</span>
              </div>
              <span className="text-slate-500">v2.4</span>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-950">
            <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative">
              <div className="relative z-10 max-w-[1750px] mx-auto">
                {children}
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

function SidebarLink({ href, icon, label, badge }: { href: string; icon: React.ReactNode; label: string; badge?: string }) {
  return (
    <Link 
      href={href} 
      className="flex items-center justify-between px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all duration-200 group"
    >
      <div className="flex items-center space-x-3">
        <div className="text-slate-400 group-hover:text-cyan-400 transition-colors">
          {icon}
        </div>
        <span className="font-medium text-sm">{label}</span>
      </div>
      {badge && (
        <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          {badge}
        </span>
      )}
    </Link>
  );
}
