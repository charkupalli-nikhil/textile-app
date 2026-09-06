import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { LayoutDashboard, Users, Scissors, Package, DollarSign, CalendarDays, Wallet } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Textile Manager Pro",
  description: "Premium Wage and Production Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-slate-800 antialiased`}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
            <div className="p-6 border-b border-slate-800">
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-300">
                TextileManager
              </h1>
              <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Pro Edition</p>
            </div>
            <nav className="flex-1 overflow-y-auto p-4 space-y-2">
              <SidebarLink href="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
              <SidebarLink href="/production" icon={<CalendarDays size={20} />} label="Production Entry" />
              <SidebarLink href="/payments" icon={<Wallet size={20} />} label="Payments & Advances" />
              <div className="pt-4 pb-2">
                <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Management</p>
              </div>
              <SidebarLink href="/employees" icon={<Users size={20} />} label="Employees" />
              <SidebarLink href="/looms" icon={<Scissors size={20} />} label="Looms" />
              <SidebarLink href="/products" icon={<Package size={20} />} label="Products" />
              <SidebarLink href="/rates" icon={<DollarSign size={20} />} label="Wage Rates" />
            </nav>
            <div className="p-4 border-t border-slate-800 text-xs text-slate-500 text-center">
              &copy; {new Date().getFullYear()} Textile Manager
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50/50">
            <header className="h-16 bg-white shadow-sm flex items-center justify-end px-8 z-10">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                  A
                </div>
                <span className="font-medium text-slate-700 text-sm">Admin</span>
              </div>
            </header>
            <div className="flex-1 overflow-auto p-8 relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none"></div>
              <div className="relative z-10 max-w-7xl mx-auto">
                {children}
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}

function SidebarLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link 
      href={href} 
      className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-200 group"
    >
      <div className="text-slate-400 group-hover:text-teal-400 transition-colors">
        {icon}
      </div>
      <span className="font-medium">{label}</span>
    </Link>
  );
}
