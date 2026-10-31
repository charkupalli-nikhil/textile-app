'use client'

import Link from 'next/link';
import { Download, Monitor, CheckCircle, ShieldCheck, HardDrive, Sparkles, ArrowLeft, ExternalLink } from 'lucide-react';

export default function DownloadPage() {
  const GITHUB_RELEASE_DOWNLOAD_URL = 'https://github.com/charkupalli-nikhil/textile-app/releases/latest';
  const GOOGLE_DRIVE_INSTALLER_URL = 'https://drive.google.com/file/d/1CNVaEJ1Wgs3XkRXqlAP3IecvMN2Omdbc/view?usp=sharing';
  const DIRECT_DOWNLOAD_URL = 'https://drive.google.com/uc?export=download&id=1CNVaEJ1Wgs3XkRXqlAP3IecvMN2Omdbc';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 flex flex-col justify-between">
      <div className="max-w-5xl mx-auto w-full">
        {/* Navigation & Status Header */}
        <div className="flex items-center justify-between pb-8 border-b border-slate-800/80 mb-10">
          <Link href="/" className="flex items-center space-x-2 text-cyan-400 hover:text-cyan-300 font-medium text-sm transition-colors">
            <ArrowLeft size={16} />
            <span>Back to Live Dashboard</span>
          </Link>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Production Ready v0.1.1
          </span>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium mb-6">
            <Sparkles size={14} /> Official Native Windows Desktop Application
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-5">
            Textile Manager <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400">Pro for Windows</span>
          </h1>
          <p className="text-slate-400 text-base md:text-lg leading-relaxed">
            Designed exclusively for factory owners and weaving supervisors. Run 100% offline with zero browser dependencies, instant Excel synchronization, and high-density weekly dashboards.
          </p>
        </div>

        {/* Download Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {/* Card 1: Windows Setup Installer */}
          <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-cyan-500/40 p-8 shadow-2xl shadow-cyan-950/30 flex flex-col justify-between">
            <div className="absolute -top-3.5 right-6 px-3 py-0.5 rounded-full bg-cyan-500 text-slate-950 text-xs font-bold uppercase tracking-wider">
              Recommended
            </div>
            <div>
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5">
                <Monitor size={26} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Windows Setup Installer</h2>
              <p className="text-slate-400 text-sm mb-6">
                Full installation wizard. Adds desktop shortcut, Start Menu entry, and local offline server engine.
              </p>
              
              <ul className="space-y-2.5 text-xs text-slate-300 mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-cyan-400 shrink-0" />
                  <span>Desktop Shortcut & Start Menu entry</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-cyan-400 shrink-0" />
                  <span>Integrated local offline Excel engine</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-cyan-400 shrink-0" />
                  <span>Windows 10 / 11 64-bit compatible</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <a 
                href={GITHUB_RELEASE_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
              >
                <Download size={18} />
                <span>Download Official Setup v0.1.1 (.exe)</span>
              </a>
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>File: Textile Manager Pro Setup 0.1.1.exe</span>
                <span>Production Installer</span>
              </div>
            </div>
          </div>

          {/* Card 2: Portable Edition */}
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-8 flex flex-col justify-between hover:border-slate-700 transition-all">
            <div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-5">
                <HardDrive size={26} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Fast Direct Download</h2>
              <p className="text-slate-400 text-sm mb-6">
                Direct Google Drive cloud download for instant high-speed retrieval by factory staff and owner.
              </p>
              
              <ul className="space-y-2.5 text-xs text-slate-300 mb-8">
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-indigo-400 shrink-0" />
                  <span>High-speed Google Cloud hosting</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-indigo-400 shrink-0" />
                  <span>No account login required</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={15} className="text-indigo-400 shrink-0" />
                  <span>Verified clean binary build</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <a 
                href={DIRECT_DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 active:scale-95 transition-all"
              >
                <ExternalLink size={18} />
                <span>Direct One-Click Download</span>
              </a>
              <p className="text-[11px] text-center text-slate-500">Instant start via Google Drive CDN</p>
            </div>
          </div>
        </div>

        {/* 3-Step Setup Instructions */}
        <div className="rounded-2xl bg-slate-900/40 border border-slate-800/80 p-8 mb-12">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
            <ShieldCheck className="text-cyan-400" size={20} />
            Simple 3-Step Setup for Owner
          </h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-xs shrink-0 border border-cyan-500/30">1</div>
              <div>
                <h4 className="font-semibold text-sm text-slate-200 mb-1">Download Setup</h4>
                <p className="text-xs text-slate-400 leading-relaxed">Click Download above to get the latest Windows setup installer package.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-xs shrink-0 border border-cyan-500/30">2</div>
              <div>
                <h4 className="font-semibold text-sm text-slate-200 mb-1">Run Setup</h4>
                <p className="text-xs text-slate-400 leading-relaxed">Double-click the .exe file. It installs automatically and puts a shortcut on your desktop.</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-full bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center text-xs shrink-0 border border-cyan-500/30">3</div>
              <div>
                <h4 className="font-semibold text-sm text-slate-200 mb-1">Launch Offline</h4>
                <p className="text-xs text-slate-400 leading-relaxed">Double-click the desktop shortcut. It opens immediately with all historical ledger data loaded.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center text-xs text-slate-500 py-4 border-t border-slate-900">
        Textile Manager Pro &copy; 2026. Enterprise Weaving & Wages Management System.
      </footer>
    </div>
  );
}
