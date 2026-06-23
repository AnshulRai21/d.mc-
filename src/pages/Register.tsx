import React, { useState } from 'react';
import { Gamepad2, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validations
    if (!form.fullName.trim() || form.fullName.trim().split(/\s+/).length < 2) {
      setError('Please enter your full first and last name.');
      return;
    }

    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(form.email)) {
      setError('Please provide a valid email address.');
      return;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(form.mobileNumber)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (form.password.length < 8) {
      setError('Passwords must be at least 8 characters long.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          mobileNumber: form.mobileNumber,
          password: form.password,
        }),
      });
      const data = await res.json();
      
      if (data.success) {
        login(data.token, data.user);
        // Customer role assigned, redirect straight to Complete Profile Page
        navigate('/profile?tab=setup');
      } else {
        setError(data.message || 'An error occurred during registration.');
      }
    } catch (err: any) {
       setError(err.message || 'Server error occurred.');
    } finally {
       setLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#0a0a0b] flex flex-col items-center justify-center min-h-screen text-white relative overflow-hidden py-12 px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/5 via-[#0a0a0b] to-[#0a0a0b] pointer-events-none" />
      
      {/* Logo at Top */}
      <Link to="/" className="flex items-center gap-2 mb-8 group select-none">
        <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
          <Gamepad2 className="w-6 h-6 text-black" />
        </div>
        <span className="text-xl font-black uppercase tracking-tight text-white group-hover:text-amber-400 transition-colors">
          ELITE<span className="text-amber-500">MARKET</span>
        </span>
      </Link>

      {/* Register Control Card */}
      <div className="w-full max-w-[440px] bg-[#111113] border border-white/10 rounded-2xl p-8 shadow-2xl relative z-10">
        <h1 className="text-2xl font-semibold text-left mb-6 text-slate-100">Create Account</h1>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs mb-5 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-slate-300">Your name</label>
            <input
              required
              id="reg-fullname"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="First and last name"
              className="w-full bg-[#161619] border border-white/10 hover:border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-slate-300">Email address</label>
            <input
              required
              id="reg-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="e.g., mail@example.com"
              className="w-full bg-[#161619] border border-white/10 hover:border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Mobile Phone Number */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-slate-300">Mobile number</label>
            <input
              required
              id="reg-mobile"
              type="text"
              value={form.mobileNumber}
              onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
              placeholder="10-digit mobile number"
              className="w-full bg-[#161619] border border-white/10 hover:border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Password */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-slate-300">Password</label>
            <div className="relative">
              <input
                required
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                className="w-full bg-[#161619] border border-white/10 hover:border-white/20 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1 text-left">
            <label className="text-xs font-bold text-slate-300">Passwords match check</label>
            <input
              required
              id="reg-confirmpassword"
              type={showPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter password"
              className="w-full bg-[#161619] border border-white/10 hover:border-white/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-black rounded-xl text-sm font-bold uppercase tracking-wider transition-colors shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 select-none"
          >
            {loading ? 'Creating Account...' : 'Create your EliteMarket account'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Continue with Google */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/5" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
            <span className="bg-[#111113] px-3.5 text-slate-500 font-semibold">Or</span>
          </div>
        </div>

        <button
          onClick={() => setError('Google signup is standard in production. Use credentials above.')}
          type="button"
          className="w-full py-3 bg-[#161619] text-slate-200 border border-white/10 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#1f1f23] transition-all flex items-center justify-center gap-3 cursor-pointer select-none"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Google oauth sign up
        </button>

        {/* Existing account link */}
        <p className="text-center text-xs text-slate-400 mt-6 font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-500 hover:text-amber-400 font-bold ml-1 transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
