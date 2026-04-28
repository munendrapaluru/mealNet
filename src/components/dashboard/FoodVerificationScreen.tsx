import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, RefreshCcw, CheckCircle2, ShieldCheck, Sparkles, X, AlertTriangle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FoodVerificationScreenProps {
  onVerify: () => void;
  onCancel: () => void;
}

export default function FoodVerificationScreen({ onVerify, onCancel }: FoodVerificationScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'verified'>('idle');
  const [quality, setQuality] = useState(0);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const image = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(image);
        analyzeFood();
      }
    }
  };

  const analyzeFood = () => {
    setStatus('analyzing');
    // Simulate AI analysis
    let progress = 0;
    const interval = setInterval(() => {
      progress += 5;
      setQuality(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setStatus('verified');
      }
    }, 100);
  };

  const reset = () => {
    setCapturedImage(null);
    setStatus('idle');
    setQuality(0);
    startCamera();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-950 flex flex-col font-sans">
      {/* HUD Header */}
      <div className="absolute top-0 left-0 right-0 p-8 z-20 flex justify-between items-center bg-gradient-to-b from-slate-950 to-transparent">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-2xl">
            <ShieldCheck className="w-7 h-7 text-emerald-500" />
          </div>
          <div>
            <h2 className="text-[11px] font-black text-white uppercase tracking-[0.2em] mb-1">AI Safety Scanner</h2>
            <div className="flex items-center gap-2">
               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Protocol Active</p>
            </div>
          </div>
        </div>
        <button 
          onClick={onCancel} 
          aria-label="Cancel scan"
          className="w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white transition-all active:scale-90 border border-white/10"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Camera Viewport */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {!capturedImage ? (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
        ) : (
          <img src={capturedImage} className="w-full h-full object-cover" alt="Captured food" />
        )}

        {/* Tactical Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {/* Viewfinder corners */}
            <div className="absolute top-1/4 left-1/4 w-12 h-12 border-t-2 border-l-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div className="absolute top-1/4 right-1/4 w-12 h-12 border-t-2 border-r-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div className="absolute bottom-1/4 left-1/4 w-12 h-12 border-b-2 border-l-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div className="absolute bottom-1/4 right-1/4 w-12 h-12 border-b-2 border-r-2 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            
            {/* Analysis UI */}
            <AnimatePresence>
                {status === 'analyzing' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-indigo-600/20 backdrop-blur-md px-6 py-4 rounded-3xl border border-indigo-500/30 flex flex-col items-center gap-3"
                    >
                        <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                        <span className="text-xs font-black text-white uppercase tracking-widest animate-pulse">Analyzing Food...</span>
                        <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/5">
                            <motion.div 
                                className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,1)]"
                                initial={{ width: 0 }}
                                animate={{ width: `${quality}%` }}
                            />
                        </div>
                    </motion.div>
                )}

                {status === 'verified' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-emerald-600/30 backdrop-blur-md px-8 py-6 rounded-[2.5rem] border border-emerald-500/30 flex flex-col items-center gap-4 text-center"
                    >
                        <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.4)]">
                            <CheckCircle2 className="w-10 h-10 text-white" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-white uppercase tracking-wider">Food Verified ✅</h3>
                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between items-center text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                                    <span>Quality Match</span>
                                    <span>98%</span>
                                </div>
                                <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-emerald-500 w-[98%]" />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        {/* Hidden Canvas */}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* HUD Controls */}
      <div className="p-10 bg-gradient-to-t from-slate-950 to-transparent flex flex-col items-center gap-8 z-20">
        {!capturedImage ? (
          <div className="flex flex-col items-center gap-4">
            <button 
                onClick={captureImage}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-8 border-white/20 active:scale-90 transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
                <Camera className="w-8 h-8 text-slate-900" />
            </button>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hold steady for scanner</p>
          </div>
        ) : (
          <div className="w-full flex gap-4 max-w-sm">
            <button 
                onClick={reset}
                className="flex-1 py-5 bg-white/10 hover:bg-white/20 text-white rounded-3xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center gap-2 border border-white/5 transition-all"
            >
                <RefreshCcw className="w-4 h-4" /> Rescan
            </button>
            {status === 'verified' && (
                <button 
                    onClick={onVerify}
                    className="flex-[2] py-5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-3xl font-black uppercase tracking-widest text-[11px] shadow-2xl shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                    Confirm Delivery <ArrowRight className="w-4 h-4" />
                </button>
            )}
          </div>
        )}
      </div>

      {/* Decorative Scan Lines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="w-full h-1 bg-indigo-500/50 absolute animate-[scan_3s_linear_infinite]" />
      </div>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
}

function ArrowRight({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/>
    </svg>
  );
}
