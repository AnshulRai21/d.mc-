import React, { useState, useEffect } from 'react';
import { MapPin, Plus, Edit2, Trash2, CheckCircle2, Home, Briefcase, Info, AlertCircle, ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../components/auth/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Address {
  _id: string;
  fullName: string;
  mobileNumber: string;
  alternateMobileNumber?: string;
  houseNumber: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  addressType: 'home' | 'work' | 'other';
  isDefault: boolean;
}

export default function Addresses() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form Management
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    alternateMobileNumber: '',
    houseNumber: '',
    streetAddress: '',
    landmark: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    addressType: 'home' as 'home' | 'work' | 'other',
    isDefault: false
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchAddresses();
  }, [user]);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const res = await fetch('/api/addresses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const mappedAddresses = data.addresses.map((addr: any) => ({
          ...addr,
          mobileNumber: addr.mobileNumber || addr.phone || '',
          alternateMobileNumber: addr.alternateMobileNumber || addr.alternatePhone || '',
          streetAddress: addr.street || addr.streetAddress || ''
        }));
        setAddresses(mappedAddresses);
      } else {
        setError(data.message || 'Failed to retrieve addresses.');
      }
    } catch (err: any) {
      setError(err.message || 'Problem contacting server.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      fullName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '',
      mobileNumber: '',
      alternateMobileNumber: '',
      houseNumber: '',
      streetAddress: '',
      landmark: '',
      city: '',
      state: '',
      country: 'India',
      postalCode: '',
      addressType: 'home',
      isDefault: false
    });
    setEditId(null);
    setIsEditing(false);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Validations
    if (!form.fullName.trim() || !form.mobileNumber.trim() || !form.houseNumber.trim() || !form.streetAddress.trim() || !form.city.trim() || !form.state.trim() || !form.postalCode.trim() || !form.country.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!/^[0-9]{10}$/.test(form.mobileNumber.trim())) {
      setError('Mobile number must be a valid 10-digit number.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const url = editId ? `/api/addresses/${editId}` : '/api/addresses';
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          street: form.streetAddress
        })
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(editId ? 'Address updated successfully!' : 'New address added successfully!');
        resetForm();
        fetchAddresses();
      } else {
        setError(data.message || 'Failed to save address details.');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving address.');
    }
  };

  const handleEditClick = (addr: Address) => {
    setForm({
      fullName: addr.fullName,
      mobileNumber: addr.mobileNumber,
      alternateMobileNumber: addr.alternateMobileNumber || '',
      houseNumber: addr.houseNumber,
      streetAddress: addr.streetAddress || (addr as any).street || '',
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      country: addr.country,
      postalCode: addr.postalCode,
      addressType: addr.addressType,
      isDefault: addr.isDefault
    });
    setEditId(addr._id);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this address? This cannot be undone.')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/addresses/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Address removed.');
        fetchAddresses();
      } else {
        setError(data.message || 'Failed to delete address.');
      }
    } catch (err: any) {
      setError(err.message || 'Error deleting address.');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/addresses/${id}/default`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg('Default address updated.');
        fetchAddresses();
      } else {
        setError(data.message || 'Failed to select default address.');
      }
    } catch (err: any) {
      setError(err.message || 'Error configuring default selection.');
    }
  };

  return (
    <div className="flex-1 bg-[#0a0a0b] text-white p-6 md:p-10 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Nav Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(-1)} 
              className="p-2.5 bg-[#111113] border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tight text-white">My Addresses</h1>
              <p className="text-xs text-slate-400 font-mono">Manage and configure your default delivery destinations.</p>
            </div>
          </div>
          {!isEditing && (
            <button
              onClick={() => { resetForm(); setIsEditing(true); }}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          )}
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <p className="font-semibold">{successMsg}</p>
          </div>
        )}

        {/* Edit/Add Form Container */}
        {isEditing && (
          <form onSubmit={handleCreateOrUpdate} className="bg-[#111113] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6">
            <h2 className="text-sm font-bold text-amber-500 uppercase tracking-widest border-b border-white/5 pb-2">
              {editId ? 'Modify Address details' : 'Enter a new delivery address'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Receiver Name <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Full name of recipient"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Mobile Number <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="tel"
                  value={form.mobileNumber}
                  onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                  placeholder="10-digit mobile phone number"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Flat / House No. <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.houseNumber}
                  onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                  placeholder="Flat, House No., Apartment, Building"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Street Address / Area <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.streetAddress}
                  onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
                  placeholder="Street, Sector, Gali, Area"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Landmark</label>
                <input
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                  placeholder="e.g. Near petrol pump (Optional)"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Alternate Phone</label>
                <input
                  type="tel"
                  value={form.alternateMobileNumber}
                  onChange={(e) => setForm({ ...form, alternateMobileNumber: e.target.value })}
                  placeholder="Alternate mobile phone (Optional)"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">PIN / ZIP Code <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  placeholder="6-digit ZIP code"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">City <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">State <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="State/Province"
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Country <span className="text-amber-500">*</span></label>
                <input
                  required
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Address Type</label>
                <div className="flex gap-3">
                  {(['home', 'work', 'other'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, addressType: type })}
                      className={`flex-1 py-3 text-xs font-bold uppercase tracking-widest border rounded-xl transition-all cursor-pointer ${form.addressType === type ? 'bg-amber-500 border-amber-500 text-black' : 'bg-black/20 border-white/10 hover:border-white/20 text-slate-300'}`}
                    >
                      {type === 'home' && <Home className="w-3.5 h-3.5 inline mr-1" />}
                      {type === 'work' && <Briefcase className="w-3.5 h-3.5 inline mr-1" />}
                      {type === 'other' && <MapPin className="w-3.5 h-3.5 inline mr-1" />}
                      {type}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-end flex-wrap gap-2.5 py-1">
                <label className="flex items-center gap-2.5 cursor-pointer select-none pb-2">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
                    className="w-4 h-4 rounded border-white/10 bg-[#161619] text-amber-500 focus:ring-amber-500 focus:ring-offset-transparent cursor-pointer"
                  />
                  <span className="text-xs text-slate-300">Set as default shipping address</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/5 pt-4">
              <button
                type="button"
                onClick={resetForm}
                className="px-5 py-3 bg-[#1e1e22] text-xs font-bold text-slate-300 uppercase rounded-xl hover:bg-[#28282c] transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" /> {editId ? 'Save details' : 'Add to vault'}
              </button>
            </div>
          </form>
        )}

        {/* Existing Addresses List */}
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400 font-mono text-sm">
             Loading registered addresses from databases...
          </div>
        ) : addresses.length === 0 ? (
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-8 text-center space-y-4">
             <Info className="w-8 h-8 text-amber-500 mx-auto" />
             <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-300">No Shipping Address Saved</h3>
                <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                   According to checkout security regulations, you must register a certified address layout before continuing with orders.
                </p>
             </div>
             <button
               onClick={() => { resetForm(); setIsEditing(true); }}
               className="px-5 py-3 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-black hover:scale-101 active:scale-99 border border-amber-500/20 text-xs font-bold uppercase rounded-xl transition-all cursor-pointer inline-flex items-center gap-2"
             >
                <Plus className="w-4 h-4" /> Create First Address
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {addresses.map((addr) => (
                <div 
                  key={addr._id} 
                  className={`border rounded-2xl p-6 flex flex-col justify-between transition-all relative overflow-hidden bg-[#111113] ${addr.isDefault ? 'border-amber-500 shadow-xl shadow-amber-500/5' : 'border-white/5 hover:border-white/15'}`}
                >
                  <div className="space-y-3.5">
                     <div className="flex items-center justify-between">
                        {/* Address type tag and default flag */}
                        <div className="flex items-center gap-2 shrink-0">
                           <span className="text-[10px] bg-white/5 border border-white/10 rounded px-2 py-0.5 font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
                             {addr.addressType === 'home' && <Home className="w-3 h-3 text-amber-500" />}
                             {addr.addressType === 'work' && <Briefcase className="w-3 h-3 text-amber-500" />}
                             {addr.addressType === 'other' && <MapPin className="w-3 h-3 text-amber-500" />}
                             {addr.addressType}
                           </span>
                           {addr.isDefault && (
                             <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded px-2 py-0.5 font-bold uppercase tracking-wider flex items-center gap-1 animate-pulse">
                               Default
                             </span>
                           )}
                        </div>
                     </div>

                     <div className="space-y-1">
                        <h4 className="font-bold text-sm text-slate-200">{addr.fullName}</h4>
                        <p className="text-xs text-slate-400 font-mono">Ph: {addr.mobileNumber}</p>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans pt-1">
                           {addr.houseNumber}, {addr.streetAddress}
                           {addr.landmark && <span className="block italic text-slate-500 text-[11px]">Landmark: {addr.landmark}</span>}
                        </p>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans font-semibold text-amber-500">
                           {addr.city}, {addr.state} - {addr.postalCode}
                        </p>
                        <p className="text-xs text-slate-500 font-mono uppercase text-[10px]">{addr.country}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-6">
                     {!addr.isDefault ? (
                       <button
                         onClick={() => handleSetDefault(addr._id)}
                         className="text-[10px] font-bold uppercase text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                       >
                          Set default
                       </button>
                     ) : (
                       <span className="text-[10px] font-bold uppercase text-amber-500 flex items-center gap-1 select-none">
                          <CheckCircle2 className="w-3 h-3" /> Selected Default
                       </span>
                     )}
                     <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleEditClick(addr)}
                          className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-amber-500 transition-colors cursor-pointer"
                          title="Edit Address"
                        >
                           <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(addr._id)}
                          className="p-1.5 hover:bg-white/5 rounded text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                          title="Delete Address"
                        >
                           <Trash2 className="w-3.5 h-3.5" />
                        </button>
                     </div>
                  </div>
                </div>
             ))}
          </div>
        )}

      </div>
    </div>
  );
}
