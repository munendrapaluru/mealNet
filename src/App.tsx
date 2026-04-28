import { useState, useEffect } from 'react';
import { User, UserRole } from './types';
import { getSession, clearSession } from './lib/auth';
import RoleSelection from './components/auth/RoleSelection';
import AuthForm from './components/auth/AuthForm';
import RestaurantDashboard from './components/dashboard/RestaurantDashboard';
import HeroDashboard from './components/dashboard/HeroDashboard';

type AppState = 'role-selection' | 'auth' | 'dashboard';

export default function App() {
  const [appState, setAppState] = useState<AppState>('role-selection');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session && session.isLoggedIn) {
      setCurrentUser(session.currentUser);
      setSelectedRole(session.userRole);
      setAppState('dashboard');
    }
    setIsInitializing(false);
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setAppState('auth');
  };

  const handleAuthSuccess = () => {
    const session = getSession();
    setCurrentUser(session.currentUser);
    setAppState('dashboard');
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    setSelectedRole(null);
    setAppState('role-selection');
  };

  const handleBackToRoles = () => {
    setAppState('role-selection');
    setSelectedRole(null);
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="font-sans antialiased">
      {appState === 'role-selection' && (
        <RoleSelection onSelect={handleRoleSelect} />
      )}
      
      {appState === 'auth' && selectedRole && (
        <AuthForm 
          role={selectedRole} 
          onBack={handleBackToRoles} 
          onSuccess={handleAuthSuccess} 
        />
      )}

      {appState === 'dashboard' && currentUser && (
        <>
          {currentUser.role === 'restaurant' ? (
            <RestaurantDashboard user={currentUser} onLogout={handleLogout} />
          ) : (
            <HeroDashboard user={currentUser} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
}

