import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, 
  ShieldCheck, 
  Trophy, 
  Coins, 
  CheckCircle, 
  MapPin, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Star,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Navigation,
  Navigation2,
  Filter,
  X,
  Share2,
  Phone,
  ExternalLink,
  User as UserIcon,
  ChevronLeft,
  Calendar,
  Award,
  Map as MapIcon,
  Zap,
  Settings,
  Mail,
  Bell,
  Check,
  Timer,
  Edit2
} from 'lucide-react';
import { User } from '../../types';
import { cn } from '../../lib/utils';

import GamifiedMapScreen from './GamifiedMapScreen';
import FoodVerificationScreen from './FoodVerificationScreen';
import AnalyticsScreen from './AnalyticsScreen';

interface HeroDashboardProps {
  user: User;
  onLogout: () => void;
}

interface RequestItem {
  id: string;
  restaurant: string;
  type: string;
  distance: number;
  isAI: boolean;
  timeLimit?: string;
  pickupInstructions: string;
  foodDetails: string;
  quantity: string;
  lat: number;
  lng: number;
  phone: string;
  x: number;
  y: number;
}

interface NotificationSettings {
  aiRecommendations: boolean;
  frequency: 'low' | 'medium' | 'high';
  type: 'radius' | 'efficiency' | 'balance';
}

const MOCK_REQUESTS: RequestItem[] = [
  { 
    id: '1', 
    restaurant: 'Green Bakery', 
    type: 'Fresh Pastries', 
    distance: 0.8, 
    isAI: true, 
    timeLimit: '45 mins left',
    pickupInstructions: 'Enter through the back alley door. Ask for Dave.',
    foodDetails: '3 trays of assorted croissants and cinnamon rolls from today.',
    quantity: '3 trays',
    lat: 12.9716,
    lng: 77.5946,
    phone: '+15550001',
    x: 150,
    y: 100
  },
  { 
    id: '2', 
    restaurant: 'The Pasta Bowl', 
    type: 'Penne Arrabbiata', 
    distance: 1.2, 
    isAI: false,
    pickupInstructions: 'Pick up at the front desk. The order is under "MealNet".',
    foodDetails: '5 large containers of Penne Arrabbiata. Ready for pickup.',
    quantity: '5 containers',
    lat: 12.9720,
    lng: 77.5950,
    phone: '+15550002',
    x: -250,
    y: -150
  },
  { 
    id: '3', 
    restaurant: 'Urban Wok', 
    type: 'Egg Fried Rice', 
    distance: 2.5, 
    isAI: false, 
    timeLimit: '1.5 hrs left',
    pickupInstructions: 'Ask at the delivery counter on the left.',
    foodDetails: '10 portions of vegetable egg fried rice.',
    quantity: '10 portions',
    lat: 12.9730,
    lng: 77.5960,
    phone: '+15550003',
    x: 400,
    y: -300
  },
  { 
    id: '4', 
    restaurant: 'Healthy Bites', 
    type: 'Quinoa Salads', 
    distance: 3.1, 
    isAI: false,
    pickupInstructions: 'Doorbell is broken, please call (555) 0123 on arrival.',
    foodDetails: '4 mixed grain power salads with extra dressing.',
    quantity: '4 salads',
    lat: 12.9700,
    lng: 77.5900,
    phone: '+15550004',
    x: -120,
    y: 400
  },
];

export default function HeroDashboard({ user, onLogout }: HeroDashboardProps) {
  const [currentView, setCurrentView] = useState<'list' | 'map' | 'profile' | 'recommendation' | 'verification' | 'analytics' | 'settings'>('recommendation');
  const [acceptedRequest, setAcceptedRequest] = useState<RequestItem | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);
  const [missionStatus, setMissionStatus] = useState<'none' | 'enroute' | 'picked-up' | 'completed'>('none');
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [distanceRange, setDistanceRange] = useState<number>(5); // Max 5km
  const [eta, setEta] = useState(4); // Estimated minutes
  
  // Settings & Profile State
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email || 'hero@hungerhero.app',
    phone: '+1 555-000-HERO',
    prefMissions: ['Bakery', 'Main Course']
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    aiRecommendations: true,
    frequency: 'medium',
    type: 'balance'
  });
  
  const aiRecommendedMission = useMemo(() => MOCK_REQUESTS.find(r => r.isAI) || MOCK_REQUESTS[0], []);

  // Live ETA effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (missionStatus === 'enroute' || missionStatus === 'picked-up') {
      interval = setInterval(() => {
        setEta((prev) => (prev > 1 ? prev - 1 : 1));
      }, 30000); // Reduce every 30s for demo
    }
    return () => clearInterval(interval);
  }, [missionStatus]);

  const filteredRequests = useMemo(() => {
    return MOCK_REQUESTS.filter(req => req.distance <= distanceRange);
  }, [distanceRange]);

  const handleAccept = (req: RequestItem) => {
    setAcceptedRequest(req);
    setSelectedRequest(req);
    setMissionStatus('enroute');
    setCurrentView('map');
    setEta(Math.ceil(req.distance * 5)); 
  };

  const handleConfirmArrival = () => {
    setMissionStatus('picked-up');
    setShowConfirmDialog(false);
    setEta(8); // ETA to final destination
  };

  const handleComplete = () => {
    setMissionStatus('completed');
    setShowRating(true);
  };

  const handleBackToList = () => {
    if (missionStatus === 'completed') {
      setAcceptedRequest(null);
      setSelectedRequest(null);
      setMissionStatus('none');
      setShowRating(false);
      setRating(0);
    }
    setCurrentView('list');
  };

  if (currentView === 'settings') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
             <button onClick={() => setCurrentView('profile')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <ChevronLeft className="w-5 h-5 text-slate-500" />
             </button>
             <h1 className="font-bold text-slate-900 dark:text-white leading-tight">System Settings</h1>
          </div>
        </header>

        <main className="flex-1 max-w-lg mx-auto w-full px-6 py-8 space-y-8">
           {/* Edit Profile */}
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
              <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                 <UserIcon className="w-4 h-4 text-indigo-500" /> Identity Protocols
              </h3>
              
              <div className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Display Name</label>
                    <div className="relative group">
                       <input 
                         type="text" 
                         value={profileData.name}
                         onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                         className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-bold text-slate-900 dark:text-white"
                       />
                       <Edit2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300 group-focus-within:text-indigo-500" />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Comm Link (Phone)</label>
                    <input 
                      type="text" 
                      value={profileData.phone}
                      onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all text-sm font-bold text-slate-900 dark:text-white"
                    />
                 </div>
              </div>
           </div>

           {/* AI Notification Settings */}
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                   <Bell className="w-4 h-4 text-blue-500" /> AI Recon Preferences
                </h3>
                <button 
                  onClick={() => setNotificationSettings(prev => ({ ...prev, aiRecommendations: !prev.aiRecommendations }))}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all flex items-center px-1",
                    notificationSettings.aiRecommendations ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
                  )}
                >
                  <motion.div 
                    animate={{ x: notificationSettings.aiRecommendations ? 24 : 0 }}
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                  />
                </button>
              </div>

              <div className="space-y-6 opacity-100 transition-opacity" style={{ opacity: notificationSettings.aiRecommendations ? 1 : 0.5 }}>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Recon Frequency</label>
                    <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
                       {['low', 'medium', 'high'].map((freq) => (
                         <button
                           key={freq}
                           onClick={() => setNotificationSettings(prev => ({ ...prev, frequency: freq as any }))}
                           className={cn(
                             "flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                             notificationSettings.frequency === freq 
                               ? "bg-white dark:bg-slate-700 text-blue-600 shadow-sm" 
                               : "text-slate-400"
                           )}
                         >
                           {freq}
                         </button>
                       ))}
                    </div>
                 </div>

                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Algorithm Focus</label>
                    <div className="space-y-2">
                       {[
                         { id: 'radius', label: 'Proximity Focus', desc: 'Prioritize missions within 2km' },
                         { id: 'efficiency', label: 'Efficiency Blitz', desc: 'Prioritize high-volume rescue clusters' },
                         { id: 'balance', label: 'Dynamic Balance', desc: 'AI optimized pathing and impact' }
                       ].map((opt) => (
                         <button
                           key={opt.id}
                           onClick={() => setNotificationSettings(prev => ({ ...prev, type: opt.id as any }))}
                           className={cn(
                             "w-full px-4 py-3 rounded-2xl border text-left transition-all",
                             notificationSettings.type === opt.id 
                               ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800" 
                               : "bg-transparent border-slate-100 dark:border-slate-800 text-slate-500"
                           )}
                         >
                           <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900 dark:text-white">{opt.label}</span>
                              {notificationSettings.type === opt.id && <Check className="w-3.5 h-3.5 text-blue-500" />}
                           </div>
                           <p className="text-[10px] font-medium text-slate-400 mt-0.5">{opt.desc}</p>
                         </button>
                       ))}
                    </div>
                 </div>
              </div>
           </div>

           <button 
             onClick={() => setCurrentView('profile')}
             className="w-full py-5 bg-indigo-600 text-white rounded-[2.5rem] font-black uppercase tracking-widest text-[11px] shadow-xl shadow-indigo-500/25 active:scale-[0.98] transition-all"
           >
              Save Configuration
           </button>
        </main>
      </div>
    );
  }

  if (currentView === 'profile') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
             <button aria-label="Back to mission list" onClick={() => setCurrentView('list')} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                <ChevronLeft className="w-5 h-5 text-slate-500" />
             </button>
             <h1 className="font-bold text-slate-900 dark:text-white leading-tight">Hero Profile</h1>
          </div>
          <button 
            aria-label="Open settings"
            onClick={() => setCurrentView('settings')}
            className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-500 hover:text-indigo-600 transition-colors border border-slate-100 dark:border-slate-700"
          >
             <Settings className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 max-w-lg mx-auto w-full px-6 py-8 space-y-6 pb-24">
           {/* Profile Header */}
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6">
                 <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Reliability</p>
                    <p className="text-xl font-black text-blue-500 leading-none">92%</p>
                 </div>
              </div>
              
              <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-[2rem] flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-2xl mb-4 relative group">
                 <UserIcon className="w-12 h-12 text-white" />
                 <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-xl border-4 border-white dark:border-slate-800 flex items-center justify-center shadow-lg">
                    <ShieldCheck className="w-4 h-4 text-white" />
                 </div>
                 <button 
                  aria-label="Edit Profile"
                  onClick={() => setCurrentView('settings')}
                  className="absolute inset-0 bg-black/40 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                 >
                    <Edit2 className="w-6 h-6 text-white" />
                 </button>
              </div>
              
              <div className="space-y-1">
                 <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">{profileData.name}</h2>
                 <div className="flex items-center justify-center gap-2">
                    <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">Master Rescuer</span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rank #12</span>
                 </div>
                 <p className="text-[10px] font-bold text-slate-400 mt-2 flex items-center justify-center gap-1.5 uppercase">
                    <Mail className="w-3 h-3" /> {profileData.email}
                 </p>
              </div>

              {/* AI Insights Section */}
              <div className="w-full mt-6 grid grid-cols-2 gap-3 pt-6 border-t border-slate-50 dark:border-slate-800/50">
                <div className="flex flex-col items-center gap-1">
                  <div className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/20 rounded text-[8px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
                    <Zap className="w-2 h-2" /> AI Byte
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Fast deliveries</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/20 rounded text-[8px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                    <CheckCircle className="w-2 h-2" /> AI Byte
                  </div>
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">High completion rate</p>
                </div>
              </div>
           </div>

           {/* Stats Grid */}
           <div className="grid grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                 <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/30 rounded-xl flex items-center justify-center mb-3">
                    <Trophy className="w-5 h-5 text-amber-500" />
                 </div>
                 <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">1,250</p>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Points</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
                 <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                 </div>
                 <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">24</p>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Rescues</p>
              </div>
           </div>

           {/* Badge Section - Evolution Path */}
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-8">
              <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500" /> Evolution Path
                   </h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-1">Hero Progression Sync</p>
                </div>
                <div className="px-3 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg text-[9px] font-black text-slate-500 uppercase">
                  7 / 15 Unlocked
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-x-4 gap-y-8">
                 {[
                   { name: 'Beginner', active: true, icon: <ShieldCheck className="w-5 h-5" />, desc: 'Started the first rescue mission' },
                   { name: 'Helper', active: true, icon: <UserIcon className="w-5 h-5" />, desc: 'Completed 5 community deliveries' },
                   { name: 'Hero', active: true, icon: <Sparkles className="w-5 h-5" />, desc: 'Rescue impact over 100 meals' },
                   { name: 'Champion', active: false, icon: <ChevronUp className="w-5 h-5" />, desc: 'Rank #1 for 3 consecutive weeks' },
                   { name: 'Contributor', active: true, icon: <Mail className="w-5 h-5" />, desc: 'Community Contributor: High engagement in the feed' },
                   { name: 'Expert', active: true, icon: <Timer className="w-5 h-5" />, desc: 'Efficiency Expert: Consistent fast deliveries' },
                   { name: 'Global', active: true, icon: <TrendingUp className="w-5 h-5" />, desc: 'Global Rank: Reached the worldwide top 100' },
                   { name: 'Steward', active: false, icon: <Star className="w-5 h-5" />, desc: 'Sustainability Champion: Zero waste hero' },
                 ].map((badge) => (
                    <BadgeIconBase key={badge.name} badge={badge} />
                 ))}
              </div>
           </div>

           {/* Achievements List */}
           <div className="space-y-3 pb-8">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Network Rankings</h3>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </div>
              <div className="bg-white dark:bg-slate-900 p-2 rounded-3xl border border-slate-100 dark:border-slate-800 divide-y divide-slate-50 dark:divide-slate-800/50">
                 {[
                   { label: 'Weekly Velocity', value: '4th', trend: 'up' },
                   { label: 'Community Trust', value: 'Top 1%', trend: 'stable' },
                   { label: 'Impact Factor', value: '98', trend: 'up' }
                 ].map((rank, i) => (
                    <div key={i} className="px-4 py-4 flex items-center justify-between">
                       <div>
                          <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">{rank.label}</p>
                          <p className="text-[8px] font-bold text-blue-500 uppercase mt-0.5">Verified</p>
                       </div>
                       <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">{rank.value}</p>
                    </div>
                 ))}
              </div>
           </div>

           <button 
             onClick={onLogout}
             className="w-full py-5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] border border-slate-200 dark:border-slate-700 hover:bg-red-500 hover:text-white hover:border-red-600 transition-all active:scale-[0.98]"
           >
              Disconnect Mission Feed
           </button>
        </main>
      </div>
    );
  }

  if (currentView === 'map' && selectedRequest) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
        {/* Header */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
             <button onClick={handleBackToList} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                {missionStatus === 'completed' ? <ChevronLeft className="w-5 h-5 text-slate-500" /> : <X className="w-5 h-5 text-slate-500" />}
             </button>
             <h1 className="font-bold text-slate-900 dark:text-white">
               {missionStatus === 'completed' ? 'Mission Complete' : 'Active Navigation'}
             </h1>
          </div>
        </header>

        <main className="flex-1 relative overflow-hidden flex flex-col">
           {/* Interactive Gamified Map Screen */}
           <GamifiedMapScreen 
             onBack={handleBackToList}
             mission={selectedRequest ? {
               id: selectedRequest.id,
               restaurant: selectedRequest.restaurant,
               x: selectedRequest.x,
               y: selectedRequest.y
             } : undefined}
             waypoints={[
               { id: 'me', x: 0, y: 0, label: 'YOU', type: 'hero' },
               { id: 'h1', x: -120, y: -80, label: 'HERO', type: 'nearby_hero' },
               { id: 'h2', x: 180, y: -40, label: 'HERO', type: 'nearby_hero' },
               { id: 'h3', x: -50, y: 150, label: 'HERO', type: 'nearby_hero' },
             ]}
             optimizedRoute={selectedRequest ? `M 0 0 Q ${selectedRequest.x / 2} ${selectedRequest.y / 2} ${selectedRequest.x} ${selectedRequest.y}` : undefined}
           />

           {/* UI Overlay */}
           <div className="absolute bottom-0 left-0 right-0 p-6 z-30">
                <div className="max-w-md mx-auto space-y-4">
                   <AnimatePresence mode="wait">
                     {missionStatus === 'completed' && showRating ? (
                       <motion.div 
                         initial={{ opacity: 0, y: 100 }}
                         animate={{ opacity: 1, y: 0 }}
                         className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-2xl space-y-6 text-center border border-slate-100 dark:border-slate-800"
                       >
                         <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto">
                            <Star className="w-10 h-10 text-emerald-500 fill-emerald-500" />
                         </div>
                         <div className="space-y-2">
                           <h3 className="text-2xl font-black text-slate-900 dark:text-white">Success!</h3>
                           <p className="text-sm font-medium text-slate-500">How was your experience with {selectedRequest.restaurant}?</p>
                         </div>
                         <div className="flex justify-center gap-3">
                           {[1, 2, 3, 4, 5].map((s) => (
                             <button 
                               key={s} 
                               onClick={() => setRating(s)}
                               className="p-1 transition-transform active:scale-125"
                             >
                                <Star className={cn("w-8 h-8", rating >= s ? "text-amber-500 fill-amber-500" : "text-slate-200 dark:text-slate-700")} />
                             </button>
                           ))}
                         </div>
                         <button 
                           onClick={handleBackToList}
                           className="w-full py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-3xl font-black uppercase tracking-widest text-xs"
                         >
                            Done
                         </button>
                       </motion.div>
                     ) : (
                       <motion.div 
                         initial={{ opacity: 0, y: 20 }}
                         animate={{ opacity: 1, y: 0 }}
                         className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] shadow-2xl space-y-4 border border-slate-100 dark:border-slate-800"
                       >
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1.5">
                                <Sparkles className="w-3 h-3" /> Traffic-Optimized Route
                              </p>
                              <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">
                                {missionStatus === 'picked-up' ? 'Headed to Shelter' : selectedRequest.restaurant}
                              </h3>
                              <p className="text-sm font-bold text-emerald-600 flex items-center gap-1.5 leading-none">
                                <Clock className="w-3.5 h-3.5" /> ETA: {eta} mins
                              </p>
                            </div>
                            <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 text-white">
                               <Navigation2 className="w-8 h-8 rotate-45" />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => {
                                const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedRequest.lat},${selectedRequest.lng}`;
                                window.open(url, '_blank');
                              }}
                              className="py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 transition-all"
                            >
                               <ExternalLink className="w-3.5 h-3.5" /> Directions
                            </button>
                            <button 
                              onClick={() => window.location.href = `tel:${selectedRequest.phone}`}
                              className="py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 flex items-center justify-center gap-2 transition-all"
                            >
                               <Phone className="w-3.5 h-3.5" /> Call
                            </button>
                          </div>

                          {acceptedRequest?.id === selectedRequest.id && (
                             <button
                               onClick={() => {
                                 if (missionStatus === 'enroute') {
                                   setShowConfirmDialog(true);
                                 } else if (missionStatus === 'picked-up') {
                                   setCurrentView('verification');
                                 } else {
                                   handleComplete();
                                 }
                               }}
                               className={cn(
                                 "w-full py-5 rounded-3xl font-black uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3",
                                 missionStatus === 'picked-up' 
                                  ? "bg-indigo-600 text-white shadow-indigo-500/20" 
                                  : "bg-emerald-500 text-white shadow-emerald-500/20"
                               )}
                             >
                                {missionStatus === 'picked-up' ? (
                                  <>
                                    <ShieldCheck className="w-6 h-6" /> Verify & Complete
                                  </>
                                ) : (
                                  "Arrived at Restaurant"
                                )}
                             </button>
                          )}
                       </motion.div>
                     )}
                   </AnimatePresence>
                </div>
             </div>
           </main>

        {/* Confirmation Dialog Overlay */}
        <AnimatePresence>
          {showConfirmDialog && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                onClick={() => setShowConfirmDialog(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-white dark:bg-slate-900 w-full max-w-xs p-8 rounded-[3rem] shadow-2xl text-center space-y-6"
              >
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto text-blue-600">
                  <Clock className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">Arrived?</h3>
                  <p className="text-sm font-medium text-slate-500">Please confirm you have reached the pickup location.</p>
                </div>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleConfirmArrival}
                    className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-blue-500/20"
                  >
                    Confirm & Pickup
                  </button>
                  <button 
                    onClick={() => setShowConfirmDialog(false)}
                    className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl font-black uppercase tracking-widest text-xs"
                  >
                    Not Yet
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (currentView === 'recommendation') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
        <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-6 h-6 text-white" />
             </div>
             <h1 className="font-bold text-slate-900 dark:text-white leading-tight">Mission Briefing</h1>
          </div>
          <button 
            onClick={() => setCurrentView('list')}
            className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600"
          >
            Skip to List
          </button>
        </header>

        <main className="flex-1 max-w-lg mx-auto w-full px-6 py-12 space-y-8 flex flex-col justify-center">
          <div className="space-y-6">
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Top Choice for You</h2>
              <p className="text-sm font-medium text-slate-500">AI selected this mission based on your location and history.</p>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-slate-900 rounded-[3rem] border border-blue-200 dark:border-blue-900/30 overflow-hidden shadow-[0_15px_40px_-10px_rgba(59,130,246,0.15)] ring-4 ring-blue-500/5 group"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{aiRecommendedMission.restaurant}</h3>
                    <p className="text-sm font-bold text-slate-500">{aiRecommendedMission.type}</p>
                  </div>
                  <div className="w-16 h-16 bg-blue-50 dark:bg-blue-950/30 rounded-2xl flex items-center justify-center border border-blue-100 dark:border-blue-800">
                    <MapPin className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Distance</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{aiRecommendedMission.distance} km</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Quantity</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{aiRecommendedMission.quantity}</p>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="text-[11px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" /> Why this mission?
                  </h4>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className="mt-1 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-2.5 h-2.5 text-blue-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Closest active request to your current GPS coord.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="mt-1 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-2.5 h-2.5 text-blue-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">High Urgency: Picking up within {aiRecommendedMission.timeLimit} maximizes points.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="mt-1 w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                        <CheckCircle className="w-2.5 h-2.5 text-blue-500" />
                      </div>
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Matches your past performance with bakery rescues.</span>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => handleAccept(aiRecommendedMission)}
                  className="w-full py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-[2rem] font-black uppercase tracking-widest text-sm shadow-xl shadow-blue-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                >
                  Accept Mission <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    );
  }

  if (currentView === 'verification') {
    return (
      <FoodVerificationScreen 
        onVerify={() => {
          handleComplete();
          setCurrentView('map');
        }}
        onCancel={() => setCurrentView('map')}
      />
    );
  }

  if (currentView === 'analytics') {
    return (
      <AnalyticsScreen onBack={() => setCurrentView('list')} />
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setCurrentView('profile')}
            className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 overflow-hidden group hover:scale-105 transition-all"
          >
            <UserIcon className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
          </button>
          <div>
            <h1 className="font-bold text-slate-900 dark:text-white leading-tight">Hero Dashboard</h1>
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{user.name}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-all"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-8 space-y-8">
        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard 
            icon={<CheckCircle className="w-5 h-5 text-emerald-500" />}
            value="24"
            label="Rescues"
            glowColor="rgba(16, 185, 129, 0.15)"
          />
          <StatCard 
            icon={<Trophy className="w-5 h-5 text-amber-500" />}
            value="1,250"
            label="Points"
            glowColor="rgba(245, 158, 11, 0.15)"
          />
          <StatCard 
            icon={<Coins className="w-5 h-5 text-blue-500" />}
            value="42"
            label="Tokens"
            glowColor="rgba(59, 130, 246, 0.15)"
          />
        </div>

        {/* AI Strategic Map Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentView('analytics')}
          className="w-full flex items-center justify-between p-6 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-blue-100 dark:border-blue-900/30 shadow-xl shadow-blue-500/5 group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-50 dark:bg-blue-950/40 rounded-2xl flex items-center justify-center border border-blue-100 dark:border-blue-800">
              <MapIcon className="w-7 h-7 text-blue-500 animate-pulse" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-blue-500">AI Strategic Recon</p>
              <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">View Hunger Demand Map</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tight">Real-time predictive hotspots</p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:text-blue-500 transition-colors">
            <ArrowRight className="w-5 h-5" />
          </div>
        </motion.button>

        {/* Requests Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[11px]">Available Requests Nearby</h2>
              <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {filteredRequests.length} results
              </span>
            </div>
            
            {/* Distance Filter */}
            <div className="flex items-center gap-2">
               <Filter className="w-3.5 h-3.5 text-slate-400" />
               <select 
                 value={distanceRange}
                 onChange={(e) => setDistanceRange(Number(e.target.value))}
                 className="bg-transparent text-[10px] font-bold text-blue-500 uppercase outline-none cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-1 rounded transition-colors"
               >
                 <option value={1}>1 km</option>
                 <option value={2}>2 km</option>
                 <option value={5}>5 km</option>
                 <option value={10}>10 km</option>
               </select>
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredRequests.length === 0 ? (
                <motion.div 
                   key="empty"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   className="p-12 text-center border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl"
                >
                   <MapPin className="w-10 h-10 text-slate-200 mx-auto mb-4" />
                   <p className="text-sm font-medium text-slate-400 italic">No requests in this range</p>
                </motion.div>
              ) : (
                filteredRequests.map((req) => (
                  <RequestCard 
                    key={req.id} 
                    request={req} 
                    isAccepted={acceptedRequest?.id === req.id}
                    onAccept={() => handleAccept(req)}
                    onClick={() => {
                      setSelectedRequest(req);
                      setCurrentView('map');
                    }}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Leaderboard Button */}
        <motion.button
          whileHover={{ y: -2, scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-4 flex items-center justify-between p-5 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-3xl shadow-xl shadow-indigo-500/20 text-white group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100 opacity-80">Global Ranking</p>
              <h3 className="text-lg font-bold">#12 in Your City</h3>
            </div>
          </div>
          <div className="p-3 bg-white/20 rounded-xl backdrop-blur-md group-hover:bg-white/30 transition-all">
            <ArrowRight className="w-5 h-5" />
          </div>
        </motion.button>
      </main>
    </div>
  );
}

function StatCard({ icon, value, label, glowColor }: { icon: React.ReactNode; value: string; label: string; glowColor: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center transition-all"
      style={{ boxShadow: `0 4px 20px -2px ${glowColor}` }}
    >
      <div className="mb-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
        {icon}
      </div>
      <span className="text-lg font-black text-slate-900 dark:text-white leading-tight">{value}</span>
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{label}</span>
    </motion.div>
  );
}

interface RequestCardProps {
  request: RequestItem;
  isAccepted?: boolean;
  onAccept: () => void;
  onClick: () => void;
  key?: React.Key;
}

function RequestCard({ request, isAccepted, onAccept, onClick }: RequestCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleAcceptClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAccept();
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (navigator.share) {
        await navigator.share({
          title: `MealNet Rescue: ${request.restaurant}`,
          text: `Help rescue ${request.type} from ${request.restaurant}! Distance: ${request.distance}km.`,
          url: window.location.href,
        });
      } else {
        alert('Sharing is not supported on this browser.');
      }
    } catch (error) {
      console.log('Error sharing', error);
    }
  };

  const handleContact = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.location.href = `tel:${request.phone}`;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      onClick={() => setIsExpanded(!isExpanded)}
      className={cn(
        "relative bg-white dark:bg-slate-900 rounded-[2.5rem] border transition-all cursor-pointer group overflow-hidden",
        request.isAI 
          ? "border-blue-500/20 bg-blue-50/5 shadow-[0_8px_30px_rgb(59,130,246,0.05)]" 
          : "border-slate-100 dark:border-slate-800 shadow-sm",
        isAccepted && "border-emerald-500/40 bg-emerald-50/5 h-auto ring-2 ring-emerald-500/10"
      )}
    >
      {request.isAI && (
        <div className="absolute top-4 right-6 flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 z-10">
          <Star className="w-2.5 h-2.5 fill-white" /> AI Recommended
        </div>
      )}

      <div className="p-6 pb-2">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex-1 space-y-1">
            <h3 className="font-black text-lg text-slate-900 dark:text-white leading-tight">{request.restaurant}</h3>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{request.type}</p>
          </div>
          {isAccepted && (
             <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest">
               <CheckCircle2 className="w-3 h-3" /> Accepted
             </div>
          )}
        </div>

        <div className="flex items-center gap-4 py-2 border-y border-slate-50 dark:border-slate-800/50">
          <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-blue-500" /> {request.distance} km
          </div>
          {request.timeLimit && (
              <div className="flex items-center gap-1.5 text-[10px] font-black text-red-500 uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" /> {request.timeLimit}
              </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/20 space-y-6"
          >
            <div className="space-y-4">
               <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Food Details</h4>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
                     {request.foodDetails}
                  </p>
               </div>
               <div className="space-y-1">
                  <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-widest flex items-center gap-1.5">
                     <Sparkles className="w-3 h-3" /> Pickup Instructions
                  </h4>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300 italic border-l-2 border-orange-500 pl-3">
                     "{request.pickupInstructions}"
                  </p>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
               <button 
                 onClick={handleContact}
                 className="flex items-center justify-center gap-2 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-all"
               >
                  <Phone className="w-3.5 h-3.5" /> Contact
               </button>
               <button 
                 onClick={handleShare}
                 className="flex items-center justify-center gap-2 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-all"
               >
                  <Share2 className="w-3.5 h-3.5" /> Share
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="px-6 py-4 flex items-center justify-between gap-3">
        <button 
          onClick={toggleExpand}
          className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-colors"
        >
          {isExpanded ? <><ChevronUp className="w-4 h-4" /> Collapse</> : <><ChevronDown className="w-4 h-4" /> Quick Info</>}
        </button>

        <div className="flex items-center gap-2">
           {!isAccepted && (
             <button 
               onClick={handleAcceptClick}
               className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-[11px] font-black uppercase tracking-widest shadow-lg shadow-indigo-500/20 active:scale-95 transition-all"
             >
               Accept
             </button>
           )}
           <div 
             onClick={(e) => {
               e.stopPropagation();
               onClick();
             }}
             className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-indigo-500 transition-colors text-slate-400 group-hover:text-white"
           >
             <ArrowRight className="w-5 h-5" />
           </div>
        </div>
      </div>
    </motion.div>
  );
}

function BadgeIconBase({ badge }: { badge: { name: string; active: boolean; icon: React.ReactNode; desc: string }, key?: React.Key }) {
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
           ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-600 shadow-lg shadow-indigo-500/5 group-hover:scale-105" 
           : "bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 text-slate-300 grayscale"
       )}>
          {badge.icon}
       </div>
       <span className={cn(
         "text-[9px] font-black uppercase tracking-tight",
         badge.active ? "text-slate-700 dark:text-slate-300" : "text-slate-400"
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

