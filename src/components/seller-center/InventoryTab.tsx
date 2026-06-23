import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Boxes, 
  Layers, 
  ShieldAlert, 
  Key, 
  Search,
  Percent
} from 'lucide-react';
import { SellerProduct } from './types';

interface InventoryTabProps {
  products: SellerProduct[];
  onTriggerRestock: (p: SellerProduct) => void;
}

export default function InventoryTab({ products, onTriggerRestock }: InventoryTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockLevelFilter, setStockLevelFilter] = useState('all');

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: 'CRITICAL (OUT)', color: 'text-rose-400 bg-rose-500/10 border-rose-500/20', level: 'empty' };
    if (stock < 5) return { label: 'LOW STOCK WARNING', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20', level: 'low' };
    return { label: 'HEALTHY VOLUMES', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', level: 'healthy' };
  };

  const filtered = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    
    const stock = p.inventory?.availableStock ?? 0;
    const status = getStockStatus(stock);
    const matchesLevel = stockLevelFilter === 'all' || status.level === stockLevelFilter;

    return matchesSearch && matchesLevel;
  });

  // Calculate critical metric summaries
  const outOfStockCount = products.filter(p => (p.inventory?.availableStock ?? 0) === 0).length;
  const lowStockCount = products.filter(p => {
    const s = p.inventory?.availableStock ?? 0;
    return s > 0 && s < 5;
  }).length;

  return (
    <div id="seller-inventory-monitor" className="space-y-6 animate-fadeIn">
      
      {/* 1. Danger Summary Cards if any items are empty */}
      {(outOfStockCount > 0 || lowStockCount > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          
          {outOfStockCount > 0 && (
            <div className="bg-red-950/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-4">
              <div className="p-3 bg-red-500/10 text-red-400 rounded-xl">
                <ShieldAlert className="w-6 h-6 shrink-0" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-red-400 uppercase tracking-wider">Critical Inventory Depleted ({outOfStockCount})</h4>
                <p className="text-2xs text-slate-400 leading-relaxed font-mono">
                  {outOfStockCount} software license pools are completely empty. Checkout blocks are active for these listings in marketplace.
                </p>
              </div>
            </div>
          )}

          {lowStockCount > 0 && (
            <div className="bg-amber-950/10 border border-amber-500/20 rounded-2xl p-4 flex items-start gap-4">
              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
                <AlertTriangle className="w-6 h-6 shrink-0" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-amber-500 uppercase tracking-wider">Low Stock Risk Alert ({lowStockCount})</h4>
                <p className="text-2xs text-slate-400 leading-relaxed font-mono">
                  {lowStockCount} game listings contain less than 5 usable license keys. Replenish pools immediately to avoid checkout failures.
                </p>
              </div>
            </div>
          )}

        </div>
      )}

      {/* 2. Search & Stock Status Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text"
            placeholder="Search stock catalog..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#111113] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono"
          />
        </div>

        {/* Level filter */}
        <select 
          value={stockLevelFilter}
          onChange={e => setStockLevelFilter(e.target.value)}
          className="bg-[#111113] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 font-mono"
        >
          <option value="all">All Storage Levels</option>
          <option value="empty">Depleted Pools (Zero Keys)</option>
          <option value="low">Low Stock (&lt; 5 keys)</option>
          <option value="healthy">Healthy stock</option>
        </select>
      </div>

      {/* 3. Catalog Margin Sheet */}
      <div className="bg-[#111113] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase">
                <th className="p-4 pl-6 font-normal">Game Identifier</th>
                <th className="p-4 font-normal">SKU</th>
                <th className="p-4 text-center font-normal">Unit Sales Price</th>
                <th className="p-4 text-center font-normal">Sourcing Cost</th>
                <th className="p-4 text-center font-normal">Gross Profit Margin %</th>
                <th className="p-4 text-center font-normal">Status Alert</th>
                <th className="p-4 text-center font-normal">Available pool</th>
                <th className="p-4 text-right pr-6 font-normal">Restock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((p) => {
                const stock = p.inventory?.availableStock ?? 0;
                const statusInfo = getStockStatus(stock);

                // Margin calculations
                const sPrice = p.pricing?.isOnSale && p.pricing?.salePrice ? p.pricing.salePrice : p.pricing.basePrice;
                const cPrice = p.pricing?.costPrice || 0;
                const profit = sPrice - cPrice;
                const profitMarginPct = sPrice > 0 ? Math.round((profit / sPrice) * 100) : 0;

                return (
                  <tr key={p._id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="p-4 pl-6 font-medium text-white max-w-[150px] truncate">{p.productName}</td>
                    <td className="p-4 font-bold text-slate-400 uppercase">{p.sku}</td>
                    <td className="p-4 text-center font-bold text-teal-400">₹{sPrice}</td>
                    <td className="p-4 text-center text-slate-400">₹{cPrice}</td>
                    
                    {/* Profit Margin column */}
                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold ${profitMarginPct > 50 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>
                        <Percent className="w-3 h-3" /> {profitMarginPct}%
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${statusInfo.color}`}>
                        {statusInfo.label}
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <span className={`text-sm font-black font-mono ${stock < 5 ? 'text-red-400 animate-pulse' : 'text-slate-200'}`}>
                        {stock} keys
                      </span>
                    </td>

                    <td className="p-4 text-right pr-6">
                      <button 
                        onClick={() => onTriggerRestock(p)}
                        className="py-1.5 px-3 bg-cyan-400 hover:bg-cyan-300 text-black text-3xs font-black uppercase tracking-widest rounded transition-colors inline-flex items-center gap-1"
                      >
                        <Key className="w-3 h-3" /> Append Keys
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
