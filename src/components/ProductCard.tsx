import React from 'react';
import { ShoppingCart, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from './cart/CartContext';

export interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  platform: string;
  rating: number;
  tags?: string[];
  isOnSale?: boolean;
  key?: React.Key;
}

export default function ProductCard({ id, name, price, originalPrice, image, category, platform, rating, tags, isOnSale }: ProductCardProps) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    addToCart({ _id: id, productName: name, image }, price);
    alert('Added to Cart!');
  };

  const handleBuyNow = () => {
    addToCart({ _id: id, productName: name, image }, price);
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
        body: JSON.stringify({ productId: id })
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

  return (
    <div className="bg-[#111113] rounded-2xl border border-white/5 overflow-hidden flex flex-col hover:border-cyan-500/30 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] hover:-translate-y-1 transition-all duration-300 group max-w-sm w-full relative">
      {/* Discount Badge */}
      {isOnSale && originalPrice && (
        <div className="absolute top-3 left-3 z-10 bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded shadow-lg backdrop-blur-md">
          -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
        </div>
      )}
      
      {/* Platform Badge */}
      <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur text-white text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-white/10 flex items-center gap-1">
        {platform}
      </div>

      <Link to={`/product/${id}`} className="h-44 relative overflow-hidden block">
        <img src={image} alt={name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111113] via-transparent to-transparent opacity-90" />
      </Link>
      
      <div className="p-5 flex flex-col flex-1 relative">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] text-cyan-400 font-mono bg-cyan-400/10 px-2 py-0.5 rounded uppercase font-bold tracking-widest border border-cyan-400/20">{category}</span>
            <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">
              ⭐ {rating.toFixed(1)}
            </div>
          </div>
          
          <Link to={`/product/${id}`} className="block">
            <h4 className="font-sans font-black text-white text-lg leading-tight line-clamp-2 group-hover:text-cyan-400 transition-colors drop-shadow-sm">{name}</h4>
          </Link>
        </div>

        <div className="pt-4 mt-auto border-t border-white/5 flex flex-col gap-3">
          <div className="flex flex-col">
            {isOnSale && originalPrice && (
              <span className="text-[10px] line-through text-slate-500 font-mono mb-0.5 decoration-rose-500/50">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-xl font-mono font-black text-white leading-none drop-shadow">
              ₹{price.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex gap-2">
            <button onClick={handleAddToCart} className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 border border-white/5">
              <ShoppingCart className="w-3.5 h-3.5" /> Cart
            </button>
            <button onClick={handleBuyNow} className="flex-1 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-cyan-500/20 active:scale-95">
              Buy Now
            </button>
            <button onClick={handleWishlist} className="px-3 bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 py-2 rounded-lg transition-colors border border-white/5 flex items-center justify-center group-hover:border-rose-500/20">
              <Heart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
