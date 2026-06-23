import React, { useState, useEffect } from 'react';
import { useCart } from '../components/cart/CartContext';
import { MapPin, Plus, ShieldCheck, CheckCircle2, Ticket, Wallet as WalletIcon, Coins, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../components/auth/AuthContext';

interface Address {
  _id: string;
  fullName: string;
  mobileNumber: string;
  houseNumber: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  addressType: string;
  isDefault: boolean;
}

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Loading, Errors & Success
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successOrder, setSuccessOrder] = useState<any | null>(null);

  // Addresses & Selected Destination
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);

  // Wallets & Coins
  const [walletBalance, setWalletBalance] = useState(0);
  const [userCoins, setUserCoins] = useState(0);
  const [useWallet, setUseWallet] = useState(false);
  const [useCoins, setUseCoins] = useState(false);

  // Coupon Manager
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'razorpay' | 'wallet'>('wallet');

  // Inline Address form
  const [addrForm, setAddrForm] = useState({
    fullName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '',
    mobileNumber: '',
    houseNumber: '',
    streetAddress: '',
    landmark: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    addressType: 'home' as 'home' | 'work' | 'other',
    isDefault: true
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (cart.length === 0) {
      navigate('/cart');
      return;
    }
    fetchAddresses();
    fetchWalletAndProfile();
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/addresses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        const mappedAddresses = data.addresses.map((addr: any) => ({
          ...addr,
          mobileNumber: addr.mobileNumber || addr.phone || '',
          streetAddress: addr.street || addr.streetAddress || ''
        }));
        setAddresses(mappedAddresses);
        const defaultAddr = mappedAddresses.find((a: any) => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr._id);
        } else if (mappedAddresses.length > 0) {
          setSelectedAddressId(mappedAddresses[0]._id);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchWalletAndProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Get wallet
      const wRes = await fetch('/api/wallets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const wData = await wRes.json();
      if (wData.success && wData.wallet) {
        setWalletBalance(wData.wallet.balance?.currentBalance || 0);
      }

      // Refresh rewards details
      const uRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const uData = await uRes.json();
      if (uData.success) {
        setUserCoins(uData.user?.rewardPoints || 0);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ code: couponCode, subtotal: cartTotal })
      });
      const data = await res.json();
      if (data.success) {
        setAppliedCoupon(data);
        setCouponSuccess(data.message || 'Coupon Applied!');
      } else {
        setCouponError(data.message || 'Invalid coupon.');
      }
    } catch (err: any) {
      setCouponError('Error validating coupon code.');
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!addrForm.fullName.trim() || !addrForm.mobileNumber.trim() || !addrForm.houseNumber.trim() || !addrForm.streetAddress.trim() || !addrForm.city.trim() || !addrForm.state.trim() || !addrForm.postalCode.trim()) {
      setError('Please fill in all address parameters.');
      return;
    }

    if (!/^[0-9]{10}$/.test(addrForm.mobileNumber.trim())) {
      setError('Provide a valid 10-digit phone number.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...addrForm,
          street: addrForm.streetAddress
        })
      });
      const data = await res.json();
      if (data.success) {
        const createdAddr = {
          ...data.address,
          mobileNumber: data.address.phone || data.address.mobileNumber || ''
        };
        setAddresses([createdAddr, ...addresses]);
        setSelectedAddressId(createdAddr._id);
        setShowAddAddressForm(false);
        // Reset state
        setAddrForm({
          fullName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : '',
          mobileNumber: '',
          houseNumber: '',
          streetAddress: '',
          landmark: '',
          city: '',
          state: '',
          country: 'India',
          postalCode: '',
          addressType: 'home',
          isDefault: true
        });
      } else {
        setError(data.message || 'Address save failure.');
      }
    } catch (err: any) {
      setError('Networking failure saving address details.');
    }
  };

  // Math totals calculation
  const getTotals = () => {
    const subtotal = cartTotal;
    const shippingPrice = subtotal > 1000 ? 0 : 50;
    const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    
    // Max 10% of total can be paid in coins, each coin is ₹1
    const maxCoinsApplicable = Math.round(subtotal * 0.1);
    const coinsUsedValue = useCoins ? Math.min(userCoins, maxCoinsApplicable) : 0;

    const partialTotal = Math.max(0, subtotal + shippingPrice - couponDiscount - coinsUsedValue);
    const taxPrice = Math.round(partialTotal * 0.18); // 18% GST standard compliance
    const realTotal = partialTotal + taxPrice;

    const walletContribution = useWallet ? Math.min(walletBalance, realTotal) : 0;
    const finalAmountDue = Math.max(0, realTotal - walletContribution);

    return {
      subtotal,
      shippingPrice,
      couponDiscount,
      coinsUsedValue,
      taxPrice,
      realTotal,
      walletContribution,
      finalAmountDue
    };
  };

  const totals = getTotals();

  // If finalAmountDue is 0 because of wallet contribution, force "wallet" payment method
  useEffect(() => {
    if (totals.finalAmountDue === 0 && useWallet) {
      setPaymentMethod('wallet');
    }
  }, [totals.finalAmountDue, useWallet]);

  const handlePlaceOrder = async () => {
    setError('');
    
    if (!selectedAddressId) {
      setError('Please add or select a delivery address to complete your checkout.');
      return;
    }

    if (paymentMethod === 'wallet' && walletBalance < (useWallet ? totals.realTotal : totals.finalAmountDue)) {
      if (!useWallet) {
         setError('Insufficient wallet balance to pay amount. Select another payment method.');
         return;
      }
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const payload = {
        paymentMethod: paymentMethod === 'wallet' ? 'wallet' : paymentMethod,
        summary: {
          subtotal: totals.subtotal,
          discount: totals.couponDiscount,
          rewardsApplied: totals.coinsUsedValue,
          walletApplied: totals.walletContribution,
          tax: totals.taxPrice,
          total: totals.realTotal // Final amount billed to order system
        },
        deliveryAddress: selectedAddressId,
        items: cart.map(item => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.price,
          total: item.total
        }))
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        clearCart();
        setSuccessOrder(data.order);
      } else {
        setError(data.message || 'Operation forbidden. Verify wallet details.');
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred while executing order.');
    } finally {
      setLoading(false);
    }
  };

  // If order was successfully completed, show success screen!
  if (successOrder) {
    const chosenDestination = addresses.find(a => a._id === selectedAddressId) || successOrder.shippingAddress || successOrder.shipping?.address;
    return (
      <div className="flex-1 bg-[#0a0a0b] text-white p-6 md:p-12 min-h-screen flex items-center justify-center">
        <div className="max-w-2xl w-full bg-[#111113] border border-emerald-500/20 rounded-2xl p-8 space-y-8 shadow-2xl relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center border-4 border-[#0a0a0b] shadow-lg">
             <CheckCircle2 className="w-6 h-6 text-black" />
          </div>

          <div className="text-center space-y-1.5 pt-4">
             <h1 className="text-2xl font-black uppercase text-emerald-400">Order Purchased Successfully!</h1>
             <p className="text-xs text-slate-500 font-mono">Order Number: {successOrder.orderNumber || successOrder.orderId}</p>
          </div>

          {/* Details breakdown */}
          <div className="bg-black/30 border border-white/5 rounded-xl p-5 space-y-4">
             <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-500 uppercase">Payment Status:</span>
                <span className="text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                   {successOrder.payment?.status?.toUpperCase() || 'COMPLETED'}
                </span>
             </div>

             <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-slate-500 uppercase">Transaction ID:</span>
                <span className="text-slate-300 font-bold select-all">
                   TXN-{successOrder._id?.slice(-8).toUpperCase()}
                </span>
             </div>

             {chosenDestination && (
               <div className="border-t border-white/5 pt-3.5 space-y-1">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Delivery Destination:</h3>
                  <p className="text-xs text-slate-300 font-medium">
                     {chosenDestination.fullName || chosenDestination.fullName} (Ph: {chosenDestination.mobileNumber || chosenDestination.phone})
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                     {chosenDestination.houseNumber}, {chosenDestination.street || chosenDestination.streetAddress} {chosenDestination.landmark && `, ${chosenDestination.landmark}`}, {chosenDestination.city}, {chosenDestination.state}, {chosenDestination.postalCode}
                  </p>
               </div>
             )}
          </div>

          {/* Products Purchased list */}
          <div className="space-y-3">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Products Purchased:</h3>
             <div className="max-h-[150px] overflow-y-auto space-y-2.5 pr-2">
                {cart.map((item) => (
                  <div key={item.product._id} className="flex items-center gap-3 bg-black/20 p-2.5 rounded-lg border border-white/5 text-xs">
                     <div className="w-10 h-10 bg-slate-900 rounded overflow-hidden flex-shrink-0">
                        <img src={item.product?.media?.mainImage?.url || item.product.image || 'https://via.placeholder.com/40'} className="w-full h-full object-cover" />
                     </div>
                     <div className="flex-1 min-w-0 pr-4">
                        <p className="font-bold truncate text-slate-200">{item.product.productName}</p>
                        <p className="text-slate-500 font-mono">Qty: {item.quantity}</p>
                     </div>
                     <span className="font-mono font-bold text-slate-300">₹{item.total.toLocaleString()}</span>
                  </div>
                ))}
             </div>
          </div>

          {/* Action Navigation Options */}
          <div className="flex flex-col sm:flex-row gap-4 border-t border-white/5 pt-6">
             <button 
               onClick={() => navigate('/profile/orders')} 
               className="flex-1 py-3.5 bg-[#1e1e22] hover:bg-[#28282c] border border-white/5 text-xs text-slate-200 font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center"
             >
                View Orders List
             </button>
             <button 
               onClick={() => navigate('/profile')} 
               className="flex-1 py-3.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/10 cursor-pointer text-center"
             >
                Go to Library
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#0a0a0b] text-white p-6 md:p-10 min-h-screen">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Address, Review, coupon forms */}
        <div className="lg:col-span-2 space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h1 className="text-2xl font-black uppercase tracking-tight">Checkout</h1>
            <p className="text-xs text-slate-400 font-mono">Perform double-signed digital purchase validation.</p>
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {/* Section 1: Delivery Address */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <span className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                 <MapPin className="w-4 h-4 text-amber-500" /> Standard Delivery Address
              </span>
              {!showAddAddressForm && (
                <button
                  onClick={() => setShowAddAddressForm(true)}
                  className="text-xs text-amber-500 hover:text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                >
                   <Plus className="w-3.5 h-3.5" /> New Address
                </button>
              )}
            </div>

            {showAddAddressForm ? (
               <form onSubmit={handleCreateAddress} className="space-y-4 p-4 bg-black/20 rounded-xl border border-white/5">
                  <h4 className="text-[11px] font-bold text-amber-500 uppercase tracking-widest mb-2">Register delivery address to continue</h4>
                  <div className="grid grid-cols-2 gap-4">
                     <input required type="text" placeholder="Receiver Name" value={addrForm.fullName} onChange={(e)=>setAddrForm({...addrForm, fullName: e.target.value})} className="bg-black border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500" />
                     <input required type="tel" placeholder="Mobile Number" value={addrForm.mobileNumber} onChange={(e)=>setAddrForm({...addrForm, mobileNumber: e.target.value})} className="bg-black border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <input required type="text" placeholder="Flat, House no." value={addrForm.houseNumber} onChange={(e)=>setAddrForm({...addrForm, houseNumber: e.target.value})} className="bg-black border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500" />
                     <input required type="text" placeholder="Street Address" value={addrForm.streetAddress} onChange={(e)=>setAddrForm({...addrForm, streetAddress: e.target.value})} className="bg-black border border-white/10 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500" />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                     <input required type="text" placeholder="City" value={addrForm.city} onChange={(e)=>setAddrForm({...addrForm, city: e.target.value})} className="bg-black border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none" />
                     <input required type="text" placeholder="State" value={addrForm.state} onChange={(e)=>setAddrForm({...addrForm, state: e.target.value})} className="bg-black border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none" />
                     <input required type="text" placeholder="ZIP Code" value={addrForm.postalCode} onChange={(e)=>setAddrForm({...addrForm, postalCode: e.target.value})} className="bg-black border border-white/10 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none" />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                     <button type="button" onClick={() => setShowAddAddressForm(false)} className="px-4 py-2 bg-slate-800 text-xs font-bold uppercase rounded-lg text-slate-300">Cancel</button>
                     <button type="submit" className="px-4 py-2 bg-amber-500 text-xs font-bold uppercase rounded-lg text-black">Save Address</button>
                  </div>
               </form>
            ) : addresses.length === 0 ? (
               <div className="p-5 bg-rose-500/5 border border-rose-500/10 rounded-xl text-center space-y-3.5">
                  <p className="text-xs text-slate-400">
                     A registered delivery address layout is mandatory before checkout transactions can proceed.
                  </p>
                  <button 
                    onClick={() => setShowAddAddressForm(true)}
                    className="px-4 py-2.5 bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-black hover:scale-101 border border-amber-500/20 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all inline-flex items-center gap-1.5"
                  >
                     <Plus className="w-3.5 h-3.5" /> Click here to enter Address
                  </button>
               </div>
            ) : (
               <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label 
                      key={addr._id} 
                      className={`flex items-start gap-3 p-4 bg-black/20 border rounded-xl cursor-pointer transition-all ${selectedAddressId === addr._id ? 'border-amber-500 shadow-md shadow-amber-500/5' : 'border-white/5 hover:border-white/10'}`}
                    >
                       <input
                         type="radio"
                         name="checkout-address"
                         checked={selectedAddressId === addr._id}
                         onChange={() => setSelectedAddressId(addr._id)}
                         className="w-4 h-4 text-amber-500 bg-black border-white/10 mt-1 cursor-pointer focus:ring-amber-500"
                       />
                       <div className="text-xs space-y-1">
                          <p className="font-bold text-slate-200">{addr.fullName} <span className="font-normal font-mono text-[9px] text-slate-500 uppercase ml-2 px-1 border border-white/5 bg-white/5 rounded">{addr.addressType}</span></p>
                          <p className="text-slate-400 font-mono">Mobile: {addr.mobileNumber}</p>
                          <p className="text-slate-400">
                             {addr.houseNumber}, {addr.streetAddress}, {addr.city}, {addr.state} - {addr.postalCode}
                          </p>
                       </div>
                    </label>
                  ))}
               </div>
            )}
          </div>

          {/* Section 2: Order Items review */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
             <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-white/5 pb-2.5 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-amber-500" /> Review Order Items
             </h3>
             <div className="divide-y divide-white/5">
                {cart.map((item) => (
                  <div key={item.product._id} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-black border border-white/5 rounded-lg overflow-hidden shrink-0">
                           <img src={item.product?.media?.mainImage?.url || item.product.image || 'https://via.placeholder.com/48'} className="w-full h-full object-cover" />
                        </div>
                        <div>
                           <h4 className="font-bold text-xs text-slate-200">{item.product.productName}</h4>
                           <p className="text-[10px] text-slate-500 font-mono">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                        </div>
                     </div>
                     <span className="font-mono text-xs font-bold text-slate-300">₹{item.total.toLocaleString()}</span>
                  </div>
                ))}
             </div>
          </div>

          {/* Section 3: Promotions & Coupons */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
             <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <Ticket className="w-4 h-4 text-amber-500" /> Apply Coupon Code
             </h3>
             <form onSubmit={handleApplyCoupon} className="flex gap-3">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="e.g. GAMER20, PRO50, ELITE10"
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 uppercase tracking-widest font-mono"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#1e1e22] text-xs font-bold uppercase rounded-xl border border-white/5 hover:bg-[#2a2a2f]"
                >
                   Validate
                </button>
             </form>
             {couponError && <p className="text-[11px] text-rose-400 font-semibold">{couponError}</p>}
             {couponSuccess && <p className="text-[11px] text-emerald-400 font-semibold">{couponSuccess}</p>}
          </div>
        </div>

        {/* Right Side Sticky checkout panel */}
        <div className="space-y-6">
          {/* Wallet & Rewards Selections */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-5">
             <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-white/5 pb-2.5">
                Apply Ledger Benefits
             </h3>

             {/* Coins Points */}
             <div className="flex items-start gap-3 p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl">
                 <Coins className="w-5 h-5 text-amber-500 mt-1 shrink-0" />
                 <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono font-semibold text-slate-200">Elite Reward Coins: {userCoins} Available</p>
                    <p className="text-[10px] text-slate-500">Deduct up to 10% of subtotal. 1 coin = ₹1</p>
                    <label className="flex items-center gap-2 mt-2 leading-none select-none cursor-pointer">
                       <input
                         type="checkbox"
                         disabled={userCoins === 0}
                         checked={useCoins}
                         onChange={() => setUseCoins(!useCoins)}
                         className="w-3.5 h-3.5 rounded border-amber-500/20 bg-black text-amber-500 focus:ring-amber-500 cursor-pointer disabled:opacity-50"
                       />
                       <span className="text-[11px] text-amber-500 font-bold uppercase tracking-wider">Apply Reward points</span>
                    </label>
                 </div>
             </div>

             {/* Wallets */}
             <div className="flex items-start gap-3 p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
                 <WalletIcon className="w-5 h-5 text-cyan-400 mt-1 shrink-0" />
                 <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono font-semibold text-slate-200">Vest Wallet Balance: ₹{walletBalance.toLocaleString()}</p>
                    <p className="text-[10px] text-slate-500">Redeem secure balance toward billing.</p>
                    <label className="flex items-center gap-2 mt-2 leading-none select-none cursor-pointer">
                       <input
                         type="checkbox"
                         disabled={walletBalance === 0}
                         checked={useWallet}
                         onChange={() => setUseWallet(!useWallet)}
                         className="w-3.5 h-3.5 rounded border-cyan-500/20 bg-black text-cyan-400 focus:ring-cyan-500 cursor-pointer disabled:opacity-50"
                       />
                       <span className="text-[11px] text-cyan-400 font-bold uppercase tracking-wider">Redeem Wallet balance</span>
                    </label>
                 </div>
             </div>
          </div>

          {/* Payment Type */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4">
             <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-white/5 pb-2.5">
                Payment Method Selector
             </h3>
             <div className="space-y-2.5">
                {[
                  { id: 'wallet', label: 'Vest Wallet', checked: paymentMethod === 'wallet', desc: `Deducts balance: ₹${walletBalance}` },
                  { id: 'stripe', label: 'Card via Stripe', checked: paymentMethod === 'stripe', desc: 'Secure debit or credit card' },
                  { id: 'razorpay', label: 'Razorpay / UPI', checked: paymentMethod === 'razorpay', desc: 'GPay, Paytm, PhonePe UPI' }
                ].map(gateway => (
                  <label 
                    key={gateway.id} 
                    className={`flex items-start gap-3 p-3.5 border rounded-xl cursor-pointer transition-all ${paymentMethod === gateway.id ? 'border-amber-500 bg-amber-500/5' : 'border-white/5 hover:border-white/10'}`}
                  >
                     <input
                       type="radio"
                       name="checkout-gateways"
                       checked={paymentMethod === gateway.id}
                       onChange={() => setPaymentMethod(gateway.id as any)}
                       className="w-4 h-4 text-amber-500 bg-black border-white/10 focus:ring-amber-500 cursor-pointer mt-0.5"
                     />
                     <div className="text-xs leading-none">
                        <p className="font-bold text-slate-200">{gateway.label}</p>
                        <p className="text-[10px] text-slate-500 mt-1 font-mono">{gateway.desc}</p>
                     </div>
                  </label>
                ))}
             </div>
          </div>

          {/* Pricing calculations details */}
          <div className="bg-[#111113] border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
             <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider border-b border-white/5 pb-2.5">
                Bill Payment Summary
             </h3>

             <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                   <span className="text-slate-500">Cart Items Subtotal:</span>
                   <span className="font-mono">₹{totals.subtotal.toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                   <span className="text-slate-500">Shipping Delivery Charge:</span>
                   <span className="font-mono">{totals.shippingPrice === 0 ? 'FREE' : `₹${totals.shippingPrice}`}</span>
                </div>

                {totals.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                     <span>Coupon Discount:</span>
                     <span className="font-mono">- ₹{totals.couponDiscount.toLocaleString()}</span>
                  </div>
                )}

                {totals.coinsUsedValue > 0 && (
                  <div className="flex justify-between text-amber-500">
                     <span>Loyalty Coins Discount:</span>
                     <span className="font-mono">- ₹{totals.coinsUsedValue.toLocaleString()}</span>
                  </div>
                )}

                {totals.walletContribution > 0 && (
                  <div className="flex justify-between text-cyan-400 font-semibold">
                     <span>Wallet contributed balance:</span>
                     <span className="font-mono">- ₹{totals.walletContribution.toLocaleString()}</span>
                  </div>
                )}

                <div className="flex justify-between">
                   <span className="text-slate-500">Regulatory GST Tax (18%):</span>
                   <span className="font-mono">₹{totals.taxPrice.toLocaleString()}</span>
                </div>

                <div className="border-t border-white/5 pt-3 flex justify-between items-center text-sm font-bold mt-2">
                   <span className="text-slate-200 uppercase">Final Amount Due:</span>
                   <span className="text-2xl font-black font-mono text-amber-500">₹{totals.finalAmountDue.toLocaleString()}</span>
                </div>
             </div>

             <div className="pt-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handlePlaceOrder}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-black py-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                   {loading ? (
                     <>Securing transaction...</>
                   ) : (
                     <>
                       Complete Purchase <ArrowRight className="w-4 h-4" />
                     </>
                   )}
                </button>
             </div>

             <div className="flex items-center justify-center gap-1.5 text-slate-500 text-[10px] uppercase font-semibold select-none pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Double-Signed Vault Authentication</span>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}
