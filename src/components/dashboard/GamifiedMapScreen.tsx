import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'motion/react';
import { 
  Layers, 
  Plus, 
  Minus, 
  Navigation, 
  MapPin, 
  Scan,
  Zap,
  MousePointer2
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface MapItem {
  id: string;
  x: number;
  y: number;
  type: 'building' | 'road' | 'grid';
}

interface Waypoint {
  id: string;
  x: number;
  y: number;
  label: string;
  type: 'hero' | 'mission' | 'nearby_hero';
}

interface GamifiedMapScreenProps {
  onBack?: () => void;
  mission?: {
    id: string;
    restaurant: string;
    x: number;
    y: number;
  };
  waypoints?: Waypoint[];
  optimizedRoute?: string;
  showUI?: boolean;
}

export default function GamifiedMapScreen({ 
  onBack, 
  mission, 
  waypoints = [], 
  optimizedRoute, 
  showUI = true 
}: GamifiedMapScreenProps) {
  const [layers, setLayers] = useState({
    grid: true,
    buildings: true,
    roads: true,
  });

  const [scale, setScale] = useState(1);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartDist = useRef<number>(0);
  const lastScale = useRef<number>(1);
  
  const [isRouteHovered, setIsRouteHovered] = useState(false);

  // Monitor dark mode class on document
  useEffect(() => {
    const checkDark = () => setIsDarkMode(document.documentElement.classList.contains('dark'));
    checkDark();
    
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Map positioning using motion values for smooth dragging
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Simulation of buildings and roads
  const buildings = useMemo(() => [
    { id: 'b1', x: 100, y: 150, w: 120, h: 80 },
    { id: 'b2', x: -200, y: -50, w: 80, h: 120 },
    { id: 'b3', x: 300, y: -200, w: 150, h: 100 },
    { id: 'b4', x: -150, y: 250, w: 100, h: 60 },
    { id: 'b5', x: 400, y: 300, w: 90, h: 110 },
    { id: 'b6', x: -400, y: -350, w: 140, h: 90 },
    { id: 'b7', x: 50, y: -450, w: 100, h: 120 },
  ], []);

  const roads = useMemo(() => [
    { id: 'r1', path: 'M -2000 0 L 2000 0' }, // Main horizontal
    { id: 'r2', path: 'M 0 -2000 L 0 2000' }, // Main vertical
    { id: 'r3', path: 'M -2000 300 L 2000 300' }, // North bypass
    { id: 'r4', path: 'M 400 -2000 L 400 2000' }, // East bypass
    { id: 'r5', path: 'M -2000 -300 L 2000 -300' }, // South bypass
  ], []);

  // Zoom handlers
  const zoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const zoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));

  // Touch zoom (Pinch)
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        touchStartDist.current = dist;
        lastScale.current = scale;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        const delta = dist / touchStartDist.current;
        const newScale = Math.min(Math.max(lastScale.current * delta, 0.5), 3);
        setScale(newScale);
      }
    };

    const container = containerRef.current;
    container?.addEventListener('touchstart', handleTouchStart, { passive: true });
    container?.addEventListener('touchmove', handleTouchMove, { passive: false });
    
    return () => {
      container?.removeEventListener('touchstart', handleTouchStart);
      container?.removeEventListener('touchmove', handleTouchMove);
    };
  }, [scale]);

  // Wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey) {
        e.preventDefault();
        if (e.deltaY < 0) zoomIn();
        else zoomOut();
      }
    };
    const container = containerRef.current;
    container?.addEventListener('wheel', handleWheel, { passive: false });
    return () => container?.removeEventListener('wheel', handleWheel);
  }, []);

  return (
    <div className="flex-1 relative bg-slate-900 dark:bg-slate-950 transition-colors duration-500 overflow-hidden cursor-crosshair select-none" ref={containerRef}>
      {/* Background Map Container */}
      <motion.div 
        drag
        dragElastic={0}
        dragTransition={{ power: 0, timeConstant: 0 }}
        style={{ x, y, scale }}
        className="absolute inset-0 flex items-center justify-center transition-transform duration-200"
      >
        {/* Layer 1: Grid */}
        {layers.grid && (
          <div className="absolute inset-[-2000px] pointer-events-none transition-opacity duration-300 opacity-20">
            <div className="w-full h-full" style={{ 
              backgroundImage: `radial-gradient(circle, ${isDarkMode ? '#1e293b' : '#334155'} 1px, transparent 1px)`, 
              backgroundSize: '40px 40px' 
            }} />
            <div className="absolute inset-0" style={{ 
              backgroundImage: `linear-gradient(to right, ${isDarkMode ? '#0f172a' : '#1e293b'} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? '#0f172a' : '#1e293b'} 1px, transparent 1px)`, 
              backgroundSize: '200px 200px' 
            }} />
          </div>
        )}

        {/* Layer 2: Roads */}
        {layers.roads && (
          <svg className="absolute inset-0 pointer-events-none transition-opacity duration-300 opacity-40" style={{ overflow: 'visible' }}>
            {roads.map(road => (
              <path 
                key={road.id} 
                d={road.path} 
                stroke={isDarkMode ? "#334155" : "#475569"} 
                strokeWidth="40" 
                strokeLinecap="round" 
                fill="none" 
              />
            ))}
            {roads.map(road => (
              <path 
                key={road.id + '-inner'} 
                d={road.path} 
                stroke={isDarkMode ? "#0f172a" : "#1e293b"} 
                strokeWidth="2" 
                strokeDasharray="10,20" 
                fill="none" 
              />
            ))}
            
            {/* Optimized Route for Hero */}
            {optimizedRoute && (
              <motion.path
                 d={optimizedRoute}
                 stroke={isRouteHovered ? (isDarkMode ? "#3b82f6" : "#60a5fa") : (isDarkMode ? "#1d4ed8" : "#3b82f6")}
                 strokeWidth={isRouteHovered ? "12" : "8"}
                 strokeLinecap="round"
                 fill="none"
                 strokeDasharray="1,20"
                 onMouseEnter={() => setIsRouteHovered(true)}
                 onMouseLeave={() => setIsRouteHovered(false)}
                 animate={{ strokeDashoffset: -40 }}
                 transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                 className="cursor-pointer pointer-events-auto"
                 aria-label="Optimized navigation route"
              />
            )}
          </svg>
        )}

        {/* Layer 3: Buildings */}
        {layers.buildings && (
          <div className="absolute inset-0 pointer-events-none transition-opacity duration-300">
            {buildings.map(b => (
              <div 
                key={b.id} 
                className="absolute bg-slate-800/80 dark:bg-slate-900/40 border border-slate-700/50 dark:border-slate-800/30 rounded-lg backdrop-blur-sm shadow-xl flex items-center justify-center transition-colors duration-500"
                style={{ 
                  left: b.x, 
                  top: b.y, 
                  width: b.w, 
                  height: b.h,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                <div className="w-full h-full bg-indigo-500/5 dark:bg-slate-400/5 rounded-lg border border-indigo-500/10 dark:border-slate-400/5 transition-colors duration-500" />
              </div>
            ))}
          </div>
        )}

        {/* Dynamic Waypoints (Heroes, etc) */}
        {waypoints.map(wp => (
          <motion.div 
            key={wp.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute z-30"
            style={{ left: wp.x, top: wp.y }}
          >
             {wp.type === 'hero' ? (
                <div className="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2">
                  <div className={cn(
                    "w-12 h-12 border-2 border-dashed rounded-full animate-[spin_10s_linear_infinite] transition-colors duration-500",
                    isDarkMode ? "border-blue-600/30" : "border-blue-500/50"
                  )} />
                  <div className={cn(
                    "absolute w-6 h-6 rounded-full border-4 shadow-xl flex items-center justify-center transition-all duration-500",
                    isDarkMode ? "bg-blue-700 border-slate-900" : "bg-blue-500 border-white"
                  )}>
                    <Navigation className="w-2.5 h-2.5 text-white rotate-45" />
                  </div>
                </div>
             ) : wp.type === 'nearby_hero' ? (
                <div className="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2 opacity-60 scale-75">
                   <div className={cn(
                     "w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-500",
                     isDarkMode ? "bg-slate-800 border-white/5" : "bg-slate-500/30 border-white/20"
                   )}>
                      <Navigation className={cn(
                        "w-3 h-3 rotate-45 transition-colors duration-500",
                        isDarkMode ? "text-slate-600" : "text-white/50"
                      )} />
                   </div>
                </div>
             ) : null}
          </motion.div>
        ))}

        {/* Mission Hotspot */}
        {mission && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute z-20"
            style={{ left: mission.x, top: mission.y }}
          >
            <div className="relative flex items-center justify-center">
              <div className={cn(
                "absolute -inset-8 rounded-full animate-ping transition-colors duration-500",
                isDarkMode ? "bg-red-900/10" : "bg-red-500/20"
              )} />
              <div className={cn(
                "absolute -inset-4 rounded-full animate-pulse transition-colors duration-500",
                isDarkMode ? "bg-red-900/20" : "bg-red-500/30"
              )} />
              <div className={cn(
                "w-12 h-12 rounded-2xl shadow-2xl flex items-center justify-center border-4 rotate-45 transform transition-all duration-500",
                isDarkMode 
                  ? "bg-red-700 shadow-red-950/40 border-slate-900 text-slate-100" 
                  : "bg-red-500 shadow-red-500/40 border-white text-white"
              )}>
                <MapPin className="-rotate-45 w-6 h-6" />
              </div>
              <div className={cn(
                "absolute top-full mt-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap transition-colors duration-500",
                isDarkMode ? "bg-slate-800 text-red-500" : "bg-red-600 text-white"
              )}>
                {mission.restaurant}
              </div>
            </div>
          </motion.div>
        )}

      </motion.div>

      {/* Mission HUD */}
      <div className="absolute top-24 left-6 right-6 z-40 pointer-events-none">
        <AnimatePresence>
          {mission && (
            <motion.div 
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              className="max-w-[240px] bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 backdrop-blur-xl shadow-2xl pointer-events-auto"
            >
              <div className="flex items-center gap-3 mb-4">
                 <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-red-500/20">
                    <MapPin className="w-4 h-4" />
                 </div>
                 <div>
                    <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Primary Mission</h2>
                    <p className="text-xs font-black text-slate-900 dark:text-white mt-0.5 uppercase tracking-tighter truncate">Current Target</p>
                 </div>
              </div>
              <div className="space-y-4">
                <div>
                   <h3 className="text-base font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{mission.restaurant}</h3>
                   <div className="flex items-center gap-2 mt-1">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Awaiting Hero</span>
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">X-Coord</p>
                      <p className="text-xs font-black text-slate-900 dark:text-white font-mono">{mission.x.toFixed(1)}</p>
                   </div>
                   <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Y-Coord</p>
                      <p className="text-xs font-black text-slate-900 dark:text-white font-mono">{mission.y.toFixed(1)}</p>
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tactical Layer Controls */}
      <div className="absolute right-6 top-32 z-40 space-y-3">
        <LayerButton 
          active={layers.grid} 
          onClick={() => setLayers(prev => ({ ...prev, grid: !prev.grid }))}
          icon={<Scan className="w-5 h-5" />}
          label="Telemetry"
        />
        <LayerButton 
          active={layers.buildings} 
          onClick={() => setLayers(prev => ({ ...prev, buildings: !prev.buildings }))}
          icon={<Layers className="w-5 h-5" />}
          label="Topography"
        />
        <LayerButton 
          active={layers.roads} 
          onClick={() => setLayers(prev => ({ ...prev, roads: !prev.roads }))}
          icon={<Zap className="w-5 h-5" />}
          label="Network"
        />
      </div>

      {/* Navigation Controls */}
      <div className="absolute right-6 bottom-32 z-40 flex flex-col gap-3">
        <button 
          onClick={zoomIn}
          aria-label="Zoom in"
          className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-2xl border border-slate-200 dark:border-slate-800 hover:scale-110 active:scale-90 transition-all text-slate-600 dark:text-slate-400 group"
        >
          <Plus className="w-6 h-6 group-hover:text-blue-500 transition-colors" />
        </button>
        <button 
          onClick={zoomOut}
          aria-label="Zoom out"
          className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-2xl border border-slate-200 dark:border-slate-800 hover:scale-110 active:scale-90 transition-all text-slate-600 dark:text-slate-400 group"
        >
          <Minus className="w-6 h-6 group-hover:text-blue-500 transition-colors" />
        </button>
      </div>

      {/* Map Hint */}
      <div 
        role="status"
        aria-live="polite"
        className="absolute left-1/2 bottom-8 -translate-x-1/2 z-40 bg-slate-900/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/5 flex items-center gap-2 pointer-events-none"
      >
         <MousePointer2 className="w-3 h-3 text-slate-400" />
         <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Drag to Pan • Pinch to Zoom</span>
      </div>
    </div>
  );
}

function LayerButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-12 h-12 flex items-center justify-center rounded-2xl border transition-all shadow-xl backdrop-blur-md group relative",
        active 
          ? "bg-blue-600 border-blue-500 text-white" 
          : "bg-slate-900/60 border-slate-800 text-slate-500 hover:text-slate-300"
      )}
    >
      {icon}
      <div className="absolute right-full mr-3 px-2 py-1 bg-slate-900 text-white text-[8px] font-black uppercase tracking-widest hidden group-hover:block whitespace-nowrap rounded border border-slate-800">
        {label}: {active ? 'ON' : 'OFF'}
      </div>
    </button>
  );
}
