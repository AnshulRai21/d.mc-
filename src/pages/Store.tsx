import React, { useState, useEffect } from 'react';
import { Search, Filter, SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { useSearchParams } from 'react-router-dom';

export default function Store() {
  const [searchParams] = useSearchParams();
  const queryCategory = searchParams.get('category');
  const queryDeals = searchParams.get('deals');

  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(10000);

  // Sync with URL query params
  useEffect(() => {
    if (queryCategory) {
      if (queryCategory === 'game_key') setSelectedCategories(['RPG', 'Action']);
      else if (queryCategory === 'subscription') setSelectedCategories(['Subscription']);
      else if (queryCategory === 'gift_card') setSelectedCategories(['Gift Card']);
      else setSelectedCategories([queryCategory]);
    } else {
      setSelectedCategories([]);
    }
  }, [queryCategory]);

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch real products from API
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.success && data.products) {
          // Map backend product structure to frontend expectations
          const mapped = data.products.map((p: any) => ({
            id: p._id,
            name: p.productName,
            price: p.pricing.salePrice || p.pricing.basePrice,
            originalPrice: p.pricing.isOnSale ? p.pricing.basePrice : undefined,
            isOnSale: p.pricing.isOnSale,
            image: p.media.mainImage?.url || p.media.images[0]?.url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
            category: p.categoryName || p.category || 'Game',
            platform: p.platforms?.[0] || 'Digital',
            rating: p.ratings?.averageRating || 0,
            status: p.status
          }));
          setProducts(mapped);
        }
      } catch (e) {
        console.error('Failed to fetch products', e);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const handleCategoryToggle = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handlePlatformToggle = (plat: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(plat) ? prev.filter(p => p !== plat) : [...prev, plat]
    );
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = (p.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.some(c => (p.category || '').toLowerCase() === c.toLowerCase());
    const matchesPlatform = selectedPlatforms.length === 0 || selectedPlatforms.some(pt => (p.platform || '').toLowerCase().includes(pt.toLowerCase().replace(' series x/s', '').replace(' steam', '')));
    const matchesPrice = p.price <= maxPrice;
    const matchesDeals = queryDeals === 'true' ? p.isOnSale === true : true;
    return matchesSearch && matchesCategory && matchesPlatform && matchesPrice && matchesDeals;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h2 className="text-3xl lg:text-4xl font-black uppercase tracking-tight">Game Catalog</h2>
          <p className="text-sm font-mono text-slate-500 mt-2">Unearth legendary deals to amplify your gaming reality.</p>
        </div>
      </div>

      {/* Toolbar / Filters */}
      <div className="flex flex-col lg:flex-row gap-6 mb-10">
        <div className="lg:hidden">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between bg-[#111113] border border-white/5 p-4 rounded-xl text-sm font-bold uppercase tracking-widest text-slate-300"
          >
            <div className="flex items-center gap-2">
               <Filter className="w-4 h-4 text-cyan-400" /> 
               {showFilters ? 'Hide Filters' : 'Show Filters'}
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <aside className={`w-full lg:w-64 shrink-0 space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-[#111113] border border-white/5 p-5 rounded-2xl">
             <div className="flex items-center gap-2 mb-4 text-sm font-bold uppercase tracking-widest text-slate-300">
               <SlidersHorizontal className="w-4 h-4 text-cyan-400" /> Filters
             </div>
                          <div className="space-y-4">
               <div>
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Category</h4>
                 <div className="space-y-2">
                   {['Action', 'RPG', 'Strategy', 'Shooter', 'Sports', 'Subscription', 'Gift Card'].map(cat => (
                     <label key={cat} className="flex items-center gap-2 cursor-pointer group text-sm">
                       <input 
                         type="checkbox" 
                         checked={selectedCategories.includes(cat)}
                         onChange={() => handleCategoryToggle(cat)}
                         className="w-4 h-4 rounded border-white/10 bg-black/50 text-cyan-500 focus:ring-cyan-500/50 focus:ring-offset-0 focus:ring-offset-transparent cursor-pointer" 
                       />
                       <span className="text-slate-400 group-hover:text-white transition-colors">{cat}</span>
                     </label>
                   ))}
                 </div>
               </div>
               
               <div className="h-px bg-white/5 my-4" />

               <div>
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Platform</h4>
                 <div className="space-y-2">
                   {['PC Steam', 'PS5', 'Xbox Series X/S', 'Nintendo Switch'].map(plat => (
                     <label key={plat} className="flex items-center gap-2 cursor-pointer group text-sm">
                       <input 
                         type="checkbox" 
                         checked={selectedPlatforms.includes(plat)}
                         onChange={() => handlePlatformToggle(plat)}
                         className="w-4 h-4 rounded border-white/10 bg-black/50 text-cyan-500 focus:ring-cyan-500/50 focus:ring-offset-0 focus:ring-offset-transparent cursor-pointer" 
                       />
                       <span className="text-slate-400 group-hover:text-white transition-colors">{plat}</span>
                     </label>
                   ))}
                 </div>
               </div>

               <div className="h-px bg-white/5 my-4" />
               
               <div>
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Price Range</h4>
                 <input 
                   type="range" 
                   min="0" 
                   max="10000" 
                   value={maxPrice}
                   onChange={(e) => setMaxPrice(Number(e.target.value))}
                   className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500" 
                 />
                 <div className="flex justify-between text-xs text-slate-500 font-mono mt-2">
                   <span>₹0</span>
                   <span>₹{maxPrice.toLocaleString('en-IN')}</span>
                 </div>
               </div>
             </div>
          </div>
        </aside>

        <div className="flex-1 space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search games..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#111113] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-cyan-500/50 font-mono"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sort:</span>
              <button className="flex items-center justify-between bg-[#111113] border border-white/5 rounded-xl px-4 py-2.5 text-sm text-white w-full sm:w-48 hover:bg-[#161619] transition-colors">
                 Trending Deals <ChevronDown className="w-4 h-4 ml-2" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
               <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
               <p className="font-mono text-cyan-500/50">Syncing with G-Vault...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map(p => (
                <ProductCard key={p.id} {...p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-[#111113] rounded-3xl border border-dashed border-white/10">
               <X className="w-12 h-12 text-slate-700 mx-auto mb-4" />
               <h4 className="text-xl font-bold text-slate-500 uppercase tracking-tight">No transmissions found</h4>
               <p className="text-sm text-slate-600 font-mono mt-2">Adjust your filters or try another search sector.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
