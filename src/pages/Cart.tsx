import React, { useState } from 'react';
import { useCart } from '../components/cart/CartContext';
import { Trash2, ShieldCheck, ArrowRight, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Cart() {
  const { cart, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  const handleProceedToCheckout = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      return navigate('/login');
    }
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-white py-20 bg-[#0a0a0b] px-4">
        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-6 border border-white/10">
          <ShoppingBag className="w-8 h-8 text-amber-500" />
        </div>
        <h2 className="text-xl font-bold mb-2">Your Shopping Cart is Empty</h2>
        <p className="text-xs text-slate-500 max-w-xs text-center mb-6 leading-relaxed">
          Looks like you haven't added any digital downloads, console memberships, or keys yet.
        </p>
        <Link to="/store" className="bg-amber-500 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-black transition-all hover:bg-amber-400">
          Back to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0a0a0b] text-white p-6 md:p-10 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="border-b border-white/5 pb-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight">Shopping Cart</h1>
            <p className="text-xs text-slate-400 font-mono">Review active items in your local session terminal.</p>
          </div>
          <Link to="/store" className="text-xs text-amber-500 hover:text-amber-400 font-semibold uppercase tracking-wider transition-colors">
            Continue Shopping
          </Link>
        </div>

        {/* Cart List */}
        <div className="space-y-4">
          {cart.map((item) => (
            <div key={item.product._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-[#111113] border border-white/5 rounded-2xl shadow-lg hover:border-white/10 transition-all">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-black border border-white/5 rounded-xl overflow-hidden shrink-0">
                  <img 
                    src={item.product.media?.mainImage?.url || item.product.image || 'https://via.placeholder.com/64'} 
                    alt={item.product.productName} 
                    className="w-full h-full object-cover" 
                  />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-200">{item.product.productName}</h4>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">Price: ₹{item.price.toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500 mt-1">Quantity: <span className="font-bold text-slate-300">{item.quantity}</span></p>
                </div>
              </div>
              
              <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                <span className="font-mono text-lg font-bold text-slate-100">
                  ₹{item.total.toLocaleString('en-IN')}
                </span>
                <button 
                  onClick={() => removeFromCart(item.product._id)} 
                  className="text-rose-500 hover:bg-[#1f1618] hover:text-rose-400 p-2.5 rounded-xl border border-transparent hover:border-rose-500/10 transition-all cursor-pointer"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Total Summary */}
        <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left self-stretch md:self-auto">
            <span className="text-[10px] font-bold uppercase text-slate-500 tracking-widest block">Cart subtotal</span>
            <span className="text-3xl font-black font-mono text-slate-100 block">
              ₹{cartTotal.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="w-full md:w-auto min-w-[280px] space-y-3">
            <button 
              onClick={handleProceedToCheckout} 
              className="w-full bg-amber-500 hover:bg-amber-400 text-black py-4 px-6 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 cursor-pointer scale-100 hover:scale-101 active:scale-99"
            >
              Proceed to checkout <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-center gap-1.5 text-slate-500 text-[10px] uppercase font-bold tracking-wider select-none">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Full compliance SSL checkout</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
