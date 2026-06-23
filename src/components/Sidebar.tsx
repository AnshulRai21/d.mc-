import React from 'react';
import { Gamepad2, Flame, Laptop, Sparkles, Gift, ShieldAlert, Store, Heart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';

export default function Sidebar({ isOpen, toggleSidebar }: { isOpen: boolean, toggleSidebar?: () => void }) {
  const location = useLocation();
  const { user } = useAuth();
  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className={`bg-[#0a0a0b] border-r border-white/5 transition-all duration-300 ease-in-out flex flex-col z-30 relative shrink-0 overflow-hidden ${isOpen ? 'w-64 flex' : 'w-0 md:w-20 hidden md:flex'}`}>
      <nav className="flex-1 overflow-y-auto py-6 space-y-2 px-3 scrollbar-none">
         <div className="space-y-1 mb-6">
            {isOpen && <span className="px-3 text-[9px] font-bold text-slate-600 uppercase tracking-widest block mb-2">Discover</span>}
            <Link to="/store" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${isActive('/store') ? 'bg-cyan-500/10 text-cyan-400 font-bold' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Gamepad2 className="w-5 h-5 shrink-0" />
              {isOpen && <span className="text-sm whitespace-nowrap">Store Front</span>}
            </Link>
            <Link to="/profile/wishlist" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${isActive('/profile/wishlist') ? 'bg-rose-500/10 text-rose-400 font-bold' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
              <Heart className="w-5 h-5 shrink-0" />
              {isOpen && <span className="text-sm whitespace-nowrap">Wishlist</span>}
            </Link>
            <Link to="/store?deals=true" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-rose-500/70 hover:bg-rose-500/10 hover:text-rose-400`}>
              <Flame className="w-5 h-5 shrink-0 animate-pulse" />
              {isOpen && <span className="text-sm whitespace-nowrap">Flash Deals</span>}
            </Link>
         </div>

         <div className="space-y-1 mb-6">
            {isOpen && <span className="px-3 text-[9px] font-bold text-slate-600 uppercase tracking-widest block mb-2">Categories</span>}
            <Link to="/store?category=game_key" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-slate-400 hover:bg-white/5 hover:text-white`}>
              <Laptop className="w-5 h-5 shrink-0" />
              {isOpen && <span className="text-sm whitespace-nowrap">PC Games</span>}
            </Link>
            <Link to="/store?category=subscription" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-slate-400 hover:bg-white/5 hover:text-white`}>
              <Sparkles className="w-5 h-5 shrink-0" />
              {isOpen && <span className="text-sm whitespace-nowrap">Subscriptions</span>}
            </Link>
            <Link to="/store?category=gift_card" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer text-slate-400 hover:bg-white/5 hover:text-white`}>
              <Gift className="w-5 h-5 shrink-0" />
              {isOpen && <span className="text-sm whitespace-nowrap">Gift Cards</span>}
            </Link>
         </div>

         {user && (user.role === 'vendor' || user.role === 'admin') && (
         <div className="space-y-1 mb-6">
            {isOpen && <span className="px-3 text-[9px] font-bold text-slate-600 uppercase tracking-widest block mb-2">Management</span>}
            {user.role === 'vendor' && (
              <Link to="/vendor" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${isActive('/vendor') ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                <Store className="w-5 h-5 shrink-0" />
                {isOpen && <span className="text-sm whitespace-nowrap">Vendor Terminal</span>}
              </Link>
            )}
            {user.role === 'admin' && (
              <Link to="/admin" className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition cursor-pointer ${isActive('/admin') ? 'bg-fuchsia-500/10 text-fuchsia-400 font-bold' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                <ShieldAlert className="w-5 h-5 shrink-0" />
                {isOpen && <span className="text-sm whitespace-nowrap">Admin Command</span>}
              </Link>
            )}
         </div>
         )}
      </nav>
    </aside>
  );
}
