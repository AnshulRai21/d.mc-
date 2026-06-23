import React from 'react';
import { Sparkles, Gamepad2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function fetchFeatured() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.success && data.products) {
          const mapped = data.products.slice(0, 4).map((p: any) => ({
            id: p._id,
            name: p.productName,
            price: p.pricing.salePrice || p.pricing.basePrice,
            originalPrice: p.pricing.isOnSale ? p.pricing.basePrice : undefined,
            isOnSale: p.pricing.isOnSale,
            image: p.media.mainImage?.url || p.media.images[0]?.url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
            category: p.categoryName || p.category || 'Game',
            platform: p.platforms?.[0] || 'Digital',
            rating: p.ratings?.averageRating || 0
          }));
          setFeaturedProducts(mapped);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchFeatured();
  }, []);

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white">
      {/* Hero Banner Area */}
      <div className="relative h-[60vh] min-h-[500px]">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=2000&q=80" alt="Hero" className="w-full h-full object-cover opacity-40 mix-blend-luminosity" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0b] via-[#0a0a0b]/80 to-transparent" />
        </div>
        
        <div className="relative z-10 h-full flex flex-col justify-center px-8 md:px-16 max-w-4xl space-y-6">
          <span className="inline-block px-3 py-1 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-[10px] font-black tracking-widest uppercase rounded">Platform Exclusive</span>
          <h2 className="text-5xl md:text-7xl font-black text-white leading-tight uppercase tracking-tighter drop-shadow-2xl">
            Beyond <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">Reality.</span>
          </h2>
          <p className="text-lg text-slate-300 font-mono max-w-xl">
            Pre-order the ultimate sci-fi action thriller and secure your platinum founder's key immediately.
          </p>
          <div className="flex gap-4 pt-4">
            <button className="px-8 py-4 bg-cyan-500 hover:bg-cyan-400 transition-colors text-black font-black uppercase text-sm tracking-widest rounded-xl shadow-lg shadow-cyan-500/20">
              Pre-Order Now
            </button>
            <button className="px-8 py-4 bg-white/10 hover:bg-white/20 transition-colors text-white font-bold uppercase text-sm tracking-widest rounded-xl border border-white/10 backdrop-blur-md">
              Watch Trailer
            </button>
          </div>
        </div>
      </div>

      {/* Featured Games */}
      <div className="px-8 md:px-16 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
              <Gamepad2 className="text-cyan-400 w-6 h-6" /> Featured Titles
            </h3>
            <p className="text-sm text-slate-500 font-mono mt-1">Curated selections from the Vault</p>
          </div>
          <Link to="/store" className="text-[10px] uppercase font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 tracking-widest transition-colors">
            View Catalog <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        
        {loading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-[#111113] rounded-2xl border border-white/5 h-80 animate-pulse" />
              ))}
           </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
             {featuredProducts.map(p => <ProductCard key={p.id} {...p} />)}
          </div>
        ) : (
          <div className="py-20 text-center bg-[#111113] rounded-3xl border border-white/5">
             <p className="text-slate-500 font-mono text-sm">No featured transmission available at this coordinate.</p>
          </div>
        )}
      </div>

      {/* Trending & Flash Sales */}
      <div className="px-8 md:px-16 py-12 bg-black/50 border-y border-white/5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
           {/* Flash Sales */}
           <div>
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Flash Sales
                 </h3>
                 <span className="text-[10px] font-mono bg-rose-500/10 text-rose-400 px-2 py-1 rounded border border-rose-500/20">Ends in 04:23:45</span>
              </div>
              <div className="space-y-4">
                 {featuredProducts.slice(0, 2).map(p => (
                    <div key={p.id} className="flex gap-4 bg-white/5 border border-white/5 p-4 rounded-2xl hover:bg-white/10 transition-colors cursor-pointer">
                       <img src={p.image} alt="Game" className="w-24 h-24 object-cover rounded-xl shrink-0" />
                       <div className="flex flex-col justify-between pt-1">
                          <div>
                             <h4 className="font-bold text-white text-sm">{p.name}</h4>
                             <p className="text-[10px] text-slate-400 font-mono mt-1">{p.category}</p>
                          </div>
                          <div className="flex items-center gap-2">
                             <span className="text-rose-400 font-black">-50%</span>
                             <span className="text-sm font-mono font-bold text-white">₹{p.price}</span>
                             <span className="text-xs font-mono line-through text-slate-500">₹{p.originalPrice || (p.price * 2)}</span>
                          </div>
                       </div>
                    </div>
                 ))}
                 {featuredProducts.length === 0 && (
                    <p className="text-slate-600 font-mono text-xs italic">Awaiting vault transmission...</p>
                 )}
              </div>
           </div>

           {/* Trending */}
           <div>
              <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xl font-black uppercase tracking-tight">Top Trending</h3>
              </div>
              <div className="space-y-4">
                 {featuredProducts.slice(0, 3).map((p, i) => (
                    <div key={p.id} className="flex items-center gap-4 group cursor-pointer">
                       <h4 className="text-2xl font-black text-slate-700 font-mono w-6 group-hover:text-cyan-500 transition-colors">0{i + 1}</h4>
                       <img src={p.image} alt="Game" className="w-16 h-12 object-cover rounded shrink-0 opacity-80 group-hover:opacity-100 transition-opacity" />
                       <div className="flex-1 flex justify-between gap-4 border-b border-white/5 pb-4">
                          <div>
                             <h4 className="font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">{p.name}</h4>
                             <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.platform}</p>
                          </div>
                          <span className="text-sm font-mono font-bold text-white self-center">₹{p.price}</span>
                       </div>
                    </div>
                 ))}
                 {featuredProducts.length === 0 && (
                    <p className="text-slate-600 font-mono text-xs italic">Awaiting trend analysis...</p>
                 )}
              </div>
           </div>
        </div>
      </div>

      {/* Newsletter */}
      <div className="px-8 md:px-16 py-12 mb-12">
        <div className="rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-black border border-indigo-500/20 p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />
          
          <div className="relative z-10 max-w-xl mx-auto space-y-6">
            <Sparkles className="w-10 h-10 text-cyan-400 mx-auto" />
            <h3 className="text-3xl md:text-4xl font-black text-white uppercase tracking-tight">
              Never Miss A <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Vault Drop</span>
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Subscribe to the G-Vault transmission. Get exclusive access to limited flash deals, weekend free plays, and beta keys.
            </p>
            <div className="flex items-center mt-6 max-w-sm mx-auto">
              <input type="email" placeholder="Enter transmission cipher (Email)" className="flex-1 bg-black/50 border border-white/10 rounded-l-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-cyan-500 placeholder-slate-600 font-mono" />
              <button className="bg-cyan-500 hover:bg-cyan-400 text-black px-6 py-3.5 rounded-r-xl text-xs font-black uppercase tracking-widest transition-colors border border-cyan-500">Subscribe</button>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
