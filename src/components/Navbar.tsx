import React, { useState, useRef, useEffect } from 'react';
import { Menu, Search, Video, FileText, Bell, MessageSquare, Gamepad2, ShoppingCart, User, Settings, LogOut, Activity, ShieldAlert, MapPin } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { useCart } from './cart/CartContext';
import ProfileAvatar from './ProfileAvatar';

export default function Navbar({ toggleSidebar }: { toggleSidebar?: () => void }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Dynamic Address Display for Navbar
  const [navAddress, setNavAddress] = useState<any>(null);

  useEffect(() => {
    if (user) {
      const fetchNavAddress = async () => {
        try {
          const token = localStorage.getItem('token');
          const res = await fetch('/api/addresses', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success && data.addresses) {
            const def = data.addresses.find((a: any) => a.isDefault) || data.addresses[0];
            setNavAddress(def || null);
          }
        } catch (e) {
          console.error("Navbar address fetch error", e);
        }
      };
      fetchNavAddress();
    } else {
      setNavAddress(null);
    }
  }, [user, location.pathname]); // Refresh on navigation

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
     logout();
     setIsProfileOpen(false);
     navigate('/login');
  };
  
  return (
    <header className="bg-[#0A0A0B] border-b border-white/5 sticky top-0 z-50 h-20 px-4 md:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
         {toggleSidebar && (
           <button onClick={toggleSidebar} className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-amber-500 transition cursor-pointer">
              <Menu className="w-5 h-5" />
           </button>
         )}
         <Link to="/" className="flex items-center gap-3 group select-none">
           <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center border border-white/10 group-hover:scale-105 transition-transform shadow-lg shadow-amber-500/10">
             <Gamepad2 className="w-6 h-6 text-black" />
           </div>
           <div className="hidden sm:block">
             <h1 className="text-lg font-black tracking-tight text-white m-0 leading-tight">G-VAULT</h1>
             <span className="text-[9px] font-bold text-amber-500 uppercase tracking-widest block">Gaming Store</span>
           </div>
         </Link>

         {/* Deliver To section right next to Logo on desktop */}
         {user && (
            <Link 
              to="/addresses" 
              className="hidden md:flex items-center gap-2 hover:bg-white/5 border border-transparent hover:border-white/10 px-3 py-1.5 rounded-xl transition-all text-left shrink-0 ml-2"
              title="Manage Shipping Destinations"
            >
               <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
               <div className="leading-tight">
                  <span className="text-[9px] text-slate-500 uppercase font-black tracking-wider block">Deliver to</span>
                  <span className="text-xs font-bold text-slate-200 block truncate max-w-[120px]">
                     {navAddress ? `${navAddress.city}, ${navAddress.state}` : 'Add Address'}
                  </span>
               </div>
            </Link>
         )}
      </div>

      <div className="flex-1 max-w-xl hidden md:block">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-amber-500 transition-colors" />
          <input
            type="text"
            placeholder="Search thousands of games, DLCs, and keys..."
            className="w-full bg-[#111113] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-amber-500 focus:bg-[#161619] transition-all placeholder-slate-650 font-mono"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <Link to="/store" className="text-xs font-bold text-slate-400 hover:text-white uppercase tracking-widest hidden lg:block transition-colors">Catalog</Link>
        <Link to="/store?deals=true" className="text-xs font-bold text-slate-400 hover:text-amber-500 uppercase tracking-widest hidden lg:block transition-colors">Flash Deals</Link>
        
        <div className="h-6 w-px bg-white/10 hidden lg:block mx-1"></div>
        <Link to="/cart" className="relative p-2 text-slate-400 hover:text-amber-500 transition-colors">
          <ShoppingCart className="w-5 h-5" />
          {cart.length > 0 && (
            <span className="absolute top-0 right-0 w-4 h-4 bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center rounded-full">
              {cart.length}
            </span>
          )}
        </Link>
        
        <button 
          onClick={() => navigate('/updates')}
          className="p-2 rounded-full border bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all relative cursor-pointer" 
          title="Notifications & Updates"
        >
           <Bell className="w-4 h-4" />
           <span className="absolute top-0 right-0 w-2 h-2 bg-amber-500 rounded-full border border-[#0d0d0f]" />
        </button>

        {!user ? (
           <Link to="/login" className="px-4 py-2 bg-[#111113] border border-white/10 hover:border-white/20 hover:bg-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest text-amber-500 hover:text-amber-400 transition-colors">
              Sign In
           </Link>
        ) : (
           <>
              <div className="relative" ref={profileRef}>
                 <button 
                   onClick={() => setIsProfileOpen(!isProfileOpen)}
                   className="w-10 h-10 bg-slate-800 rounded-full border border-slate-700 overflow-hidden relative group shrink-0 cursor-pointer flex items-center justify-center focus:outline-none"
                 >
                   <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 to-orange-500/20 group-hover:opacity-100 opacity-0 transition-opacity z-10" />

                    <ProfileAvatar
                      profileImage={user?.profileImage}
                      firstName={user?.firstName}
                      lastName={user?.lastName}
                      size="custom"
                      className="w-full h-full"
                    />
                  </button>

                 {isProfileOpen && (
                   <div className="absolute right-0 mt-3 w-56 bg-[#111113] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                     <div className="px-4 py-3 border-b border-white/5 mb-2">
                        <p className="text-sm font-bold text-white">{user.firstName} {user.lastName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{user.email}</p>
                        <p className="text-[10px] text-amber-500 font-bold uppercase mt-1 tracking-widest">{user.role}</p>
                     </div>
                     <Link to="/profile" onClick={() => setIsProfileOpen(false)} className="px-4 py-2.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-3">
                        <User className="w-4 h-4" /> My Profile / Wizard
                     </Link>
                     <Link to="/addresses" onClick={() => setIsProfileOpen(false)} className="px-4 py-2.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-3">
                        <MapPin className="w-4 h-4" /> Delivery Addresses
                     </Link>
                     <Link to="/profile/orders" onClick={() => setIsProfileOpen(false)} className="px-4 py-2.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-3">
                        <FileText className="w-4 h-4" /> Order History
                     </Link>
                     
                     <div className="h-px bg-white/5 my-2" />
                     {user.role === 'admin' && (
                        <Link to="/admin" onClick={() => setIsProfileOpen(false)} className="px-4 py-2.5 text-xs text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors flex items-center gap-3">
                           <ShieldAlert className="w-4 h-4" /> Admin Controls
                        </Link>
                     )}
                     {(user.role === 'admin' || user.role === 'vendor' || user.role === 'user') && (
                          <Link to="/vendor" onClick={() => setIsProfileOpen(false)} className="px-4 py-2.5 text-xs text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 transition-colors flex items-center gap-3">
                             <Activity className="w-4 h-4" /> Vendor Terminal
                          </Link>
                      )}
                      
                     <div className="h-px bg-white/5 my-2" />
                     <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-xs text-rose-500/70 hover:text-rose-400 hover:bg-rose-500/10 transition-colors flex items-center gap-3 mt-1 cursor-pointer">
                        <LogOut className="w-4 h-4" /> Sign Out
                     </button>
                   </div>
                 )}
              </div>
           </>
        )}
      </div>
    </header>
  );
}
