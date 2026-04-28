import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart2, 
  Map as MapIcon, 
  TrendingUp, 
  AlertCircle, 
  ChevronLeft,
  Info,
  Sparkles
} from 'lucide-react';
import { cn } from '../../lib/utils';
import GamifiedMapScreen from './GamifiedMapScreen';

interface AnalyticsScreenProps {
  onBack: () => void;
}

export default function AnalyticsScreen({ onBack }: AnalyticsScreenProps) {
  const heatZones = useMemo(() => [
    { id: 'z1', x: 200, y: 150, radius: 180, color: 'rgba(239, 68, 68, 0.4)', level: 'High', label: 'Downtown Hub' },
    { id: 'z2', x: -250, y: -100, radius: 150, color: 'rgba(234, 179, 8, 0.4)', level: 'Medium', label: 'West Suburbs' },
    { id: 'z3', x: 50, y: -350, radius: 200, color: 'rgba(34, 197, 94, 0.4)', level: 'Low', label: 'Green Park' }
  ], []);

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col font-sans">
      {/* Tactical Header */}
      <header className="px-6 py-4 flex items-center justify-between sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <button 
            aria-label="Back to dashboard"
            onClick={onBack} 
            className="p-2 hover:bg-slate-800 rounded-xl transition-colors text-slate-400"
          >
             <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-sm font-black text-white uppercase tracking-widest leading-none">AI Hunger Demand Map</h1>
            <p className="text-[10px] font-bold text-blue-500 uppercase tracking-tight mt-1">Predictive Deployment Visualizer</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
           <Sparkles className="w-3 h-3 text-indigo-400" />
           <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">AI Prediction Live</span>
        </div>
      </header>

      <main className="flex-1 relative overflow-hidden flex">
        {/* The Map Engine with Heat Zones */}
        <div className="flex-1 relative">
           <GamifiedMapScreen 
             showUI={false} 
             waypoints={[]} 
            />
           
           {/* Heat Zone Overlay */}
           <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <svg 
                aria-label="AI hunger demand heatmap with high, medium, and low zones"
                className="w-full h-full" 
                style={{ overflow: 'visible' }}
              >
                 {heatZones.map(zone => (
                   <motion.g key={zone.id}>
                      <circle 
                        cx={zone.x} 
                        cy={zone.y} 
                        r={zone.radius} 
                        fill={zone.color} 
                        className="animate-pulse"
                      />
                      <circle 
                        cx={zone.x} 
                        cy={zone.y} 
                        r={zone.radius / 2} 
                        fill={zone.color} 
                      />
                   </motion.g>
                 ))}
              </svg>
           </div>
        </div>

        {/* Insights Side Panel */}
        <div className="w-80 bg-slate-900/90 backdrop-blur-xl border-l border-slate-800 p-6 space-y-6 overflow-y-auto hidden lg:block scrollbar-hide">
           <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <AlertCircle className="w-4 h-4 text-red-500" /> Critical Insights
              </h3>
              
              <div className="p-5 bg-red-500/5 rounded-3xl border border-red-500/10 space-y-3">
                 <p className="text-sm font-bold text-red-400 leading-tight">High demand in Downtown Hub</p>
                 <p className="text-[11px] font-medium text-slate-400 leading-relaxed italic">
                   "Predictive analysis shows a 45% spike in uncollected food volume for the next 2 hours in this sector."
                 </p>
                 <div className="pt-2">
                    <button className="w-full py-2.5 bg-red-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-500/20">
                       Deploy to Sector
                    </button>
                 </div>
              </div>

              <div className="p-5 bg-slate-800/50 rounded-3xl border border-slate-800 space-y-4">
                 <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Heat Legend</h4>
                 <div className="space-y-3">
                    <LegendItem color="bg-red-500" label="High Demand" count="12+ Active" />
                    <LegendItem color="bg-yellow-500" label="Moderate" count="5-11 Active" />
                    <LegendItem color="bg-green-500" label="Low / Stable" count="0-4 Active" />
                 </div>
              </div>
           </div>

           <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <TrendingUp className="w-4 h-4 text-blue-500" /> Forecast Trend
              </h3>
              <div className="bg-slate-800/50 p-5 rounded-3xl border border-slate-800 text-center space-y-2">
                 <p className="text-2xl font-black text-white">+22%</p>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expected rescue volume (vs yesterday)</p>
              </div>
           </div>
        </div>

        {/* Mobile Insight Button */}
        <div className="absolute bottom-10 left-6 right-6 lg:hidden z-50">
            <div className="bg-slate-900/80 backdrop-blur-md p-4 rounded-[2rem] border border-slate-800 shadow-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs font-black text-white uppercase leading-none">High demand Sector</p>
                        <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tight">Focus: Downtown Hub</p>
                    </div>
                </div>
                <button className="bg-indigo-600 p-3 rounded-xl text-white">
                    <Info className="w-5 h-5" />
                </button>
            </div>
        </div>
      </main>
    </div>
  );
}

function LegendItem({ color, label, count }: { color: string; label: string; count: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
       <div className="flex items-center gap-3">
          <div className={cn("w-2.5 h-2.5 rounded-full shrink-0", color)} />
          <span className="text-[11px] font-bold text-slate-300 tracking-tight">{label}</span>
       </div>
       <span className="text-[9px] font-black text-slate-500 uppercase">{count}</span>
    </div>
  );
}
