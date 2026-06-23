import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Copy, 
  Edit3, 
  Trash2, 
  Key, 
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { SellerProduct } from './types';

interface ProductsTabProps {
  products: SellerProduct[];
  onAddProduct: () => void;
  onEditProduct: (p: SellerProduct) => void;
  onDuplicateProduct: (id: string) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onRestockProduct: (p: SellerProduct) => void;
}

export default function ProductsTab({
  products,
  onAddProduct,
  onEditProduct,
  onDuplicateProduct,
  onDeleteProduct,
  onRestockProduct
}: ProductsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'out_of_stock':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'inactive':
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
      case 'draft':
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'archived':
        return 'bg-zinc-800 text-zinc-400 border border-zinc-700';
      default:
        return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  const getStockWarningIcon = (stock: number) => {
    if (stock === 0) {
      return <span className="bg-red-500/15 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded text-[9px] font-mono shrink-0 uppercase tracking-widest font-black">Empty</span>;
    }
    if (stock < 5) {
      return <span className="bg-amber-500/15 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded text-[9px] font-mono shrink-0 uppercase tracking-widest font-black">Low</span>;
    }
    return null;
  };

  return (
    <div id="catalog-surveillance-hub" className="space-y-6 animate-fadeIn">
      
      {/* 1. Filter and search bars */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        <div className="flex flex-1 flex-col sm:flex-row gap-3 w-full">
          {/* Search */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text"
              placeholder="Search product name or SKU ledger..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-[#111113] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono"
            />
          </div>

          {/* Status filter dropdown */}
          <select 
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#111113] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 font-mono"
          >
            <option value="all">All Catalog Statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="inactive">Inactive</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Action Add Product */}
        <button 
          onClick={onAddProduct}
          className="bg-cyan-500 hover:bg-cyan-400 text-black py-2.5 px-5 rounded-xl text-3xs font-black uppercase tracking-widest transition-all flex items-center gap-1.5 w-full md:w-max justify-center hover:scale-101 shrink-0"
        >
          <Plus className="w-4 h-4" /> Register New Product
        </button>

      </div>

      {/* 2. Products table view */}
      <div className="bg-[#111113] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        {filtered.length === 0 ? (
          <div className="text-center py-20 px-6 space-y-4">
            <div className="inline-flex p-4 rounded-full bg-slate-800/20 text-slate-500">
              <FileCheck className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Catalog Inventory Empty</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                No verified products match your queries. Click and launch 'Add Product' to list a game in our system.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase">
                  <th className="p-4 pl-6 font-normal">Game Image</th>
                  <th className="p-4 font-normal">Listing Title / SKU</th>
                  <th className="p-4 text-center font-normal">Visibility Status</th>
                  <th className="p-4 text-center font-normal">Price (INR)</th>
                  <th className="p-4 text-center font-normal">Available Pool</th>
                  <th className="p-4 text-right pr-6 font-normal">Key Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-white/[0.01] transition-colors group">
                    {/* Main image */}
                    <td className="p-4 pl-6">
                      <div className="w-12 h-14 rounded-lg overflow-hidden border border-white/10 bg-white/5 shrink-0 flex items-center justify-center">
                        <img 
                          referrerPolicy="no-referrer"
                          src={p.media.mainImage?.url || p.media.thumbnailUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800'} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>

                    {/* Product identifier */}
                    <td className="p-4">
                      <div className="space-y-1 max-w-[220px]">
                        <h4 className="text-sm font-bold text-white truncate">{p.productName}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                          <span>{p.productType.replace('_', ' ').toUpperCase()}</span>
                          <span>•</span>
                          <span className="font-bold text-slate-400">{p.sku}</span>
                        </div>
                      </div>
                    </td>

                    {/* Status badge */}
                    <td className="p-4 text-center">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${getStatusBadge(p.status)}`}>
                        {p.status || 'UNKN'}
                      </span>
                    </td>

                    {/* Price with sale calculation */}
                    <td className="p-4 text-center">
                      <div className="space-y-0.5">
                        <p className="text-white font-bold font-mono">
                          ₹{p.pricing.isOnSale && p.pricing.salePrice ? p.pricing.salePrice : p.pricing.basePrice}
                        </p>
                        {p.pricing.isOnSale && p.pricing.salePrice && (
                          <p className="text-[10px] text-slate-500 line-through">₹{p.pricing.basePrice}</p>
                        )}
                      </div>
                    </td>

                    {/* Live pool stock */}
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-slate-200 font-bold font-mono">{p.inventory?.availableStock ?? 0}</span>
                        {getStockWarningIcon(p.inventory?.availableStock ?? 0)}
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right pr-6">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Restock trigger */}
                        <button 
                          onClick={() => onRestockProduct(p)}
                          title="Restock licensing keys"
                          className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg transition-colors border border-emerald-500/10"
                        >
                          <Key className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Duplicate */}
                        <button 
                          onClick={() => onDuplicateProduct(p._id)}
                          title="Duplicate listing draft"
                          className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/10"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit */}
                        <button 
                          onClick={() => onEditProduct(p)}
                          title="Edit product parameters"
                          className="p-2 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 rounded-lg transition-colors border border-amber-500/10"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button 
                          onClick={() => {
                            if (window.confirm("Archiving will flag the product soft-deleted in database. Proceed?")) {
                              onDeleteProduct(p._id);
                            }
                          }}
                          title="Delete catalog item"
                          className="p-2 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 rounded-lg transition-colors border border-rose-500/10"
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

    </div>
  );
}
