import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Upload, 
  HelpCircle, 
  FileText, 
  Key, 
  Database,
  Search,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axios from 'axios';
import { SellerProduct } from './types';

interface KeyVaultTabProps {
  products: SellerProduct[];
  preSelectedProduct: SellerProduct | null;
}

interface KeyMetric {
  available: number;
  reserved: number;
  sold: number;
  expired: number;
  revoked: number;
  total: number;
}

interface GameKeyEntry {
  _id: string;
  keyCode: string;
  status: string;
  uploadedAt?: string;
}

export default function KeyVaultTab({ products, preSelectedProduct }: KeyVaultTabProps) {
  const [selectedProduct, setSelectedProduct] = useState<SellerProduct | null>(null);
  
  // Local lists & metrics
  const [metrics, setMetrics] = useState<KeyMetric>({ available: 0, reserved: 0, sold: 0, expired: 0, revoked: 0, total: 0 });
  const [keysList, setKeysList] = useState<GameKeyEntry[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Upload properties
  const [keyInputText, setKeyInputText] = useState('');
  const [notes, setNotes] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploadingKeys, setUploadingKeys] = useState(false);

  // Search local vault keys
  const [keySearch, setKeySearch] = useState('');

  // Handle pre-selected products passed from inventory warnings
  useEffect(() => {
    if (preSelectedProduct) {
      const found = products.find(p => p._id === preSelectedProduct._id);
      if (found) setSelectedProduct(found);
    } else if (products.length > 0 && !selectedProduct) {
      setSelectedProduct(products[0]);
    }
  }, [preSelectedProduct, products]);

  // Fetch keys list and metrics upon product switch
  const fetchKeyMetrics = async (prodId: string) => {
    setLoading(true);
    setUploadError('');
    setUploadSuccess('');
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`/api/products/${prodId}/keys`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setMetrics(res.data.metrics);
        setKeysList(res.data.keys || []);
      }
    } catch (err: any) {
      console.error('Fetch keyvault error:', err);
      setUploadError(err.response?.data?.message || 'Error pulling licensing statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProduct) {
      fetchKeyMetrics(selectedProduct._id);
    }
  }, [selectedProduct]);

  // Bulk Upload logic
  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');
    setUploadSuccess('');
    
    if (!selectedProduct) {
      setUploadError('Select a product before appending key records.');
      return;
    }

    if (!keyInputText.trim()) {
      setUploadError('Please provide at least one valid activation code.');
      return;
    }

    setUploadingKeys(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`/api/products/${selectedProduct._id}/keys`, {
        keys: keyInputText,
        notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data?.success) {
        setUploadSuccess(res.data.message || 'Successfully generated new license slots.');
        setKeyInputText('');
        setNotes('');
        // Refresh metrics immediately
        await fetchKeyMetrics(selectedProduct._id);
      }
    } catch (err: any) {
      setUploadError(err.response?.data?.message || 'Bulk upload failed.');
    } finally {
      setUploadingKeys(false);
    }
  };

  // CSV Simulation logic
  const simulateCSVDrop = () => {
    const codes = [
      `SIM-${Math.random().toString(36).substring(2,6).toUpperCase()}-CSV-KEY1`,
      `SIM-${Math.random().toString(36).substring(2,6).toUpperCase()}-CSV-KEY2`,
      `SIM-${Math.random().toString(36).substring(2,6).toUpperCase()}-CSV-KEY3`,
      `SIM-${Math.random().toString(36).substring(2,6).toUpperCase()}-CSV-KEY4`,
      `SIM-${Math.random().toString(36).substring(2,6).toUpperCase()}-CSV-KEY5`
    ];
    setKeyInputText(codes.join('\n'));
    setUploadSuccess('CSV Simulated parsed! Click upload to insert keys into ledger.');
  };

  const getKeyObscured = (code: string) => {
    if (code.length < 8) return '****-****';
    return `${code.substring(0, 4)} - **** - **** - ${code.substring(code.length - 4)}`;
  };

  const getKeyBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'sold':
      case 'assigned':
        return 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20';
      case 'reserved':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'expired':
        return 'text-rose-400 bg-rose-500/10';
      default:
        return 'bg-slate-800 text-slate-400';
    }
  };

  const filteredKeys = keysList.filter(k => 
    k.keyCode.toLowerCase().includes(keySearch.toLowerCase()) ||
    k.status.toLowerCase().includes(keySearch.toLowerCase())
  );

  return (
    <div id="licenses-vault-panel" className="space-y-6 animate-fadeIn">
      
      {/* 1. Selector of products */}
      <div className="bg-[#111113] border border-white/5 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#22d3ee] font-mono">Select Active Vault</h3>
            <p className="text-3xs font-mono text-slate-500">Pick the game to view key pool and upload codes</p>
          </div>
          
          <select 
            value={selectedProduct?._id || ''}
            onChange={e => {
              const matched = products.find(p => p._id === e.target.value);
              if (matched) setSelectedProduct(matched);
            }}
            className="bg-black/50 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono w-full sm:w-72"
          >
            <option value="" disabled>-- Pick Product Ledger --</option>
            {products.map(p => (
              <option key={p._id} value={p._id}>{p.productName} ({p.sku})</option>
            ))}
          </select>
        </div>
      </div>

      {selectedProduct && (
        <>
          {/* Status Display Metric Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            
            {/* Total */}
            <div className="bg-[#111113] border border-white/5 p-4 rounded-xl text-center space-y-1">
              <p className="text-[9px] font-mono text-slate-500 uppercase">Vault Total</p>
              <h4 className="text-lg font-black font-mono text-white">{selectedProduct.inventory?.totalStock || metrics.total}</h4>
            </div>

            {/* Available */}
            <div className="bg-[#111113] border border-white/5 p-4 rounded-xl text-center space-y-1 border-emerald-500/10">
              <p className="text-[9px] font-mono text-emerald-500 uppercase">Available keys</p>
              <p className="text-lg font-black font-mono text-emerald-400">{selectedProduct.inventory?.availableStock || metrics.available}</p>
            </div>

            {/* Sold */}
            <div className="bg-[#111113] border border-white/5 p-4 rounded-xl text-center space-y-1 border-cyan-500/10">
              <p className="text-[9px] font-mono text-cyan-500 uppercase">Dispatched Sold</p>
              <p className="text-lg font-black font-mono text-cyan-400">{selectedProduct.inventory?.soldCount || metrics.sold}</p>
            </div>

            {/* Reserved */}
            <div className="bg-[#111113] border border-white/5 p-4 rounded-xl text-center space-y-1 border-amber-500/10">
              <p className="text-[9px] font-mono text-amber-500 uppercase">Pending Cart</p>
              <p className="text-lg font-black font-mono text-amber-500">{metrics.reserved}</p>
            </div>

            {/* Discarded */}
            <div className="bg-[#111113] border border-white/5 p-4 rounded-xl text-center space-y-1 col-span-2 md:col-span-1">
              <p className="text-[9px] font-mono text-rose-500 uppercase">Expired / Revoked</p>
              <p className="text-lg font-black font-mono text-rose-400">{metrics.expired + metrics.revoked}</p>
            </div>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* 3. Bulk code uploader form */}
            <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl space-y-4 h-max lg:col-span-1">
              <div className="border-b border-white/5 pb-2">
                <h4 className="text-xs font-black uppercase text-white tracking-widest">Code Ingestion Port</h4>
                <p className="text-3xs font-mono text-slate-500">Append cryptographic license codes to the vault</p>
              </div>

              {uploadError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-3xs font-mono flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              {uploadSuccess && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-3xs font-mono flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{uploadSuccess}</span>
                </div>
              )}

              <form onSubmit={handleBulkUpload} className="space-y-4">
                
                {/* Textarea */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Game Keys (Paste Bulk)</label>
                    <button 
                      type="button" 
                      onClick={simulateCSVDrop}
                      className="text-[9px] font-mono text-cyan-400 hover:underline flex items-center gap-0.5"
                    >
                      <Upload className="w-3" /> Parse Mock CSV
                    </button>
                  </div>
                  <textarea 
                    rows={6}
                    value={keyInputText}
                    onChange={e => setKeyInputText(e.target.value)}
                    placeholder="WMR9-ZDRW-P78B-XLYM&#10;89HY-PLM9-22BN-ZZXY&#10;(Separate entries by newline, commas, or semicolons)"
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono resize-none leading-relaxed"
                  />
                </div>

                {/* Optional Note */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Acquisition Batch Notes</label>
                  <input 
                    type="text"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Sourced from publisher block #901"
                    className="w-full bg-black/50 border border-white/5 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  disabled={uploadingKeys}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black text-3xs font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Database className="w-3.5 h-3.5" /> {uploadingKeys ? 'Updating Vault Repository...' : 'Consolidate Vault'}
                </button>

              </form>
            </div>

            {/* List of existing obscured keys */}
            <div className="bg-[#111113] border border-white/5 p-6 rounded-2xl lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/5">
                <div>
                  <h4 className="text-xs font-black uppercase text-white tracking-widest">Active Pool Ledger</h4>
                  <p className="text-3xs font-mono text-slate-500">Search secure license assets</p>
                </div>

                {/* Sub search */}
                <input 
                  type="text"
                  placeholder="Filter key status..."
                  value={keySearch}
                  onChange={e => setKeySearch(e.target.value)}
                  className="bg-black/50 border border-white/5 px-3 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-cyan-500/50 w-full sm:w-44"
                />
              </div>

              {loading ? (
                <div className="text-center py-16 text-xs text-slate-500 font-mono">
                  Decrypting vault ledger, reading database...
                </div>
              ) : filteredKeys.length === 0 ? (
                <div className="text-center py-16 text-xs text-slate-500 font-mono leading-relaxed max-w-sm mx-auto">
                  No cryptographic keys recorded. Prepare batches on the sidebar to ingest product licenses.
                </div>
              ) : (
                <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1.5 custom-scrollbar">
                  {filteredKeys.map((key, index) => (
                    <div key={key._id} className="flex items-center justify-between p-3 bg-black/45 border border-white/5 rounded-xl text-3xs hover:border-white/10 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600 font-bold">{index + 1}.</span>
                        <span className="text-slate-300 font-mono font-medium">{getKeyObscured(key.keyCode)}</span>
                      </div>
                      
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${getKeyBadge(key.status)}`}>
                        {key.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </>
      )}

    </div>
  );
}
