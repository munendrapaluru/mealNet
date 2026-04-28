import React from 'react';
import { motion } from 'motion/react';
import { ChefHat, ShieldCheck } from 'lucide-react';
import { UserRole } from '../../types';
import { cn } from '../../lib/utils';

interface RoleSelectionProps {
  onSelect: (role: UserRole) => void;
}

export default function RoleSelection({ onSelect }: RoleSelectionProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-12 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center mb-16 text-center"
      >
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center justify-center blur-2xl opacity-20 bg-orange-500 rounded-full" />
          <div className="relative flex items-center justify-center w-24 h-24 bg-white dark:bg-slate-800 rounded-3xl shadow-xl">
            <div className="relative flex items-center justify-center">
              <ChefHat className="w-12 h-12 text-orange-500" />
              <ShieldCheck className="absolute -top-1 -right-1 w-6 h-6 text-blue-500 fill-white dark:fill-slate-800" />
            </div>
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">MealNet</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">Be the Hero the planet needs.</p>
      </motion.div>

      <div className="w-full max-w-sm space-y-4">
        <RoleButton 
          icon={<ShieldCheck className="w-6 h-6" />}
          label="Login as Hero"
          description="Volunteer to pick up and deliver food"
          onClick={() => onSelect('hero')}
          className="border-blue-500/20 hover:border-blue-500 bg-white dark:bg-slate-800 shadow-sm"
          iconColor="text-blue-500"
        />
        
        <RoleButton 
          icon={<ChefHat className="w-6 h-6" />}
          label="Login as Restaurant"
          description="Donate excess food to your community"
          onClick={() => onSelect('restaurant')}
          className="border-orange-500/20 hover:border-orange-500 bg-white dark:bg-slate-800 shadow-sm"
          iconColor="text-orange-500"
        />
      </div>
    </div>
  );
}

function RoleButton({ 
  icon, 
  label, 
  description, 
  onClick, 
  className,
  iconColor
}: { 
  icon: React.ReactNode; 
  label: string; 
  description: string;
  onClick: () => void;
  className?: string;
  iconColor: string;
}) {
  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "flex items-center w-full p-5 text-left border-2 rounded-2xl transition-all duration-200",
        className
      )}
    >
      <div className={cn("flex-shrink-0 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 mr-4", iconColor)}>
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-slate-900 dark:text-white">{label}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
    </motion.button>
  );
}
