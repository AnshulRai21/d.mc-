import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, ShieldCheck, Gamepad2, Gift, Star, ArrowLeft, Store, Info, ThumbsUp, MessageSquare, User } from 'lucide-react';
import { useCart } from '../cart/CartContext';

export default function ProductDetails() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState<'about' | 'specs' | 'reviews'>('about');
  const [selectedImage, setSelectedImage] = useState(0);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  React.useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        if (data.success && data.product) {
          setProduct(data.product);
        } else {
          // Fallback if not found or invalid
          setProduct(null);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    if (id && id !== '1' && id !== '2') { // only fetch if it looks like a real id
       fetchProduct();
    } else {
       setLoading(false);
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return alert('Cannot add dummy product to cart. Please select a real product from the catalog.');
    addToCart({ 
      _id: product._id, 
      productName: product.productName, 
      image: product.media.mainImage?.url || product.media.images[0]?.url || images[0] 
    }, product.pricing.salePrice || product.pricing.basePrice);
    alert('Added to Cart!');
  };

  const handleBuyNow = () => {
    if (!product) return alert('Please select a real product from the catalog.');
    addToCart({ 
      _id: product._id, 
      productName: product.productName, 
      image: product.media.mainImage?.url || product.media.images[0]?.url || images[0] 
    }, product.pricing.salePrice || product.pricing.basePrice);
    navigate('/cart');
  };

  const handleWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Please login to use wishlist');
      const res = await fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId: product?._id || id })
      });
      const data = await res.json();
      if (data.success) {
        alert(data.added ? 'Added to Wishlist' : 'Removed from Wishlist');
      } else {
        alert(data.message || 'Error updating wishlist');
      }
    } catch (e) {
      alert('Network error');
    }
  };

  const images = product?.media?.images?.map((img: any) => img.url) || [
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80",
  ];

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0b] text-cyan-500 font-mono">
         <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4" />
         <p>Accessing G-Vault Database...</p>
      </div>
    );
  }

  if (!product && id !== '1') {
     return (
        <div className="flex-1 flex flex-col items-center justify-center bg-[#0a0a0b] p-10 text-center">
           <Info className="w-16 h-16 text-slate-700 mb-6" />
           <h2 className="text-2xl font-black uppercase text-white tracking-tight">Transmission Interrupted</h2>
           <p className="text-slate-500 font-mono mt-2 max-w-md">The product coordinate {id} does not exist in our active catalog databases.</p>
           <Link to="/store" className="mt-8 px-8 py-3 bg-cyan-500 text-black font-bold uppercase rounded-xl">Return to Catalog</Link>
        </div>
     );
  }

  // Use fallback dummy for '1' if product not found to avoid breaking UI entirely while transitioning
  const displayProduct = product || {
     productName: 'Cyberpunk 2077',
     category: 'Action RPG',
     ratings: { averageRating: 4.8 },
     description: 'Cyberpunk 2077 is an open-world, action-adventure RPG set in the dark future of Night City — a dangerous megalopolis obsessed with power, glamor, and ceaseless body modification.',
     platforms: ['PC (Steam Key)'],
     pricing: { basePrice: 2999, salePrice: 1499, isOnSale: true },
     vendorName: 'Vault Prime'
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white">
      {/* Banner Backdrop */}
      <div className="relative h-[25vh] min-h-[200px]">
        <img src={images[0]} alt="Backdrop" className="w-full h-full object-cover opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/80 to-transparent" />
      </div>

      <div className="px-6 md:px-12 -mt-16 relative z-10 w-full max-w-[1400px] mx-auto pb-20">
         <Link to="/store" className="inline-flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 font-bold mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Store
         </Link>

         <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Gallery */}
            <div className="lg:col-span-5 space-y-4">
               <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#111113] flex items-center justify-center">
                 <img src={images[selectedImage]} alt="Game Main" className="max-w-full max-h-full object-contain" />
               </div>

               {/* Thumbnails */}
               <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
                 {images.map((img: string, idx: number) => (
                   <button 
                     key={idx} 
                     onClick={() => setSelectedImage(idx)}
                     className={`w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-cyan-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100 hover:border-white/20'}`}
                   >
                     <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                   </button>
                 ))}
               </div>
            </div>

            {/* Middle: Product Info */}
            <div className="lg:col-span-4 flex flex-col space-y-6">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                     <span className="text-[10px] text-cyan-400 font-mono bg-cyan-400/10 px-2 py-0.5 rounded uppercase font-bold tracking-widest border border-cyan-400/20">{displayProduct.category}</span>
                     <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                       <Star className="w-3 h-3 fill-amber-400" /> {displayProduct.ratings?.averageRating || 0}
                     </div>
                     <span className="text-xs text-cyan-500 hover:underline cursor-pointer">1,245 reviews</span>
                  </div>
                  <h1 className="text-3xl font-black uppercase tracking-tight text-white leading-tight mb-2">
                     {displayProduct.productName}
                  </h1>
                   <div className="flex items-center gap-2 text-sm text-slate-400 mb-6">
                      sold by <Link to="#" className="text-cyan-400 hover:underline flex items-center gap-1 font-bold"><Store className="w-4 h-4"/> {displayProduct.vendorName || 'Official Seller'}</Link>
                   </div>
                  <p className="text-slate-400 font-mono text-sm leading-relaxed mb-6">
                     {displayProduct.description || displayProduct.shortDescription || 'No description provided for this product.'}
                  </p>
                  
                  <div className="space-y-3 pb-6 border-b border-white/5">
                     <div className="flex items-center gap-3 text-sm text-slate-300">
                        <Gamepad2 className="w-5 h-5 text-slate-500" /> 
                        <span className="text-slate-500 font-mono text-[10px] uppercase tracking-widest w-24">Platform</span>
                        <span className="font-bold">{displayProduct.platforms?.[0] || 'Digital'}</span>
                     </div>
                     <div className="flex items-center gap-3 text-sm text-slate-300">
                        <Info className="w-5 h-5 text-slate-500" /> 
                        <span className="text-slate-500 font-mono text-[10px] uppercase tracking-widest w-24">Delivery</span>
                        <span className="font-bold text-emerald-400">Instant Download</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Right: Purchase Box (Amazon Style) */}
            <div className="lg:col-span-3">
               <div className="bg-[#111113] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6 sticky top-24">
                  <div className="flex flex-col">
                     {displayProduct.pricing.isOnSale && (
                        <span className="text-xs bg-rose-500/20 text-rose-400 px-2 py-1 rounded font-black tracking-widest uppercase mb-2 border border-rose-500/20 w-max">
                           -{Math.round(((displayProduct.pricing.basePrice - displayProduct.pricing.salePrice) / displayProduct.pricing.basePrice) * 100)}% DEAL
                        </span>
                     )}
                     <div className="flex items-end gap-3 mb-1">
                        <span className="text-4xl font-mono font-black text-white leading-none">₹{(displayProduct.pricing.salePrice || displayProduct.pricing.basePrice).toLocaleString()}</span>
                     </div>
                     {displayProduct.pricing.isOnSale && (
                        <span className="text-sm text-slate-500 font-mono decoration-rose-500/50">M.R.P: <span className="line-through">₹{displayProduct.pricing.basePrice.toLocaleString()}</span></span>
                     )}
                  </div>

                  <div className="space-y-4">
                     <div className="text-emerald-400 text-sm font-bold flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                        In Stock
                     </div>
                     
                     <button onClick={handleBuyNow} className="w-full py-4 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-lg shadow-cyan-500/20">
                        Buy Now Securely
                     </button>
                     <div className="grid grid-cols-2 gap-3">
                        <button onClick={handleAddToCart} className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-colors border border-white/10 flex items-center justify-center gap-2">
                           <ShoppingCart className="w-4 h-4" /> Add to Cart
                        </button>
                        <button onClick={handleWishlist} className="w-full py-3 bg-white/5 hover:bg-white/10 text-rose-400 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors border border-white/10 flex items-center justify-center gap-2">
                           <Heart className="w-4 h-4" /> Wishlist
                        </button>
                     </div>
                  </div>

                  <div className="pt-4 border-t border-white/5 space-y-3">
                     <div className="flex items-center gap-3 text-xs text-slate-400">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" /> 
                        <span>Secure transaction via Wallet</span>
                     </div>
                     <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Ships from</span>
                        <span className="text-white font-medium">Vault Marketplace</span>
                     </div>
                     <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Sold by</span>
                        <span className="text-cyan-400 font-medium">{displayProduct.vendorName || 'Vault Prime'}</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Tabs Section */}
         <div className="mt-16 border-t border-white/5 pt-8">
            <div className="flex gap-8 border-b border-white/5 mb-8">
               <button 
                  onClick={() => setActiveTab('about')}
                  className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'about' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-white'}`}
               >
                  About this game
               </button>
               <button 
                  onClick={() => setActiveTab('specs')}
                  className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'specs' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-white'}`}
               >
                  System Requirements
               </button>
               <button 
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-4 text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === 'reviews' ? 'text-cyan-400 border-b-2 border-cyan-400' : 'text-slate-500 hover:text-white'}`}
               >
                  Customer Reviews
               </button>
            </div>

            <div className="max-w-4xl">
               {activeTab === 'about' && (
                  <div className="space-y-6 text-slate-300 font-mono text-sm leading-relaxed">
                     <p>Cyberpunk 2077 is an open-world, action-adventure RPG set in the metropolis of Night City, where you play as a cyberpunk mercenary wrapped up in a do-or-die fight for survival.</p>
                     <p>Improved and featuring all-new free additional content, customize your character and playstyle as you take on jobs, build a reputation, and unlock upgrades.</p>
                     <ul className="list-disc pl-5 space-y-2 mt-4 text-slate-400">
                        <li>Create your own cyberpunk and become a legend on the streets of Night City.</li>
                        <li>Journey through a city that sets new standards in terms of visuals, complexity and depth.</li>
                        <li>Take the riskiest job of your life and go after a prototype implant that is the key to immortality.</li>
                     </ul>
                  </div>
               )}

               {activeTab === 'specs' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="bg-[#111113] p-6 rounded-2xl border border-white/5">
                        <h3 className="text-cyan-400 font-bold uppercase mb-4 text-sm tracking-widest">Minimum</h3>
                        <ul className="space-y-4 text-xs font-mono text-slate-400">
                           <li><strong className="text-white">OS:</strong> 64-bit Windows 10</li>
                           <li><strong className="text-white">Processor:</strong> Core i7-6700 or Ryzen 5 1600</li>
                           <li><strong className="text-white">Memory:</strong> 12 GB RAM</li>
                           <li><strong className="text-white">Graphics:</strong> GeForce GTX 1060 6GB</li>
                           <li><strong className="text-white">DirectX:</strong> Version 12</li>
                           <li><strong className="text-white">Storage:</strong> 70 GB SSD</li>
                        </ul>
                     </div>
                     <div className="bg-[#111113] p-6 rounded-2xl border border-white/5">
                        <h3 className="text-emerald-400 font-bold uppercase mb-4 text-sm tracking-widest">Recommended</h3>
                        <ul className="space-y-4 text-xs font-mono text-slate-400">
                           <li><strong className="text-white">OS:</strong> 64-bit Windows 10</li>
                           <li><strong className="text-white">Processor:</strong> Core i7-12700 or Ryzen 7 7800X3D</li>
                           <li><strong className="text-white">Memory:</strong> 16 GB RAM</li>
                           <li><strong className="text-white">Graphics:</strong> GeForce RTX 2060 SUPER</li>
                           <li><strong className="text-white">DirectX:</strong> Version 12</li>
                           <li><strong className="text-white">Storage:</strong> 70 GB SSD</li>
                        </ul>
                     </div>
                  </div>
               )}

               {activeTab === 'reviews' && (
                  <div className="space-y-8">
                     <div className="flex items-center gap-8 bg-[#111113] p-6 rounded-2xl border border-white/5">
                        <div className="text-center shrink-0">
                           <div className="text-5xl font-black text-white mb-2">4.8</div>
                           <div className="flex text-amber-400 justify-center mb-1"><Star fill="currentColor" className="w-4 h-4"/><Star fill="currentColor" className="w-4 h-4"/><Star fill="currentColor" className="w-4 h-4"/><Star fill="currentColor" className="w-4 h-4"/><Star fill="currentColor" className="w-4 h-4 opacity-50"/></div>
                           <div className="text-[10px] text-slate-500 font-mono">1,245 global ratings</div>
                        </div>
                        <div className="flex-1 space-y-2">
                           {[5,4,3,2,1].map(star => (
                              <div key={star} className="flex items-center gap-3 text-xs font-mono text-slate-400">
                                 <span className="w-6">{star} star</span>
                                 <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full bg-amber-400" style={{width: `${star === 5 ? 75 : star === 4 ? 15 : star === 3 ? 5 : 2}%`}}></div>
                                 </div>
                                 <span className="w-8 text-right">{star === 5 ? '75%' : star === 4 ? '15%' : star === 3 ? '5%' : '<2%'}</span>
                              </div>
                           ))}
                        </div>
                     </div>

                     <div className="space-y-6">
                        <h3 className="text-lg font-bold text-white">Top reviews</h3>
                        {[1, 2].map(review => (
                           <div key={review} className="border-b border-white/5 pb-6">
                              <div className="flex items-center gap-3 mb-2">
                                 <div className="w-8 h-8 rounded-full bg-slate-800 shrink-0 flex items-center justify-center text-slate-400">
                                    <User className="w-4 h-4" />
                                 </div>
                                 <div>
                                    <h4 className="text-sm font-bold text-slate-300">GamerGuy99</h4>
                                    <div className="flex items-center gap-2">
                                       <div className="flex text-amber-400"><Star fill="currentColor" className="w-3 h-3"/><Star fill="currentColor" className="w-3 h-3"/><Star fill="currentColor" className="w-3 h-3"/><Star fill="currentColor" className="w-3 h-3"/><Star fill="currentColor" className="w-3 h-3"/></div>
                                       <span className="text-[10px] text-emerald-400 font-bold bg-emerald-400/10 px-1.5 py-0.5 rounded border border-emerald-400/20">Verified Purchase</span>
                                    </div>
                                 </div>
                              </div>
                              <h5 className="font-bold text-white text-sm mb-2">Absolute Masterpiece!</h5>
                              <p className="text-sm text-slate-400 font-mono mb-4">Been waiting for this game for years and it did not disappoint. The key was delivered instantly and activated on Steam without any issues. Graphics are insane on ultra settings!</p>
                              <div className="flex gap-4 text-xs text-slate-500 font-mono">
                                 <button className="flex items-center gap-1 hover:text-cyan-400"><ThumbsUp className="w-4 h-4"/> 124 found this helpful</button>
                                 <button className="flex items-center gap-1 hover:text-white"><MessageSquare className="w-4 h-4"/> Comment</button>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>
               )}
            </div>
         </div>

      </div>
    </div>
  );
}
