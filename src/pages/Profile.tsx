import React, { useState, useEffect } from 'react';
import { Camera, Save, Shield, Bell, User as UserIcon, Clock, CheckCircle, Package, AlertCircle, MapPin } from 'lucide-react';
import { useAuth } from '../components/auth/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import ProfileAvatar from '../components/ProfileAvatar';

export default function Profile() {
  const { tab } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'notifications' | 'orders' | 'setup' | 'vendor-status'>('general');
  const { user, updateUser, logout } = useAuth();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [vendorApp, setVendorApp] = useState<any>(null);
  const [loadingVendorApp, setLoadingVendorApp] = useState(false);

  const fetchVendorApp = async () => {
    try {
      setLoadingVendorApp(true);
      const token = localStorage.getItem('token');
      const res = await fetch('/api/vendors/application', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setVendorApp(data.application);
      }
    } catch (e) {
      console.error("Failed to load vendor application status", e);
    } finally {
      setLoadingVendorApp(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchVendorApp();
    }
  }, [user]);

  // Setup/Wizard Form State
  const [setupForm, setSetupForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    country: '',
    state: '',
    city: '',
    bio: ''
  });
  const [setupMessage, setSetupMessage] = useState('');
  const [setupError, setSetupError] = useState('');
  const [savingSetup, setSavingSetup] = useState(false);

  // Initialize form state
  useEffect(() => {
    if (user) {
      setSetupForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone === '0000000000' ? '' : user.phone || '',
        country: (user as any).country || '',
        state: (user as any).state || '',
        city: (user as any).city || '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  // Read search parameter tab
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabQuery = urlParams.get('tab');
    if (tab) {
      setActiveTab(tab as any);
    } else if (tabQuery) {
      setActiveTab(tabQuery as any);
    }
  }, [tab, window.location.search]);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const getCompletionPercentage = () => {
    let score = 0;
    if (user?.firstName && user?.lastName) score += 20;
    if (user?.phone && user?.phone !== '0000000000') score += 20;
    if ((user as any)?.country) score += 15;
    if ((user as any)?.state) score += 15;
    if ((user as any)?.city) score += 15;
    if (user?.profileImage) score += 10;
    if (user?.bio) score += 5;
    return score;
  };

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (e) {
       console.error("Failed to load orders", e);
    }
  };

  const cancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        alert('Order cancelled successfully. Refund credited to wallet.');
        fetchOrders();
      } else {
        alert(data.message || 'Cancellation failed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      setIsUploading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/avatar', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        updateUser({ ...user!, profileImage: data.user.profileImage });
      } else {
        alert(data.message || 'Failed to upload image');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    try {
      setIsUploading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/users/avatar', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        updateUser({ ...user!, profileImage: null });
      } else {
        alert(data.message || 'Failed to remove image');
      }
    } catch (error) {
      console.error('Error removing image:', error);
      alert('Error removing image');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm('Are you strictly sure you want to permanently delete your account? This action cannot be undone.')) {
      return;
    }
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users/profile', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        alert('Account deleted successfully.');
        logout();
        navigate('/');
      } else {
        alert(data.message || 'Failed to delete account');
      }
    } catch (e) {
      console.error(e);
      alert('An error occurred while deleting account');
    }
  };

  // Setup Wizard / Profile updates
  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupMessage('');
    setSetupError('');
    setSavingSetup(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(setupForm)
      });
      const data = await res.json();
      if (data.success) {
        updateUser(data.user);
        setSetupMessage('Profile completed successfully!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSetupError(data.message || 'Failed to update profile.');
      }
    } catch (err: any) {
      setSetupError(err.message || 'An error occurred while updating profile.');
    } finally {
      setSavingSetup(false);
    }
  };

  if (!user) {
    return <div className="flex-1 flex flex-col items-center justify-center text-white py-20">Loading profile...</div>;
  }

  const completionPct = getCompletionPercentage();

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10 relative">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header section with Dynamic Progress Bar */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 bg-[#111113] border border-white/10 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="relative group shrink-0" onClick={handleImageClick}>
               <input 
                 type="file" 
                 accept="image/*" 
                 className="hidden" 
                 ref={fileInputRef} 
                 onChange={handleImageUpload} 
               />
               <div className="w-24 h-24 rounded-2xl border border-white/10 overflow-hidden bg-slate-800 relative shadow-2xl flex items-center justify-center cursor-pointer">
                  <ProfileAvatar
                    profileImage={user.profileImage}
                    firstName={user.firstName}
                    lastName={user.lastName}
                    size="custom"
                    className={`w-full h-full rounded-2xl object-cover ${isUploading ? 'opacity-50' : ''}`}
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-sm">
                     <Camera className="w-6 h-6 text-white" />
                  </div>
                  {isUploading && (
                     <div className="absolute inset-0 flex items-center justify-center bg-black/45">
                       <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                     </div>
                  )}
               </div>
            </div>
            <div className="flex flex-col gap-1 text-center">
               <button
                 onClick={handleImageClick}
                 disabled={isUploading}
                 className="text-[10px] uppercase tracking-widest font-bold text-amber-500 hover:text-amber-400 cursor-pointer disabled:opacity-50 select-none"
               >
                 {user.profileImage ? 'Change Photo' : 'Upload Photo'}
               </button>
               {user.profileImage && (
                 <button
                   onClick={handleRemoveImage}
                   disabled={isUploading}
                   className="text-[10px] uppercase tracking-widest font-bold text-rose-500 hover:text-rose-400 cursor-pointer disabled:opacity-50 select-none"
                 >
                   Remove Photo
                 </button>
               )}
            </div>
          </div>
          <div className="flex-1">
             <h2 className="text-3xl font-black uppercase tracking-tight">{user.firstName} {user.lastName}</h2>
             <p className="text-sm font-mono text-amber-500 mb-2">@{user.firstName?.toLowerCase()}_{user.lastName?.toLowerCase() || 'user'}</p>
             <p className="text-xs text-slate-400 max-w-lg mb-4">
               {user.bio || "Welcome to EliteMarket! Complete your account profile to securely purchase products, manage shipping addresses, and unlock reward tiers."}
             </p>
             
             {/* Progress Info */}
             <div className="space-y-2 max-w-md">
                <div className="flex items-center justify-between text-xs">
                   <span className="font-bold text-slate-400 uppercase tracking-wider">Profile Setup Progress</span>
                   <span className="font-mono font-bold text-amber-500">{completionPct}% Completed</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden border border-white/5">
                   <div 
                     className="bg-amber-500 h-2.5 rounded-full transition-all duration-500" 
                     style={{ width: `${completionPct}%` }}
                   />
                </div>
                {completionPct < 100 && (
                  <button 
                    onClick={() => { setActiveTab('setup'); navigate('/profile?tab=setup'); }}
                    className="text-[10px] text-amber-500 hover:text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1.5"
                  >
                     <CheckCircle className="w-3 h-3 text-amber-500" /> Complete pending setup steps
                  </button>
                )}
             </div>
          </div>
        </div>

        {/* Navigation Tab Heads */}
        <div className="flex flex-wrap items-center gap-6 border-b border-white/5">
          <button 
            onClick={() => { setActiveTab('setup'); navigate('/profile?tab=setup'); }}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'setup' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-white'}`}
          >
            Account Setup Wizard
          </button>
          <button 
            onClick={() => { setActiveTab('general'); navigate('/profile?tab=general'); }}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'general' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-white'}`}
          >
            General Details
          </button>
          <button 
            onClick={() => { setActiveTab('security'); navigate('/profile?tab=security'); }}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'security' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-white'}`}
          >
            Password & Security
          </button>
          <button 
            onClick={() => { setActiveTab('orders'); navigate('/profile?tab=orders'); }}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'orders' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-white'}`}
          >
            My Orders
          </button>
          <button 
            onClick={() => { setActiveTab('vendor-status'); navigate('/profile?tab=vendor-status'); }}
            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'vendor-status' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-500 hover:text-white'}`}
          >
            Vendor Status
          </button>
          <button 
            onClick={() => navigate('/addresses')}
            className="pb-4 text-xs font-bold uppercase tracking-widest transition-colors text-slate-500 hover:text-white"
          >
            My Addresses
          </button>
        </div>

        {/* Setup Wizard Form Tab */}
        {activeTab === 'setup' && (
          <form onSubmit={handleSetupSubmit} className="space-y-6">
            <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-6">
              <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                 <UserIcon className="w-5 h-5 text-amber-500" />
                 <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">
                    Quick Profile Wizard
                 </h3>
              </div>

              {setupMessage && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs flex items-center gap-2">
                   <CheckCircle className="w-4 h-4 shrink-0" />
                   {setupMessage}
                </div>
              )}

              {setupError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs flex items-center gap-2">
                   <AlertCircle className="w-4 h-4 shrink-0" />
                   {setupError}
                </div>
              )}

              {/* Progress Completion Milestone message */}
              <div className="p-4 bg-amber-500/5 rounded-xl border border-amber-500/10 text-xs text-slate-300 leading-relaxed">
                Step-by-step assistant for registering your delivery details. Complete your full layout details to enable secure Stripe and Wallet payments.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                   <label className="text-[10px] font-bold uppercase text-slate-400">First Name <span className="text-amber-500">*</span></label>
                   <input 
                     required
                     type="text" 
                     value={setupForm.firstName} 
                     onChange={(e) => setSetupForm({ ...setupForm, firstName: e.target.value })} 
                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors" 
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-bold uppercase text-slate-400">Last Name <span className="text-amber-500">*</span></label>
                   <input 
                     required
                     type="text" 
                     value={setupForm.lastName} 
                     onChange={(e) => setSetupForm({ ...setupForm, lastName: e.target.value })} 
                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors" 
                   />
                </div>
              </div>

              <div className="space-y-1">
                 <label className="text-[10px] font-bold uppercase text-slate-400">Mobile Phone Number <span className="text-amber-500">*</span></label>
                 <input 
                   required
                   type="tel" 
                   value={setupForm.phone} 
                   onChange={(e) => setSetupForm({ ...setupForm, phone: e.target.value })} 
                   placeholder="10-digit mobile number"
                   className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors" 
                 />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                   <label className="text-[10px] font-bold uppercase text-slate-400 font-mono">Country <span className="text-amber-500">*</span></label>
                   <input 
                     required
                     type="text" 
                     value={setupForm.country} 
                     onChange={(e) => setSetupForm({ ...setupForm, country: e.target.value })} 
                     placeholder="e.g. India"
                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" 
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-bold uppercase text-slate-400 font-mono">State <span className="text-amber-500">*</span></label>
                   <input 
                     required
                     type="text" 
                     value={setupForm.state} 
                     onChange={(e) => setSetupForm({ ...setupForm, state: e.target.value })} 
                     placeholder="State/Province"
                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" 
                   />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-bold uppercase text-slate-400 font-mono">City <span className="text-amber-500">*</span></label>
                   <input 
                     required
                     type="text" 
                     value={setupForm.city} 
                     onChange={(e) => setSetupForm({ ...setupForm, city: e.target.value })} 
                     placeholder="City"
                     className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-all" 
                   />
                </div>
              </div>

              <div className="space-y-1">
                 <div className="flex items-center justify-between">
                    <label className="text-[10px] font-bold uppercase text-slate-400">Bio <span className="text-slate-500">(Optional)</span></label>
                    <span className="text-[9px] text-slate-500 font-mono">Increases completion score</span>
                 </div>
                 <textarea 
                   rows={3} 
                   value={setupForm.bio} 
                   onChange={(e) => setSetupForm({ ...setupForm, bio: e.target.value })} 
                   placeholder="Describe your gaming setups, gaming preferences..."
                   className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors resize-none" 
                 />
              </div>
            </div>

            <div className="flex justify-end pt-2">
               <button 
                 type="submit"
                 disabled={savingSetup}
                 className="bg-amber-500 hover:bg-amber-400 text-black px-6 py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-lg shadow-amber-500/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
               >
                  {savingSetup ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Wizard Changes
                    </>
                  )}
               </button>
            </div>
          </form>
        )}

        {/* General Details Form Tab */}
        {activeTab === 'general' && (
          <form onSubmit={handleSetupSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <UserIcon className="w-4 h-4 text-amber-500" /> Personal Information
                   </h3>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">First Name</label>
                         <input 
                           type="text" 
                           value={setupForm.firstName} 
                           onChange={(e) => setSetupForm({ ...setupForm, firstName: e.target.value })} 
                           className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                         />
                      </div>
                      <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">Last Name</label>
                         <input 
                           type="text" 
                           value={setupForm.lastName} 
                           onChange={(e) => setSetupForm({ ...setupForm, lastName: e.target.value })} 
                           className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                         />
                      </div>
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                      <input type="email" value={user.email} className="w-full bg-black/40 border border-white/5 rounded-lg px-4 py-2.5 text-sm text-slate-500 focus:outline-none cursor-not-allowed" readOnly />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Bio</label>
                      <textarea 
                        rows={3} 
                        value={setupForm.bio} 
                        onChange={(e) => setSetupForm({ ...setupForm, bio: e.target.value })} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 resize-none" 
                      />
                   </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                     <MapPin className="w-4 h-4 text-amber-500" /> Location Details
                   </h3>
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                      <input 
                        type="tel" 
                        value={setupForm.phone} 
                        onChange={(e) => setSetupForm({ ...setupForm, phone: e.target.value })} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                      />
                   </div>
                   <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Country</label>
                      <input 
                        type="text" 
                        value={setupForm.country} 
                        onChange={(e) => setSetupForm({ ...setupForm, country: e.target.value })} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                      />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">State</label>
                         <input 
                           type="text" 
                           value={setupForm.state} 
                           onChange={(e) => setSetupForm({ ...setupForm, state: e.target.value })} 
                           className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                         />
                      </div>
                      <div className="space-y-1">
                         <label className="text-[10px] font-bold text-slate-400 uppercase">City</label>
                         <input 
                           type="text" 
                           value={setupForm.city} 
                           onChange={(e) => setSetupForm({ ...setupForm, city: e.target.value })} 
                           className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500" 
                         />
                      </div>
                   </div>
                </div>
                
                <div className="flex justify-end pt-4">
                   <button 
                     type="submit"
                     disabled={savingSetup}
                     className="bg-amber-500 hover:bg-amber-400 text-black px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors shadow-lg shadow-amber-500/10 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                   >
                      <Save className="w-4 h-4" /> Save Changes
                   </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-500" /> Account Security
               </h3>
               <p className="text-sm text-slate-400 mb-4">Manage your password and security settings below.</p>
               <button 
                 type="button"
                 onClick={() => alert('Password recovery links have been disabled in the offline/sandbox workspace.')}
                 className="bg-black border border-white/10 hover:border-amber-500/50 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
               >
                 Change Password
               </button>
            </div>
            
            <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-6 space-y-4">
               <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">Danger Zone</h3>
               <p className="text-sm text-white/70 max-w-xl mb-4">
                 Permanently delete your account and all associated data. This action cannot be undone and you will lose access to your purchases.
               </p>
               <button 
                 onClick={deleteAccount}
                 className="bg-red-500/10 hover:bg-red-500/30 text-red-500 hover:text-white border border-red-500/30 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2"
               >
                  Delete Account
               </button>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
             <h3 className="text-xl font-bold font-mono text-amber-400 flex items-center gap-2">
               <Package className="w-5 h-5 text-amber-500" /> Order History
             </h3>
             {orders.length === 0 ? (
                 <p className="text-slate-500 text-sm bg-[#111113] border border-white/10 p-6 rounded-2xl">You haven't ordered any items yet.</p>
             ) : (
                 <div className="space-y-4">
                     {orders.map(order => (
                          <div key={order._id} className="bg-[#111113] border border-white/5 rounded-xl p-6">
                             <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 border-b border-white/5 pb-4">
                                 <div>
                                    <p className="text-xs font-mono text-amber-500">{order.orderNumber || order.orderId || order._id}</p>
                                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</p>
                                 </div>
                                 <div className="mt-2 md:mt-0 shadow-lg px-3 py-1 rounded bg-black/50 border border-white/5 text-xs font-bold uppercase">
                                    Status: <span className={order.status === 'completed' ? 'text-emerald-400' : order.status === 'cancelled' ? 'text-red-400' : 'text-amber-400'}>{order.status}</span>
                                 </div>
                             </div>
                             <div className="space-y-4">
                                 {order.items?.map((item: any) => (
                                     <div key={item._id} className="flex gap-4 items-center">
                                        <div className="w-16 h-16 rounded bg-black flex-shrink-0 overflow-hidden border border-white/5">
                                            <img src={item.product?.media?.mainImage?.url || item.product?.images?.[0] || 'https://via.placeholder.com/64'} alt={item.product?.productName} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-bold text-sm truncate">{item.product?.productName || item.productName || 'Unknown Product'}</h4>
                                            <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                                            {item.deliveredKeys && item.deliveredKeys.length > 0 && order.status === 'completed' && (
                                               <div className="mt-2">
                                                  <p className="text-[10px] font-mono text-amber-500 uppercase mb-1">Delivered Keys:</p>
                                                  {item.deliveredKeys.map((k: string, i: number) => (
                                                      <div key={i} className="text-xs font-mono bg-black/50 border border-white/5 px-2 py-1 rounded w-fit mb-1 inline-block mr-2">{k}</div>
                                                  ))}
                                               </div>
                                            )}
                                            {/* Alternate delivery list */}
                                            {item.digitalDelivery?.deliveryKeys && item.digitalDelivery.deliveryKeys.length > 0 && order.status === 'completed' && (
                                               <div className="mt-2">
                                                  <p className="text-[10px] font-mono text-amber-500 uppercase mb-1">Delivered Keys:</p>
                                                  {item.digitalDelivery.deliveryKeys.map((kMap: any, i: number) => (
                                                      <div key={i} className="text-xs font-mono bg-black/50 border border-white/5 px-2 py-1 rounded w-fit mb-1 inline-block mr-2">{kMap.key}</div>
                                                  ))}
                                               </div>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold font-mono">₹{item.totalPrice || item.subtotal}</p>
                                        </div>
                                     </div>
                                 ))}
                             </div>
                             <div className="mt-6 flex items-center justify-between pt-4 border-t border-white/5">
                                 <p className="font-bold font-mono text-lg">Total: ₹{order.pricing?.total || order.totalAmount}</p>
                                 {order.status !== 'cancelled' && (
                                    <button 
                                       onClick={() => cancelOrder(order._id)}
                                       className="text-xs font-bold uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                                    >
                                        Cancel Order
                                    </button>
                                 )}
                             </div>
                          </div>
                     ))}
                 </div>
             )}
          </div>
        )}

        {activeTab === 'vendor-status' && (
          <div className="space-y-6">
             <h3 className="text-xl font-bold font-mono text-amber-500 flex items-center gap-2">
               <Shield className="w-5 h-5 text-amber-500" /> Vendor Onboarding Hub
             </h3>
             
             {loadingVendorApp ? (
               <div className="p-10 bg-[#111113] border border-white/5 rounded-2xl flex items-center justify-center font-mono text-xs text-slate-400">
                  Synchronizing application data from secure ledger...
               </div>
             ) : !vendorApp ? (
               <div className="bg-[#111113] border border-white/5 rounded-2xl p-8 text-center space-y-4">
                 <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-500/10 text-amber-500">
                   <Shield className="w-6 h-6" />
                 </div>
                 <div>
                   <h4 className="text-base font-bold text-slate-200">Become an Elite Seller</h4>
                   <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                     You are not currently enrolled in our Vendor program. Apply now to sell license keys and digital services directly to our active marketplace community.
                   </p>
                 </div>
                 <button 
                   onClick={() => navigate('/vendor')}
                   className="bg-amber-500 hover:bg-amber-400 text-black px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                 >
                   Start Seller Application
                 </button>
               </div>
             ) : (
                <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 md:p-8 space-y-6">
                  {/* Status Banner */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
                    <div className="space-y-1">
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Application Status</p>
                      <div className="flex items-center gap-2">
                        {vendorApp.applicationStatus === 'Draft' && (
                          <span className="bg-slate-500/10 text-slate-400 border border-slate-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Draft</span>
                        )}
                        {vendorApp.applicationStatus === 'Pending' && (
                          <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Pending Review</span>
                        )}
                        {vendorApp.applicationStatus === 'Under Review' && (
                          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Under Survey</span>
                        )}
                        {vendorApp.applicationStatus === 'Approved' && (
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Approved</span>
                        )}
                        {vendorApp.applicationStatus === 'Rejected' && (
                          <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Rejected</span>
                        )}
                        {vendorApp.applicationStatus === 'Suspended' && (
                          <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-widest">Suspended</span>
                        )}
                        <span className="text-xs text-slate-400 font-mono">Last updated: {new Date(vendorApp.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div>
                      {vendorApp.applicationStatus === 'Approved' ? (
                        <button 
                          onClick={() => navigate('/vendor')}
                          className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                        >
                          Go To Vendor Dashboard
                        </button>
                      ) : (
                        <button 
                          onClick={() => navigate('/vendor')}
                          className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
                        >
                          {vendorApp.applicationStatus === 'Draft' ? 'Continue Application' : 'View Application Details'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Reject Reason or details banner */}
                  {vendorApp.applicationStatus === 'Rejected' && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-5 rounded-xl space-y-2">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <AlertCircle className="w-5 h-5" />
                        <span>Rejection Notes from Administration</span>
                      </div>
                      <p className="text-xs text-rose-300 pl-7 leading-relaxed font-mono">
                        "{vendorApp.rejectionReason || 'No specific reasons provided.'}"
                      </p>
                      <div className="pt-2 pl-7">
                        <button 
                          onClick={() => navigate('/vendor')}
                          className="bg-rose-500 text-black hover:bg-rose-400 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors"
                        >
                          Modify & Reapply
                        </button>
                      </div>
                    </div>
                  )}

                  {vendorApp.applicationStatus === 'Pending' && (
                    <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 p-5 rounded-xl space-y-1">
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <Clock className="w-5 h-5 animate-pulse" />
                        <span>Surveillance Active</span>
                      </div>
                      <p className="text-xs text-amber-400/80 leading-relaxed pl-7">
                        Your business profile and verification credentials are under surveillance. Our administration team manually inspects accounts to prevent key recycling. Please hold.
                      </p>
                    </div>
                  )}

                  {/* Summary of Info */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/45 p-6 rounded-xl border border-white/5">
                    <div className="space-y-4">
                      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Onboarded Corporate Profile</h4>
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Legal Full Name:</span>
                          <span className="text-slate-300 font-bold">{vendorApp.fullName}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Contact Email:</span>
                          <span className="text-slate-300">{vendorApp.email}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Registered Phone:</span>
                          <span className="text-slate-300">{vendorApp.mobileNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Brand Ledger Status</h4>
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Sovereign Store:</span>
                          <span className="text-slate-300 font-bold text-amber-500">{vendorApp.storeName}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Category:</span>
                          <span className="text-slate-300">{vendorApp.storeCategory}</span>
                        </div>
                        <div className="flex justify-between py-1 border-b border-white/5">
                          <span className="text-slate-500">Business Structure:</span>
                          <span className="text-slate-300">{vendorApp.businessType}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
             )}
          </div>
        )}

      </div>
    </div>
  );
}
