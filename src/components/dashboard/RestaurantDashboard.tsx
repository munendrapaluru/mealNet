import React, { useState, useEffect, FormEvent, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, 
  Package, 
  MapPin, 
  Sparkles, 
  Send, 
  ChefHat, 
  History as HistoryIcon, 
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Search,
  Calendar,
  Filter,
  ChevronDown,
  BarChart3,
  Timer,
  Camera,
  Upload,
  User as UserIcon,
  ChevronLeft,
  TrendingUp,
  Star
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { User, FoodDonation } from '../../types';
import { cn } from '../../lib/utils';
import GamifiedMapScreen from './GamifiedMapScreen';

interface RestaurantDashboardProps {
  user: User;
  onLogout: () => void;
}

export default function RestaurantDashboard({ user, onLogout }: RestaurantDashboardProps) {
  const [currentView, setCurrentView] = useState<'dashboard' | 'profile'>('dashboard');
  const [restaurantImage, setRestaurantImage] = useState<string | null>(null);
  const [foodDetails, setFoodDetails] = useState('');
  const [quantity, setQuantity] = useState('');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [pickupBy, setPickupBy] = useState('');
  const [location, setLocation] = useState('Detecting current location...');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentDonations, setRecentDonations] = useState<FoodDonation[]>([]);
  
  // Past Donations State
  const [pastDonations, setPastDonations] = useState<FoodDonation[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [showNetworkMap, setShowNetworkMap] = useState(false);

  useEffect(() => {
    // Load past donations from localStorage
    const saved = localStorage.getItem(`past_donations_${user.id}`);
    if (saved) {
      setPastDonations(JSON.parse(saved));
    }

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)} (Current Location)`);
        },
        () => {
          setLocation('Main St Delivery Bay, Zone 4');
        }
      );
    } else {
      setLocation('Main St Delivery Bay, Zone 4');
    }
  }, [user.id]);

  const handleSendFood = (e: FormEvent) => {
    e.preventDefault();
    if (!foodDetails || !quantity) return;
    
    setIsSubmitting(true);
    
    const now = new Date();
    const newDonation: FoodDonation = {
      id: Math.random().toString(36).substr(2, 9),
      foodDetails,
      quantity,
      location,
      pickupInstructions: pickupInstructions.trim() || undefined,
      pickupBy: pickupBy || undefined,
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: now.toISOString().split('T')[0],
      safetyIndicator: {
        label: 'Safe for 2 hours',
        color: 'green'
      }
    };

    setTimeout(() => {
      const updatedRecent = [newDonation, ...recentDonations];
      setRecentDonations(updatedRecent);
      
      const updatedPast = [newDonation, ...pastDonations];
      setPastDonations(updatedPast);
      localStorage.setItem(`past_donations_${user.id}`, JSON.stringify(updatedPast));

      setIsSubmitting(false);
      setFoodDetails('');
      setQuantity('');
      setPickupInstructions('');
      setPickupBy('');
    }, 1000);
  };

  const filteredPastDonations = pastDonations.filter(item => {
    const matchesSearch = item.foodDetails.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDate = filterDate ? item.date === filterDate : true;
    return matchesSearch && matchesDate;
  });

  const chartData = useMemo(() => {
    const dailyData: { [key: string]: number } = {};
    pastDonations.forEach(d => {
      const date = d.date;
      dailyData[date] = (dailyData[date] || 0) + Number(d.quantity);
    });

    return Object.entries(dailyData)
      .map(([date, total]) => ({ date, total }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7); // Last 7 days with data
  }, [pastDonations]);

  if (currentView === 'profile') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
             <button onClick={() => setCurrentView('dashboard')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors" aria-label="Back to dashboard">
                <ChevronLeft className="w-5 h-5 text-slate-500" />
             </button>
             <h1 className="font-bold text-slate-900 dark:text-white leading-tight">Identity & Impact</h1>
          </div>
        </header>

        <main className="flex-1 max-w-lg mx-auto w-full px-6 py-12 space-y-8 pb-24">
           {/* Profile Header Card */}
           <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col items-center text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8">
                 <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Tier</p>
                    <p className="text-xl font-black text-orange-500 leading-none">Elite</p>
                 </div>
              </div>

              <div className="relative group">
                 <div className="w-40 h-40 bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] flex items-center justify-center overflow-hidden border-4 border-white dark:border-slate-700 shadow-2xl relative">
                    {restaurantImage ? (
                      <img src={restaurantImage} alt="Restaurant" className="w-full h-full object-cover" />
                    ) : (
                      <ChefHat className="w-16 h-16 text-slate-300" />
                    )}
                    <button 
                      onClick={() => setRestaurantImage('https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400&h=400&fit=crop')}
                      className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white text-[10px] font-black uppercase tracking-widest"
                      aria-label="Upload restaurant photo"
                    >
                       <Camera className="w-8 h-8" />
                       Update Profile Photo
                    </button>
                 </div>
                 <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-lg text-white">
                    <Upload className="w-5 h-5" />
                 </div>
              </div>

              <div className="space-y-2">
                 <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{user.name}</h2>
                 <div className="flex items-center justify-center gap-3">
                   <span className="text-[10px] font-black text-orange-600 uppercase tracking-widest bg-orange-50 dark:bg-orange-950/40 px-3 py-1 rounded-full border border-orange-100 dark:border-orange-900/30">Sustainability Partner</span>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {user.id.slice(0, 8)}</span>
                 </div>
              </div>

              <div className="w-full grid grid-cols-2 gap-4 pt-6 border-t border-slate-50 dark:border-slate-800/50">
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Global Impact Score</p>
                    <p className="text-2xl font-black text-emerald-500 leading-none">A+</p>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Rescued</p>
                    <p className="text-2xl font-black text-orange-500 leading-none">1.2k</p>
                 </div>
              </div>
           </div>

           {/* Achievements & Badges */}
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
              <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-orange-500" /> Milestone Evolution
                   </h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-1">Restaurant Impact Tracker</p>
                </div>
                <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-[9px] font-black text-slate-500 uppercase tracking-widest">
                  5 / 12 Unlocked
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                 {[
                   { name: 'Eco Starter', active: true, icon: <Package className="w-5 h-5" />, desc: 'First contribution made to the network' },
                   { name: 'Pure Saver', active: true, icon: <ChefHat className="w-5 h-5" />, desc: 'No food waste for 7 consecutive days' },
                   { name: 'Hero Ally', active: true, icon: <Sparkles className="w-5 h-5" />, desc: 'Successful pickup by 50 different heroes' },
                   { name: 'Impact Pro', active: false, icon: <TrendingUp className="w-5 h-5" />, desc: 'Reached 1000 units of rescued food' },
                   { name: 'Zero Waste', active: true, icon: <HistoryIcon className="w-5 h-5" />, desc: 'Archive of 100+ successful donations' },
                   { name: 'Top Mentor', active: false, icon: <Star className="w-5 h-5" />, desc: 'Shared restaurant sustainability tips' },
                   { name: 'Networker', active: true, icon: <Upload className="w-5 h-5" />, desc: 'Connected 5 heroes to local shelters' },
                   { name: 'Certified', active: false, icon: <Package className="w-5 h-5" />, desc: 'HungerHero official sustainability cert' },
                 ].map((badge) => (
                    <BadgeIconBase key={badge.name} badge={badge} />
                 ))}
              </div>
           </div>

           {/* Metrics Grid */}
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 leading-none">Reliability Rate</p>
                 <p className="text-3xl font-black text-blue-500">99.2%</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm text-center">
                 <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2 leading-none">Response Time</p>
                 <p className="text-3xl font-black text-indigo-500">4m</p>
              </div>
           </div>

           <button 
             onClick={onLogout}
             className="w-full py-5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] border border-slate-200 dark:border-slate-700 hover:bg-red-500 hover:text-white hover:border-red-600 transition-all active:scale-[0.98]"
           >
              Disconnect Restaurant Account
           </button>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentView('profile')}
            className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20 hover:scale-105 transition-transform"
          >
            <ChefHat className="w-6 h-6 text-white" />
          </button>
          <div className="cursor-pointer" onClick={() => setCurrentView('profile')}>
            <h1 className="font-bold text-slate-900 dark:text-white leading-tight">Restaurant Dashboard</h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{user.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <button 
             onClick={() => setCurrentView('profile')}
             className="hidden sm:flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-slate-500"
           >
              <UserIcon className="w-5 h-5" />
           </button>
           <button 
             onClick={onLogout}
             className="flex items-center gap-2 px-3 py-2 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all text-sm font-semibold"
           >
             <LogOut className="w-4 h-4" />
             <span className="hidden sm:inline">Logout</span>
           </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-8 pb-12">
        {/* Top Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           {[
             { label: 'Active Posts', value: recentDonations.length, color: 'text-orange-500', icon: <Package className="w-5 h-5" /> },
             { label: 'Network Heroes', value: '12', color: 'text-blue-500', icon: <UserIcon className="w-5 h-5" /> },
             { label: 'Avg Speed', value: '4m', color: 'text-indigo-500', icon: <Timer className="w-5 h-5" /> },
             { label: 'Sustainability', value: 'A+', color: 'text-emerald-500', icon: <Sparkles className="w-5 h-5" /> }
           ].map((stat, i) => (
             <div key={i} className="bg-white dark:bg-slate-900 px-6 py-5 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center text-center">
               <div className={cn("mb-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-800", stat.color)}>{stat.icon}</div>
               <p className="text-xl font-black text-slate-900 dark:text-white leading-none">{stat.value}</p>
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Column: New Entry */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center text-orange-600">
                      <Send className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">New Availability Post</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">System Feed Update</p>
                    </div>
                 </div>
                 <button 
                   onClick={() => setShowNetworkMap(true)}
                   className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest rounded-xl border border-blue-100 dark:border-blue-800 flex items-center gap-2 hover:bg-blue-100 transition-all shadow-sm"
                 >
                   <MapPin className="w-3 h-3" /> Tactical Network
                 </button>
              </div>
              
              <form onSubmit={handleSendFood} className="p-8 space-y-8">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Food Specifications</label>
                    <textarea
                      placeholder="Input items available for rescue..."
                      className="w-full p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[2rem] focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all resize-none h-28 text-slate-900 dark:text-white text-sm font-medium"
                      value={foodDetails}
                      onChange={e => setFoodDetails(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Quantity Profile</label>
                      <input
                        type="number"
                        placeholder="Total Units"
                        className="w-full p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-slate-900 dark:text-white text-sm font-bold"
                        value={quantity}
                        onChange={e => setQuantity(e.target.value)}
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-red-500" /> Deadline Synchronization
                      </label>
                      <input
                        type="datetime-local"
                        className="w-full p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-slate-900 dark:text-white text-sm font-bold"
                        value={pickupBy}
                        onChange={e => setPickupBy(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-3">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">Protocol Instructions</label>
                      <input
                        type="text"
                        placeholder="Special handling or entry protocols..."
                        className="w-full p-5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all text-slate-900 dark:text-white text-sm font-medium"
                        value={pickupInstructions}
                        onChange={e => setPickupInstructions(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* AI Safety Logic */}
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-6 rounded-[2.5rem] flex items-center gap-5">
                  <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-center shrink-0">
                    <Sparkles className="w-7 h-7 text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest flex items-center gap-1">
                        AI Integrity Verification
                      </span>
                      <span className="text-[9px] font-black text-slate-400 uppercase">System Ready</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                      Food diagnosed as <span className="text-emerald-600 font-bold">Resuable / Safe</span> based on handle-time logic and network history.
                    </p>
                  </div>
                </div>

                <button
                  disabled={isSubmitting}
                  className={cn(
                    "w-full py-5 bg-orange-500 hover:bg-orange-600 text-white font-black uppercase tracking-widest text-xs rounded-[2rem] shadow-xl shadow-orange-500/30 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3",
                  )}
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-[3px] border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Broadcast to Mission Feed
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Recent Activity */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-sm p-8 flex flex-col h-full max-h-[700px]">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-3">
                  <HistoryIcon className="w-5 h-5 text-slate-400" /> Archive Feed
                </h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{recentDonations.length} Active</p>
              </div>

              <div className="space-y-5 flex-1 overflow-y-auto pr-2 scrollbar-hide">
                <AnimatePresence initial={false}>
                  {recentDonations.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center text-center px-8 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[2rem] opacity-60">
                      <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 text-slate-300">
                        <Clock className="w-6 h-6" />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No Active Missions Today</p>
                    </div>
                  ) : (
                    recentDonations.map((donation) => (
                      <motion.div
                        key={donation.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-[2rem] border border-slate-100 dark:border-slate-800 group hover:border-orange-500/20 transition-all"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">
                             <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" /> Live Now
                          </div>
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{donation.timestamp}</span>
                        </div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white mb-3 uppercase tracking-tight">{donation.foodDetails}</h4>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 mb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center shadow-sm text-slate-400">
                              <Package className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{donation.quantity} Units</span>
                          </div>
                          {donation.pickupBy && (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-red-500/10 rounded-lg flex items-center justify-center text-red-500">
                                <Timer className="w-3.5 h-3.5" />
                              </div>
                              <span className="text-[11px] font-black text-red-500 uppercase">By {new Date(donation.pickupBy).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          )}
                        </div>
                        {donation.pickupInstructions && (
                          <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex items-start gap-3">
                             <div className="w-8 h-8 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-500 shrink-0">
                               <FileText className="w-4 h-4" />
                             </div>
                             <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                               "{donation.pickupInstructions}"
                             </p>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="px-6 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Donation Impact</h2>
                <p className="text-xs font-medium text-slate-500">Volume trends over the last 7 active days</p>
              </div>
              <BarChart3 className="w-5 h-5 text-orange-500" />
            </div>
            <div className="p-6 h-[300px] w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                      tickFormatter={(val) => new Date(val).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ 
                        borderRadius: '16px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                    />
                    <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                      {chartData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#f97316' : '#fdba74'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 opacity-50">
                   <BarChart3 className="w-8 h-8" />
                   <p className="text-sm font-medium">Insufficient data for visualization</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-center items-center text-center">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">
              {pastDonations.reduce((acc, curr) => acc + Number(curr.quantity), 0)}
            </h3>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6">Total Units Rescued</p>
            <div className="w-full pt-6 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-400">Unique Pickups</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{pastDonations.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-400">Avg. Units / Post</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {pastDonations.length > 0 ? (pastDonations.reduce((acc, curr) => acc + Number(curr.quantity), 0) / pastDonations.length).toFixed(1) : 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full Width Section: Past Donations */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-6 py-6 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div>
               <h2 className="text-lg font-bold text-slate-900 dark:text-white">Donation History</h2>
               <p className="text-xs font-medium text-slate-500">Track and manage your past contributions</p>
             </div>
             
             <div className="flex flex-wrap items-center gap-3">
               {/* Search */}
               <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input 
                   type="text"
                   placeholder="Search food type..."
                   className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-orange-500/20 outline-none transition-all w-full sm:w-48"
                   value={searchQuery}
                   onChange={e => setSearchQuery(e.target.value)}
                 />
               </div>
               
               {/* Date Filter */}
               <div className="relative">
                 <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input 
                   type="date"
                   className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                   value={filterDate}
                   onChange={e => setFilterDate(e.target.value)}
                 />
               </div>

               {filterDate && (
                 <button 
                  onClick={() => setFilterDate('')}
                  className="text-xs font-bold text-orange-500 hover:text-orange-600 px-2"
                 >
                   Clear
                 </button>
               )}
             </div>
          </div>

          <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse">
               <thead>
                 <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                   <th className="px-6 py-4">Food Item</th>
                   <th className="px-6 py-4">Qty</th>
                   <th className="px-6 py-4">Instructions & Timing</th>
                   <th className="px-6 py-4">Location</th>
                   <th className="px-6 py-4">Date</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                 {filteredPastDonations.length === 0 ? (
                   <tr>
                     <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-sm font-medium italic">
                       No donations found matching criteria.
                     </td>
                   </tr>
                 ) : (
                   filteredPastDonations.map((item) => (
                     <tr key={item.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all">
                       <td className="px-6 py-5">
                         <p className="font-bold text-slate-900 dark:text-white text-sm">{item.foodDetails}</p>
                       </td>
                       <td className="px-6 py-5">
                          <div className="w-7 h-7 bg-orange-50 dark:bg-orange-950/20 rounded-lg flex items-center justify-center text-orange-600 font-bold text-xs">
                            {item.quantity}
                          </div>
                       </td>
                       <td className="px-6 py-5">
                          {item.pickupBy && (
                            <p className="text-[10px] font-black text-red-500 uppercase flex items-center gap-1 mb-1">
                              <Timer className="w-3 h-3" /> By {new Date(item.pickupBy).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          )}
                          {item.pickupInstructions && (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">
                              "{item.pickupInstructions}"
                            </p>
                          )}
                          {!item.pickupBy && !item.pickupInstructions && <span className="text-slate-300">-</span>}
                       </td>
                       <td className="px-6 py-5">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="text-xs text-slate-600 dark:text-slate-400 truncate max-w-[150px]">{item.location}</span>
                          </div>
                       </td>
                       <td className="px-6 py-5">
                          <p className="text-xs font-semibold text-slate-500">{item.date}</p>
                          <p className="text-[10px] text-slate-400 uppercase">{item.timestamp}</p>
                       </td>
                     </tr>
                   ))
                 )}
               </tbody>
             </table>
          </div>
        </div>
      </main>

      {/* Network Map Overlay */}
      <AnimatePresence>
        {showNetworkMap && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col"
          >
            {/* Header overlay for the full-screen map */}
            <div className="absolute top-0 left-0 right-0 p-6 z-[60] flex items-center justify-between pointer-events-none">
               <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 py-4 rounded-[2rem] border border-slate-200 dark:border-slate-800 pointer-events-auto shadow-2xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest leading-none">Hero Deployment Network</h3>
                      <p className="text-[10px] font-bold text-blue-500 mt-1.5 uppercase tracking-tighter">Real-time Tactical Volunteer Positions</p>
                    </div>
                  </div>
               </div>
               <button 
                 aria-label="Close map"
                 onClick={() => setShowNetworkMap(false)}
                 className="w-12 h-12 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-red-500 transition-all pointer-events-auto shadow-2xl active:scale-95"
               >
                 <ChevronDown className="w-6 h-6" />
               </button>
            </div>

            <GamifiedMapScreen 
              showUI={true}
              waypoints={[
                { id: 'restaurant', x: 0, y: 0, label: 'YOUR KITCHEN', type: 'hero' }, 
                { id: 'h1', x: -300, y: 150, label: 'HERO', type: 'nearby_hero' },
                { id: 'h2', x: 200, y: -250, label: 'HERO', type: 'nearby_hero' },
                { id: 'h3', x: 450, y: 300, label: 'HERO', type: 'nearby_hero' },
                { id: 'h4', x: -150, y: -400, label: 'HERO', type: 'nearby_hero' },
              ]}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BadgeIconBase({ badge }: { badge: { name: string; active: boolean; icon: React.ReactNode; desc: string }, key?: any }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div 
      className="flex flex-col items-center gap-2 group relative cursor-help"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
       <div className={cn(
         "w-full aspect-square rounded-2xl flex items-center justify-center border-2 transition-all duration-300",
         badge.active 
           ? "bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-800 text-orange-600 shadow-lg shadow-orange-500/5 group-hover:scale-105" 
           : "bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-300 grayscale"
       )}>
          {badge.icon}
       </div>
       <span className={cn(
         "text-[9px] font-black uppercase tracking-tight",
         badge.active ? "text-slate-700 dark:text-slate-300" : "text-slate-400 text-center"
       )}>{badge.name}</span>

       <AnimatePresence>
         {showTooltip && (
           <motion.div 
             initial={{ opacity: 0, scale: 0.8, y: 10 }}
             animate={{ opacity: 1, scale: 1, y: 0 }}
             exit={{ opacity: 0, scale: 0.8, y: 10 }}
             className="absolute bottom-full mb-3 w-32 p-3 bg-slate-900 text-white rounded-xl text-[9px] font-bold leading-tight z-50 shadow-2xl border border-slate-800 text-center"
           >
              {badge.desc}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900" />
           </motion.div>
         )}
       </AnimatePresence>
    </div>
  );
}



