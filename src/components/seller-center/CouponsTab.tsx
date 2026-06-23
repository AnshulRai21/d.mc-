import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Percent, 
  Calendar, 
  Ticket,
  FileCheck,
  AlertCircle,
  ToggleLeft
} from 'lucide-react';
import axios from 'axios';
import { CouponCode } from './types';

export default function CouponsTab() {
  const [couponsList, setCouponsList] = useState<CouponCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponName, setCouponName] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState(15);
  const [maximumDiscount, setMaximumDiscount] = useState<number | ''>('');
  const [minimumPurchase, setMinimumPurchase] = useState(0);
  const [endDate, setEndDate] = useState('');
  const [usageLimit, setUsageLimit] = useState(100);

  const fetchCoupons = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/coupons', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setCouponsList(res.data.coupons || []);
      }
    } catch (err: any) {
      console.error('Fetch coupons error:', err);
      setErrorMsg('Failed to query coupons pool directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!couponCode.trim()) {
      setErrorMsg('Coupon code is required.');
      return;
    }

    if (discountValue <= 0) {
      setErrorMsg('Discount value must be greater than zero.');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('/api/coupons', {
        couponCode: couponCode.toUpperCase().trim(),
        couponName: couponName.trim() || undefined,
        discountType,
        discountValue,
        maximumDiscount: maximumDiscount === '' ? undefined : Number(maximumDiscount),
        minimumPurchase: Number(minimumPurchase),
        endDate: endDate || undefined,
        usageLimit: Number(usageLimit)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.success) {
        setSuccessMsg(`Coupon '${couponCode.toUpperCase().trim()}' published successfully in active registry!`);
        setShowAddForm(false);
        // Reset
        setCouponCode('');
        setCouponName('');
        setDiscountValue(15);
        setMaximumDiscount('');
        setMinimumPurchase(0);
        setUsageLimit(100);
        fetchCoupons();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Error occurred generating coupon.');
    }
  };

  const toggleStatus = async (coupon: CouponCode) => {
    setErrorMsg('');
    setSuccessMsg('');
    const newStatus = coupon.status === 'active' ? 'paused' : 'active';
    const token = localStorage.getItem('token');
    try {
      const res = await axios.put(`/api/coupons/${coupon._id}`, {
        status: newStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setSuccessMsg(`Coupon status adjusted to ${newStatus}.`);
        fetchCoupons();
      }
    } catch (err: any) {
      setErrorMsg('Failed to adjust coupon status.');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!window.confirm("Archiving coupon will flag it soft-deleted. Proceed?")) return;
    setErrorMsg('');
    setSuccessMsg('');
    const token = localStorage.getItem('token');
    try {
      const res = await axios.delete(`/api/coupons/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setSuccessMsg('Coupon deleted from registry.');
        fetchCoupons();
      }
    } catch (err: any) {
      setErrorMsg('Failed to archive coupon.');
    }
  };

  return (
    <div id="vendor-coupons-manager" className="space-y-6 animate-fadeIn">
      
      {/* Messages */}
      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
          <FileCheck className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Title block */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase text-white tracking-widest">Coupons Ledger Dispatch</h3>
          <p className="text-3xs font-mono text-slate-500">Provide promo codes for customers to apply during checkout</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-cyan-500 hover:bg-cyan-400 text-black py-2 px-4 rounded-xl text-3xs font-black uppercase tracking-widest transition-all flex items-center gap-1 shrink-0"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? 'Back to Coupons' : 'Register Custom Code'}
        </button>
      </div>

      {showAddForm ? (
        /* Create Coupon form */
        <form onSubmit={handleCreateCoupon} className="bg-[#111113] border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="border-b border-white/5 pb-2">
            <h4 className="text-xs font-black uppercase text-white tracking-widest">New Promotional Code</h4>
            <p className="text-3xs font-mono text-slate-500">Create checkout coupon vouchers with active validation checks</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-4">
              
              {/* Code */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Promotional Code *</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. WELCOME20"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 uppercase font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Code Display Label</label>
                  <input 
                    type="text"
                    placeholder="Grand Welcome Coupon"
                    value={couponName}
                    onChange={e => setCouponName(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              {/* Discount Strategy */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Discount Engine</label>
                  <select 
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Flat INR (₹)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Value</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-xs font-mono">
                      {discountType === 'percentage' ? '%' : '₹'}
                    </span>
                    <input 
                      type="number"
                      required
                      value={discountValue}
                      onChange={e => setDiscountValue(Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/5 rounded-lg pl-7 pr-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Constraints */}
            <div className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Maximum Discount cap</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-xs font-mono">₹</span>
                    <input 
                      type="number"
                      placeholder="Unlimited if empty"
                      value={maximumDiscount}
                      onChange={e => setMaximumDiscount(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/5 rounded-lg pl-7 pr-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Minimum Purchase threshold</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-xs font-mono">₹</span>
                    <input 
                      type="number"
                      value={minimumPurchase}
                      onChange={e => setMinimumPurchase(Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/5 rounded-lg pl-7 pr-3 py-2 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Varying Expiry Date</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase block">Total times usage limit</label>
                  <input 
                    type="number"
                    value={usageLimit}
                    onChange={e => setUsageLimit(Number(e.target.value))}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  />
                </div>
              </div>

            </div>

          </div>

          <div className="flex justify-end gap-3 border-t border-white/5 pt-4">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              className="py-2 px-5 border border-white/5 rounded-lg text-3xs font-black uppercase text-slate-400 hover:bg-white/5 font-mono"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="py-2.5 px-6 bg-cyan-400 hover:bg-cyan-300 text-black text-3xs font-black uppercase tracking-widest rounded-lg transition-colors cursor-pointer"
            >
              Deploy Coupon ruleset
            </button>
          </div>
        </form>
      ) : (
        /* Coupons list */
        <div className="bg-[#111113] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="text-center py-16 text-xs text-slate-500 font-mono">Loading dynamic coupon directory...</div>
          ) : couponsList.length === 0 ? (
            <div className="text-center py-16 text-xs text-slate-500 font-mono space-y-3">
              <div className="inline-flex p-3 rounded-full bg-slate-800/10 text-slate-400">
                <Ticket className="w-6 h-6" />
              </div>
              <p>No custom vouchers mapped in coupon databases.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase">
                    <th className="p-4 pl-6 font-normal">Promo Code</th>
                    <th className="p-4 font-normal">Discount value</th>
                    <th className="p-4 text-center font-normal">Min Subtotal Threshold</th>
                    <th className="p-4 text-center font-normal">Redemptions</th>
                    <th className="p-4 text-center font-normal font-mono">Status</th>
                    <th className="p-4 text-right pr-6 font-normal">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {couponsList.map(c => (
                    <tr key={c._id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 pl-6">
                        <div className="space-y-0.5">
                          <p className="font-bold text-white text-sm uppercase tracking-wider">{c.couponCode}</p>
                          <p className="text-[10px] text-slate-500">{c.couponName}</p>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300">
                        {c.discount?.type === 'percentage' ? `${c.discount.value}% Coupon` : `₹${c.discount?.value} FLAT`}
                      </td>
                      <td className="p-4 text-center text-slate-400">₹{c.minimumPurchase || 0}</td>
                      <td className="p-4 text-center text-slate-400">
                        {(c.usageLimit?.totalTimesUsed || 0)} / {c.usageLimit?.totalUsageLimit}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${c.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                          {c.status || 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            onClick={() => toggleStatus(c)}
                            title="Pause/Resume Coupon"
                            className="p-1.5 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded transition-colors"
                          >
                            <ToggleLeft className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteCoupon(c._id)}
                            title="Delete Coupon"
                            className="p-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 rounded transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
