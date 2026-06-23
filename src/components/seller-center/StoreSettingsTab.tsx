import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  Share2, 
  ShieldCheck, 
  FileText,
  Save,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { StoreProfile } from './types';

export default function StoreSettingsTab() {
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Settle brand profile fields matching database schema
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('');
  const [banner, setBanner] = useState('');
  
  // Policies
  const [refundPolicy, setRefundPolicy] = useState('');
  const [shippingPolicy, setShippingPolicy] = useState('');

  // Contact Info
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  // Social Links
  const [twitter, setTwitter] = useState('');
  const [facebook, setFacebook] = useState('');
  const [instagram, setInstagram] = useState('');
  const [youtube, setYoutube] = useState('');

  const fetchStoreSettings = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/vendors/my-store', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success && res.data.store) {
        const s = res.data.store;
        setStoreName(s.storeName || '');
        setDescription(s.description || '');
        setLogo(s.logo || '');
        setBanner(s.banner || '');
        
        // Policies
        setRefundPolicy(s.policies?.refundPolicy || 'No refunds or charges are authorized on revealed digital licenses.');
        setShippingPolicy(s.policies?.shippingPolicy || 'Instant digital delivery to registered buyer email.');

        // Contact Info
        setEmail(s.contactInfo?.email || '');
        setPhone(s.contactInfo?.phone || '');
        setAddress(s.contactInfo?.address || '');

        // Social Links
        setTwitter(s.socialLinks?.twitter || '');
        setFacebook(s.socialLinks?.facebook || '');
        setInstagram(s.socialLinks?.instagram || '');
        setYoutube(s.socialLinks?.youtube || '');
      }
    } catch (err: any) {
      console.error('Fetch store error:', err);
      setErrorMsg('Failed to load store credentials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreSettings();
  }, []);

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSaveLoading(true);

    const token = localStorage.getItem('token');
    try {
      const res = await axios.put('/api/vendors/store', {
        storeName,
        description,
        logo,
        banner,
        refundPolicy,
        shippingPolicy,
        email,
        phone,
        address,
        twitter,
        facebook,
        instagram,
        youtube
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.success) {
        setSuccessMsg('Store profile and corporate descriptors consolidated successfully on blockchain ledger.');
        fetchStoreSettings();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update store settings.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-xs font-mono text-slate-500">
        Loading secure credentials, reading database...
      </div>
    );
  }

  return (
    <div id="seller-identity-settings" className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Messaging alerts */}
      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSaveStoreSettings} className="space-y-6">
        
        {/* Row 1: Brand & Desc */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl col-span-2 space-y-4">
            <h4 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">1. Brand Identity</h4>
            
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Commercial Storefront Name *</label>
              <input 
                type="text"
                required
                value={storeName}
                onChange={e => setStoreName(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Bio Description / Brand Pitch</label>
              <textarea 
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe your studio's game production and accessory sourcing operations..."
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 resize-none"
              />
            </div>
          </div>

          <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl h-max space-y-4">
            <h4 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">2. Brand Assets</h4>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Brand Logo Cover URL</label>
              <input 
                type="url"
                placeholder="Logo URL link"
                value={logo}
                onChange={e => setLogo(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Profile Banner Cover URL</label>
              <input 
                type="url"
                placeholder="Wide banner URL link"
                value={banner}
                onChange={e => setBanner(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
              />
            </div>
          </div>

        </div>

        {/* Row 2: Contacts & Policies */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl space-y-4">
            <h4 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">3. Sourcing Contacts</h4>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Representative Support Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500"><Mail className="w-3.5 h-3.5" /></span>
                <input 
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Physical Operations address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500"><MapPin className="w-3.5 h-3.5" /></span>
                <input 
                  type="text"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Contact Hotline Number</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500"><Phone className="w-3.5 h-3.5" /></span>
                <input 
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl space-y-4">
            <h4 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">4. Support Policies</h4>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Refund & Void Policies</label>
              <textarea 
                rows={2}
                value={refundPolicy}
                onChange={e => setRefundPolicy(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase block">Delivery Lead Disclosures</label>
              <textarea 
                rows={2}
                value={shippingPolicy}
                onChange={e => setShippingPolicy(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white resize-none"
              />
            </div>
          </div>

        </div>

        {/* Row 3: Social details */}
        <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl space-y-4">
          <h4 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">5. Social Media Channels</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase text-2xs block">X (Twitter) URL</label>
              <input 
                type="url"
                value={twitter}
                onChange={e => setTwitter(e.target.value)}
                placeholder="https://x.com/brand"
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase text-2xs block">Facebook Profile URL</label>
              <input 
                type="url"
                value={facebook}
                onChange={e => setFacebook(e.target.value)}
                placeholder="https://facebook.com/brand"
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase text-2xs block">Instagram Page URL</label>
              <input 
                type="url"
                value={instagram}
                onChange={e => setInstagram(e.target.value)}
                placeholder="https://instagram.com/brand"
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase text-2xs block">YouTube Channel URL</label>
              <input 
                type="url"
                value={youtube}
                onChange={e => setYoutube(e.target.value)}
                placeholder="https://youtube.com/brand"
                className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>

          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit"
            disabled={saveLoading}
            className="px-8 py-3 bg-cyan-400 hover:bg-cyan-300 text-black text-3xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg hover:shadow-cyan-400/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {saveLoading ? 'Consolidating Store Profile...' : 'Save Store Details'}
          </button>
        </div>

      </form>
    </div>
  );
}
