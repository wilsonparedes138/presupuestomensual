import React, { useState } from 'react';
import { UserAccount, getRegisteredUsers, saveRegisteredUsers, setCurrentUser, getUserData, saveUserData } from '../utils/authStorage';
import { ShieldCheck, Mail, Lock, User, ArrowRight, Sparkles, AlertCircle } from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (user: UserAccount) => void;
  onNewAccountSetupNeeded: (user: UserAccount) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, onNewAccountSetupNeeded }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim() || (isSignUp && !name.trim())) {
      setError('Por favor completa todos los campos requeridos.');
      return;
    }

    const users = getRegisteredUsers();
    const normalizedEmail = email.trim().toLowerCase();

    if (isSignUp) {
      // Check if user already exists
      const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (existing) {
        setError('Ya existe una cuenta con este correo electrónico. Por favor inicia sesión.');
        return;
      }

      const newUser: UserAccount = {
        email: normalizedEmail,
        name: name.trim(),
        password,
      };

      users.push(newUser);
      saveRegisteredUsers(users);
      setCurrentUser(newUser);

      // Initialize empty data for new account starting from scratch
      saveUserData(normalizedEmail, {
        monthlyBudget: 0,
        totalIncome: 0,
        totalExpenses: 0,
        transactions: [],
        isFirstTime: true,
      });

      // Trigger first-time budget setup modal
      onNewAccountSetupNeeded(newUser);
    } else {
      // Sign in
      const found = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!found) {
        // If account doesn't exist, auto-create for convenience or show error
        setError('Cuenta no encontrada. Crea una cuenta nueva primero.');
        return;
      }

      if (found.password && found.password !== password && !found.isGoogle) {
        setError('Contraseña incorrecta.');
        return;
      }

      setCurrentUser(found);
      const userData = getUserData(found.email);
      if (userData.isFirstTime && userData.monthlyBudget === 0) {
        onNewAccountSetupNeeded(found);
      } else {
        onLoginSuccess(found);
      }
    }
  };

  const handleGoogleLogin = () => {
    // Quick Google login simulation with demo or custom google account
    const googleEmail = 'wilson.paredes.google@gmail.com';
    const googleName = 'Wilson Paredes (Google)';
    const normalizedEmail = googleEmail.toLowerCase();

    let users = getRegisteredUsers();
    let found = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!found) {
      found = {
        email: normalizedEmail,
        name: googleName,
        isGoogle: true,
      };
      users.push(found);
      saveRegisteredUsers(users);

      saveUserData(normalizedEmail, {
        monthlyBudget: 0,
        totalIncome: 0,
        totalExpenses: 0,
        transactions: [],
        isFirstTime: true,
      });
      setCurrentUser(found);
      onNewAccountSetupNeeded(found);
    } else {
      setCurrentUser(found);
      const userData = getUserData(found.email);
      if (userData.isFirstTime && userData.monthlyBudget === 0) {
        onNewAccountSetupNeeded(found);
      } else {
        onLoginSuccess(found);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 selection:bg-[#5B3DF5] selection:text-white">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#5B3DF5]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 shadow-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#5B3DF5] to-purple-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#5B3DF5]/30 text-white text-2xl font-black">
            $
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Mi Presupuesto Mensual</h1>
          <p className="text-xs text-slate-400 mt-1">Control financiero personal y aislado por cuenta</p>
        </div>

        {/* Google Quick Login Button */}
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full bg-white hover:bg-slate-100 text-slate-900 font-bold py-3.5 px-4 rounded-2xl text-sm shadow-md transition-all flex items-center justify-center space-x-3 mb-6 cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.12 0 9.83 0 12s.43 3.88 1.18 5.39l4.09-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          <span>Entrar rápido con Google</span>
        </button>

        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-slate-800 w-full" />
          <span className="absolute bg-slate-900 px-3 text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
            O con email
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">Nombre Completo</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Wilson Paredes"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">Correo Electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase mb-1.5">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#5B3DF5] hover:bg-[#4a2fe0] text-white py-3.5 rounded-2xl text-sm font-bold shadow-lg shadow-[#5B3DF5]/30 transition-all flex items-center justify-center space-x-2 cursor-pointer mt-2"
          >
            <span>{isSignUp ? 'Crear cuenta nueva' : 'Iniciar Sesión'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-400">
          {isSignUp ? '¿Ya tienes una cuenta?' : '¿No tienes una cuenta?'}{' '}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-purple-400 font-bold hover:underline ml-1"
          >
            {isSignUp ? 'Inicia sesión aquí' : 'Crea una aquí'}
          </button>
        </div>
      </div>
    </div>
  );
};
