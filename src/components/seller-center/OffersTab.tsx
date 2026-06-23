import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Percent, 
  Calendar, 
  ShoppingBag,
  Sparkles,
  ToggleLeft,
  AlertCircle,
  FileCheck
} from 'lucide-react';
import axios from 'axios';
import { SellerProduct, PromotionOffer } from './types';

interface OffersTabProps {
  products: SellerProduct[];
}

export default function OffersTab({ products }: OffersTabProps) {
  const [offersList, setOffersList] = useState<PromotionOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [promotionName, setPromotionName] = useState('');
  const [promotionType, setPromotionType] = useState('Weekend Sale');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(15);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  const fetchOffers = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get('/api/vendors/offers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setOffersList(res.data.offers || []);
      }
    } catch (err: any) {
      console.error('Fetch offers error:', err);
      setErrorMsg('Failed to fetch promotional listings from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!promotionName.trim()) {
      setErrorMsg('Promotion offer name is required.');
      return;
    }

    if (discountValue <= 0) {
      setErrorMsg('Discount value must be greater than zero.');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post('/api/vendors/offers', {
        promotionName: promotionName.trim(),
        promotionType,
        discountType,
        discountValue,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        products: selectedProductIds
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.success) {
        setSuccessMsg(`Promotion offer '${promotionName}' initialized successfully!`);
        setShowAddForm(false);
        // Clear inputs
        setPromotionName('');
        setDiscountValue(15);
        setSelectedProductIds([]);
        fetchOffers();
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create promotion offer.');
    }
  };

  const toggleStatus = async (offer: PromotionOffer) => {
    setErrorMsg('');
    setSuccessMsg('');
    const newStatus = offer.status === 'active' ? 'paused' : 'active';
    const token = localStorage.getItem('token');
    try {
      const res = await axios.put(`/api/vendors/offers/${offer._id}`, {
        status: newStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setSuccessMsg(`Adjusted offer status to ${newStatus}.`);
        fetchOffers();
      }
    } catch (err: any) {
      setErrorMsg('Error toggle status.');
    }
  };

  const handleDeleteOffer = async (id: string) => {
    if (!window.confirm("Delete this promotional offer ruleset? This will revert discount displays.")) return;
    setErrorMsg('');
    setSuccessMsg('');
    const token = localStorage.getItem('token');
    try {
      const res = await axios.delete(`/api/vendors/offers/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setSuccessMsg('Promotion offer cancelled.');
        fetchOffers();
      }
    } catch (err: any) {
      setErrorMsg('Error deleting offer.');
    }
  };

  const handleProductSelection = (pId: string) => {
    if (selectedProductIds.includes(pId)) {
      setSelectedProductIds(selectedProductIds.filter(id => id !== pId));
    } else {
      setSelectedProductIds([...selectedProductIds, pId]);
    }
  };

  return (
    <div id="promotions-campaign-deck" className="space-y-6 animate-fadeIn">
      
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

      {/* Button top & toggle */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black uppercase text-white tracking-widest">Store Campaigns Directory</h3>
          <p className="text-3xs font-mono text-slate-500">Govern seasonal weekend sales, flash campaigns, and catalog deals</p>
        </div>

        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-cyan-500 hover:bg-cyan-400 text-black py-2 px-4 rounded-xl text-3xs font-black uppercase tracking-widest transition-all flex items-center gap-1 shrink-0"
        >
          <Plus className="w-4 h-4" /> {showAddForm ? 'Back to Campaigns' : 'Activate Campaign'}
        </button>
      </div>

      {showAddForm ? (
        /* Create campaign promotion form */
        <form onSubmit={handleCreateOffer} className="bg-[#111113] border border-white/5 rounded-2xl p-6 space-y-6">
          <div className="border-b border-white/5 pb-2">
            <h4 className="text-xs font-black uppercase text-white tracking-widest">New campaign parameters</h4>
            <p className="text-3xs font-mono text-slate-500">Define boundaries, metrics, and products linked to this campaign discount</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-4">
              {/* Campaign name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Campaign Name / Identifier</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Mid-Summer Festival Flash Sale"
                  value={promotionName}
                  onChange={e => setPromotionName(e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* Row Type & Value */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Discount Engine</label>
                  <select 
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as 'percentage' | 'fixed')}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Flat INR (₹)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Discount value</label>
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

              {/* Row Classification & Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Campaign Theme</label>
                  <select 
                    value={promotionType}
                    onChange={e => setPromotionType(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white font-mono"
                  >
                    <option value="Weekend Sale">Weekend Sale</option>
                    <option value="Flash Sale">Flash Sale</option>
                    <option value="Festival discount">Festival Discount</option>
                    <option value="BOGO Offer">BOGO (Buy 1 Get 1)</option>
                    <option value="Creator Launch">Creator Launch Match</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">End Date (Expiration)</label>
                  <input 
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Product selection checklists */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Link Products from Catalog</label>
              
              {products.length === 0 ? (
                <p className="text-2xs font-mono text-slate-500">Publish products to list them in this campaign.</p>
              ) : (
                <div className="bg-black/50 border border-white/5 rounded-xl p-3 max-h-[170px] overflow-y-auto space-y-2">
                  {products.map(p => (
                    <label key={p._id} className="flex items-center gap-2.5 text-2xs text-slate-300 font-mono cursor-pointer hover:text-white">
                      <input 
                        type="checkbox" 
                        checked={selectedProductIds.includes(p._id)} 
                        onChange={() => handleProductSelection(p._id)}
                        className="rounded border-white/10 bg-black/50 text-cyan-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
                      />
                      <span>{p.productName} ({p.sku})</span>
                    </label>
                  ))}
                </div>
              )}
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
              className="py-2.5 px-6 bg-[#22d3ee] hover:bg-cyan-300 text-black text-3xs font-black uppercase tracking-widest rounded-lg transition-colors cursor-pointer"
            >
              Deploy Campaign rules
            </button>
          </div>
        </form>
      ) : (
        /* Offers table */
        <div className="bg-[#111113] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
          {loading ? (
            <div className="text-center py-16 text-xs text-slate-500 font-mono">Loading campaign files...</div>
          ) : offersList.length === 0 ? (
            <div className="text-center py-16 text-xs text-slate-500 font-mono space-y-3">
              <div className="inline-flex p-3 rounded-full bg-slate-800/10 text-slate-400">
                <Percent className="w-6 h-6" />
              </div>
              <p>No active marketing campaign rulesets found in ledger database.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase">
                    <th className="p-4 pl-6 font-normal">Campaign Identifier</th>
                    <th className="p-4 font-normal">Classification</th>
                    <th className="p-4 text-center font-normal">Strategy discount</th>
                    <th className="p-4 text-center font-normal">Linked Catalog Items</th>
                    <th className="p-4 text-center font-normal">Operational Status</th>
                    <th className="p-4 text-right pr-6 font-normal">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {offersList.map(o => (
                    <tr key={o._id} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 pl-6">
                        <div className="space-y-0.5">
                          <p className="font-bold text-white text-sm">{o.promotionName}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest">{o.promotionId}</p>
                        </div>
                      </td>
                      <td className="p-4 text-slate-300">{o.promotionType}</td>
                      <td className="p-4 text-center text-cyan-400 font-bold">
                        {o.discountStrategy?.type === 'percentage' ? `${o.discountStrategy.value}% OFF` : `₹${o.discountStrategy?.value} FLAT`}
                      </td>
                      <td className="p-4 text-center text-slate-400">{o.products?.length || 0} Games</td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${o.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                          {o.status || 'Active'}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6">
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            onClick={() => toggleStatus(o)}
                            title="Pause/Resume Campaign"
                            className="p-1.5 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded transition-colors"
                          >
                            <ToggleLeft className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeleteOffer(o._id)}
                            title="Cancel Campaign"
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
