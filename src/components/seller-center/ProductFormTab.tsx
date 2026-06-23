import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Sparkles,
  Info,
  DollarSign,
  AlertCircle
} from 'lucide-react';
import { SellerProduct } from './types';

interface ProductFormTabProps {
  editProduct: SellerProduct | null;
  onSave: (data: any) => Promise<void>;
  onCancel: () => void;
}

export default function ProductFormTab({ editProduct, onSave, onCancel }: ProductFormTabProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // States
  const [productName, setProductName] = useState('');
  const [sku, setSku] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('A premium digital accessory license key.');
  const [description, setDescription] = useState('');
  const [productType, setProductType] = useState('game_key');
  const [brand, setBrand] = useState('Indie Software');
  const [region, setRegion] = useState('global');
  const [basePrice, setBasePrice] = useState(599);
  const [salePrice, setSalePrice] = useState<number | ''>('');
  const [costPrice, setCostPrice] = useState(150);
  const [stock, setStock] = useState(10);
  const [imageUrl, setImageUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [status, setStatus] = useState('active');
  const [platforms, setPlatforms] = useState<string[]>(['PC', 'Steam']);

  // Pre-populate if editing
  useEffect(() => {
    if (editProduct) {
      setProductName(editProduct.productName);
      setSku(editProduct.sku || '');
      setSlug(editProduct.slug || '');
      setShortDescription(editProduct.shortDescription || '');
      setDescription(editProduct.description || '');
      setProductType(editProduct.productType || 'game_key');
      setBrand(editProduct.brand || '');
      setRegion(editProduct.region || 'global');
      setBasePrice(editProduct.pricing?.basePrice ?? 499);
      setSalePrice(editProduct.pricing?.salePrice ?? '');
      setCostPrice(editProduct.pricing?.costPrice ?? 0);
      setStock(editProduct.inventory?.availableStock ?? 0);
      setImageUrl(editProduct.media?.mainImage?.url || editProduct.media?.thumbnailUrl || '');
      setThumbnailUrl(editProduct.media?.thumbnailUrl || '');
      setBannerUrl(editProduct.media?.bannerUrl || '');
      setVideoUrl(editProduct.media?.videoUrls?.[0] || '');
      setStatus(editProduct.status || 'active');
      setPlatforms(editProduct.platforms || ['PC', 'Steam']);
    }
  }, [editProduct]);

  // Compute live discount percentage
  const calculateDiscount = () => {
    if (!basePrice || !salePrice) return 0;
    const original = Number(basePrice);
    const promotional = Number(salePrice);
    if (original <= 0 || promotional >= original) return 0;
    return Math.round(((original - promotional) / original) * 100);
  };

  const togglePlatform = (p: string) => {
    if (platforms.includes(p)) {
      setPlatforms(platforms.filter(item => item !== p));
    } else {
      setPlatforms([...platforms, p]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    if (!productName.trim()) {
      setErrorMsg('Product name is required.');
      setLoading(false);
      return;
    }

    if (Number(basePrice) < 0) {
      setErrorMsg('Base price cannot be negative.');
      setLoading(false);
      return;
    }

    if (salePrice !== '' && Number(salePrice) >= Number(basePrice)) {
      setErrorMsg('Sale price must be lower than original base price.');
      setLoading(false);
      return;
    }

    const payload = {
      productName: productName.trim(),
      sku: sku.trim().toUpperCase() || undefined,
      slug: slug.trim().toLowerCase() || undefined,
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      productType,
      brand,
      region,
      basePrice: Number(basePrice),
      salePrice: salePrice === '' ? null : Number(salePrice),
      costPrice: Number(costPrice),
      stock: Number(stock),
      imageUrl: imageUrl.trim() || undefined,
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      bannerUrl: bannerUrl.trim() || undefined,
      videoUrl: videoUrl.trim() || undefined,
      status,
      platforms
    };

    try {
      await onSave(payload);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing product listing.');
    } finally {
      setLoading(false);
    }
  };

  const listedPlatforms = [
    'PC', 'PlayStation', 'Xbox', 'Nintendo', 'Steam', 'Epic Games', 'Ubisoft', 'EA'
  ];

  return (
    <div id="product-editor-form-sheet" className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-white/5 pb-4">
        <button 
          onClick={onCancel}
          className="p-2 border border-white/5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-xl font-black uppercase text-white tracking-widest">
            {editProduct ? `Update ${editProduct.productName}` : 'Add New Marketplace Entry'}
          </h2>
          <p className="text-3xs font-mono text-slate-500">Configure parameters, pricing vectors, requirements, and media links</p>
        </div>
      </div>

      {errorMsg && (
        <div id="form-error-banner" className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Row 1: Core parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 col-span-2 space-y-4">
            <h3 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">1. Identity & Details</h3>
            
            {/* Product Name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Game Name / Listing Title *</label>
              <input 
                type="text" 
                value={productName} 
                onChange={e => setProductName(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50" 
                placeholder="e.g. Witcher 3: Wild Hunt - Game of the Year"
                required
              />
            </div>

            {/* Row: SKU & Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Custom SKU (Optional)</label>
                <input 
                  type="text" 
                  value={sku} 
                  onChange={e => setSku(e.target.value)} 
                  className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 uppercase font-mono" 
                  placeholder="e.g. WITCHER-GOTY-01"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Custom slug URL (Optional)</label>
                <input 
                  type="text" 
                  value={slug} 
                  onChange={e => setSlug(e.target.value)} 
                  className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 lowercase font-mono" 
                  placeholder="e.g. witcher-3-goty"
                />
              </div>
            </div>

            {/* Descriptions */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Short Pitch Description</label>
              <input 
                type="text" 
                value={shortDescription} 
                onChange={e => setShortDescription(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50" 
                placeholder="Brief tag phrase under 100 characters..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Full Catalog Text (HTML/MarkDown Support)</label>
              <textarea 
                rows={5}
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 resize-none" 
                placeholder="Complete info about requirements, features, download parameters and developer details..."
              />
            </div>
          </div>

          {/* Classification Column */}
          <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 h-max space-y-4">
            <h3 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">2. Properties</h3>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Type classification</label>
              <select 
                value={productType}
                onChange={e => setProductType(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono"
              >
                <option value="game_key">Game Activation Key</option>
                <option value="dlc">DLC / Expansion Pack</option>
                <option value="software_license">Software License</option>
                <option value="subscription">Subscription Ticket</option>
                <option value="gift_card">Gift Card Voucher</option>
                <option value="accessory">Gaming Accessory/Item</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Studio Developer Brand</label>
              <input 
                type="text" 
                value={brand} 
                onChange={e => setBrand(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" 
                placeholder="CD PROJEKT RED"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Region restrictions Check</label>
              <select 
                value={region}
                onChange={e => setRegion(e.target.value)}
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono"
              >
                <option value="global">GLOBAL Activation</option>
                <option value="asia">Asia Pacific Region</option>
                <option value="europe">Europe / UK</option>
                <option value="north_america">North America</option>
              </select>
            </div>

            {/* Platform checkboxes */}
            <div className="space-y-2 pt-2">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block border-t border-white/5 pt-3">Operating Platforms</label>
              <div className="grid grid-cols-2 gap-2">
                {listedPlatforms.map(p => (
                  <label key={p} className="flex items-center gap-2 text-2xs text-slate-300 font-mono cursor-pointer hover:text-white">
                    <input 
                      type="checkbox" 
                      checked={platforms.includes(p)} 
                      onChange={() => togglePlatform(p)}
                      className="rounded border-white/15 bg-black/50 text-cyan-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>{p}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Row 2: Pricing and stock */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Revenue configurations */}
          <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">3. Commercial Pricing</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Base Price (Original) *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-2xs font-bold">₹</span>
                  <input 
                    type="number" 
                    value={basePrice} 
                    onChange={e => setBasePrice(Number(e.target.value))} 
                    className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2.5 text-xs text-white focus:outline-none font-mono" 
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Promotional Sale Price</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-2xs font-bold">₹</span>
                  <input 
                    type="number" 
                    placeholder="Leave empty"
                    value={salePrice} 
                    onChange={e => setSalePrice(e.target.value === '' ? '' : Number(e.target.value))} 
                    className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2.5 text-xs text-white focus:outline-none font-mono" 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Developer Cost Price</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 text-2xs font-bold">₹</span>
                  <input 
                    type="number" 
                    value={costPrice} 
                    onChange={e => setCostPrice(Number(e.target.value))} 
                    className="w-full bg-black/50 border border-white/5 rounded-lg pl-8 pr-3 py-2.5 text-xs text-white focus:outline-none font-mono" 
                  />
                </div>
              </div>
            </div>

            {/* Calculations and hints */}
            {basePrice > 0 && salePrice !== '' && Number(salePrice) < Number(basePrice) && (
              <div className="p-3.5 bg-cyan-500/5 rounded-xl border border-cyan-500/10 flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 animate-pulse" />
                <div className="text-2xs font-mono">
                  <p className="text-cyan-400 font-bold">Marketplace Promotion Cleared</p>
                  <p className="text-slate-400 mt-0.5">Calculated Discount: <span className="text-white font-black">{calculateDiscount()}% OFF</span> on storefront display ticker!</p>
                </div>
              </div>
            )}
          </div>

          {/* Initial stock and status configuration */}
          <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 h-max space-y-4">
            <h3 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">4. Visibility & Stock Launch</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Initial stock (Digital Key vaults)</label>
                <input 
                  type="number" 
                  disabled={!!editProduct}
                  value={stock} 
                  onChange={e => setStock(Number(e.target.value))} 
                  className={`w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none ${editProduct ? 'opacity-50 cursor-not-allowed' : ''}`}
                  placeholder="5"
                />
                {editProduct && (
                  <p className="text-[10px] font-mono text-slate-500">Go to KeyVault to restock and append new keys.</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Sovereign Catalog Status *</label>
                <select 
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white font-mono"
                  required
                >
                  <option value="active">Active (Visible & Purchasable)</option>
                  <option value="draft">Draft (Visible only to you)</option>
                  <option value="inactive">Inactive (Hidden from customer catalog)</option>
                  <option value="out_of_stock">Out of Stock (Visible, purchase blocked)</option>
                  <option value="archived">Archived (Flagged archived)</option>
                </select>
              </div>
            </div>
          </div>

        </div>

        {/* Row 3: Image / Media Links */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-xs font-black uppercase text-white tracking-widest border-b border-white/5 pb-2">5. Visual Assets (External URLs)</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Main Box Image Cover URL</label>
              <input 
                type="url" 
                value={imageUrl} 
                onChange={e => setImageUrl(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 font-mono" 
                placeholder="https://images.unsplash.com/... or cloud link"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Catalog Header Banner background URL</label>
              <input 
                type="url" 
                value={bannerUrl} 
                onChange={e => setBannerUrl(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 font-mono" 
                placeholder="https://images.unsplash.com/... wide landscape cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Thumbnail Visual Icon URL</label>
              <input 
                type="url" 
                value={thumbnailUrl} 
                onChange={e => setThumbnailUrl(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 font-mono" 
                placeholder="Mini thumbnail icon link"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Developer Cinematic Video Trailer URL (YT Link)</label>
              <input 
                type="url" 
                value={videoUrl} 
                onChange={e => setVideoUrl(e.target.value)} 
                className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 font-mono" 
                placeholder="Cinematic presentation video stream mp4"
              />
            </div>
          </div>
        </div>

        {/* Buttons submission */}
        <div className="flex gap-4 items-center justify-end border-t border-white/5 pt-6">
          <button 
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-white/5 hover:bg-white/5 rounded-xl text-3xs font-black uppercase tracking-widest text-slate-400 font-mono transition-colors"
          >
            Cancel and Dismiss
          </button>
          
          <button 
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-black text-3xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg hover:shadow-cyan-500/25 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-wait"
          >
            <Save className="w-4 h-4" /> {loading ? 'Compiling Ledger Entry...' : (editProduct ? 'Commit Updates' : 'Publish Entry')}
          </button>
        </div>

      </form>
    </div>
  );
}
