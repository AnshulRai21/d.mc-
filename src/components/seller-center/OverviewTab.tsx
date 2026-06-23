import React from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Activity, 
  Boxes, 
  ArrowRight,
  User,
  Calendar
} from 'lucide-react';
import { MetricSummary, ProductAnalytics, SellerOrder } from './types';

interface OverviewTabProps {
  summary: MetricSummary | null;
  productAnalytics: ProductAnalytics[];
  orders: SellerOrder[];
  onNavigateTab: (tab: string) => void;
}

export default function OverviewTab({ summary, productAnalytics, orders, onNavigateTab }: OverviewTabProps) {
  const displaySummary = summary || {
    totalProducts: 0,
    activeProducts: 0,
    totalSales: 0,
    revenue: 0,
    orders: 0,
    conversionRate: 3.4
  };

  // Safe helper to format currency
  const formatINR = (amt: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amt);
  };

  // Mock trend details for visual graphing of SVG chart
  const weeklyTrends = [
    { label: 'Mon', sales: 12, rev: 6000 },
    { label: 'Tue', sales: 19, rev: 9500 },
    { label: 'Wed', sales: displaySummary.orders > 5 ? 26 : 15, rev: 13000 },
    { label: 'Thu', sales: 22, rev: 11000 },
    { label: 'Fri', sales: displaySummary.orders > 10 ? 35 : 24, rev: 17000 },
    { label: 'Sat', sales: 30, rev: 15500 },
    { label: 'Sun', sales: displaySummary.totalSales || 18, rev: displaySummary.revenue || 9000 },
  ];

  const maxRev = Math.max(...weeklyTrends.map(t => t.rev), 20000);

  return (
    <div id="overview-dashboard-view" className="space-y-8 animate-fadeIn">
      
      {/* 1. Metric Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Revenue Card */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 relative overflow-hidden transition-all hover:border-cyan-500/20">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Active Revenue Pool</p>
              <h4 className="text-2xl font-black text-cyan-400 font-mono tracking-tight">{formatINR(displaySummary.revenue)}</h4>
            </div>
            <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-2xs text-emerald-400 font-mono bg-emerald-500/5 px-2 py-1 rounded w-max">
            <TrendingUp className="w-3.5 h-3.5" /> +14.2% from previous cycle
          </div>
        </div>

        {/* Total Sales Card */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 relative overflow-hidden transition-all hover:border-emerald-500/20">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Digital Keys Dispatched</p>
              <h4 className="text-2xl font-black text-emerald-400 font-mono tracking-tight">{displaySummary.totalSales} Units</h4>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-2xs text-slate-400 font-mono">
            Transaction volume matches active stocks
          </div>
        </div>

        {/* Dynamic Catalog count */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 relative overflow-hidden transition-all hover:border-amber-500/20">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Verified Listings</p>
              <h4 className="text-2xl font-black text-amber-500 font-mono tracking-tight">{displaySummary.totalProducts} Games</h4>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-2xs text-slate-400 font-mono flex items-center gap-1">
            <span className="text-amber-500 font-black">{displaySummary.activeProducts}</span> active in marketplace
          </div>
        </div>

        {/* Conversion rate */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 relative overflow-hidden transition-all hover:border-pink-500/20">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Buyer Conversion Rate</p>
              <h4 className="text-2xl font-black text-pink-500 font-mono tracking-tight">{displaySummary.conversionRate}%</h4>
            </div>
            <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 text-2xs text-slate-400 font-mono">
            Direct views convert securely to dispatch
          </div>
        </div>

      </div>

      {/* 2. Custom Analytical Chart - 7 Days Revenue Trend */}
      <div className="bg-[#111113] border border-white/5 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-sm font-black uppercase text-white tracking-wider">Commercial Capital Yield Curve</h3>
            <p className="text-3xs font-mono text-slate-500">Capital intake trends measured across the current 7-day period</p>
          </div>
          <span className="text-3xs bg-cyan-500/10 text-cyan-400 px-2 py-1 rounded font-mono">Real-Time Ledger</span>
        </div>

        <div className="h-64 flex flex-col justify-between">
          {/* Simple custom dynamic SVG line representation */}
          <div className="flex-1 w-full relative">
            <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
              {/* Grid Lines */}
              <line x1="0" y1="20" x2="100%" y2="20" stroke="rgba(255,255,255,0.02)" strokeDasharray="4" />
              <line x1="0" y1="80" x2="100%" y2="80" stroke="rgba(255,255,255,0.02)" strokeDasharray="4" />
              <line x1="0" y1="140" x2="100%" y2="140" stroke="rgba(255,255,255,0.02)" strokeDasharray="4" />
              <line x1="0" y1="200" x2="100%" y2="200" stroke="rgba(255,255,255,0.02)" strokeDasharray="4" />

              {/* Area path */}
              <path
                d={`
                  M 10,240 
                  ${weeklyTrends.map((t, idx) => {
                    const x = (idx / 6) * 100;
                    const y = 240 - ((t.rev / maxRev) * 200);
                    return `L ${x === 0 ? 10 : x} ${y}`;
                  }).join(' ')}
                  L 100,240 Z
                `}
                fill="url(#chart-gradients)"
                opacity="0.15"
              />

              {/* Line path */}
              <path
                d={weeklyTrends.map((t, idx) => {
                  const x = (idx / 6) * 100;
                  const y = 240 - ((t.rev / maxRev) * 200);
                  return `${idx === 0 ? 'M 10' : 'L ' + x} ${y}`;
                }).join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="2.5"
              />

              {/* Data Node Points */}
              {weeklyTrends.map((t, idx) => {
                const x = (idx / 6) * 100;
                const y = 240 - ((t.rev / maxRev) * 200);
                return (
                  <g key={idx} className="group cursor-pointer">
                    <circle
                      cx={x}
                      cy={y}
                      r="4"
                      fill="#0e7490"
                      stroke="#22d3ee"
                      strokeWidth="2"
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r="10"
                      fill="transparent"
                      className="hover:fill-cyan-500/10 transition-colors"
                    />
                  </g>
                );
              })}

              <defs>
                <linearGradient id="chart-gradients" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* SVG X-Axis labels */}
          <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-4 border-t border-white/5">
            {weeklyTrends.map((t, idx) => (
              <span key={idx}>{t.label} (₹{t.rev})</span>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Product Analytics & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Product performance stats table */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <h3 className="text-xs font-black uppercase text-white tracking-widest">Listing Volume Performance</h3>
              <p className="text-3xs font-mono text-slate-500">Sales, views, and wishlist conversions mapped per product</p>
            </div>
            <button 
              onClick={() => onNavigateTab("products")}
              className="text-2xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1 transition-colors"
            >
              Analyze catalog <ArrowRight className="w-3" />
            </button>
          </div>

          {productAnalytics.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500 font-mono">
              No active catalog statistical entries recorded. Listings are pending initial clicks.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 uppercase">
                    <th className="pb-3 font-normal">Sovereign Name</th>
                    <th className="pb-3 text-center font-normal">Views</th>
                    <th className="pb-3 text-center font-normal">Units Handled</th>
                    <th className="pb-3 text-right font-normal">Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {productAnalytics.slice(0, 5).map((p) => (
                    <tr key={p._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 font-medium text-white max-w-[180px] truncate">{p.productName}</td>
                      <td className="py-3 text-center text-slate-400">{p.views}</td>
                      <td className="py-3 text-center text-emerald-400 font-bold">{p.sales}</td>
                      <td className="py-3 text-right text-cyan-400 font-bold">{formatINR(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent dispatch list */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 space-y-4 h-max">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <div>
              <h3 className="text-xs font-black uppercase text-white tracking-widest">Marketplace Dispatches</h3>
              <p className="text-3xs font-mono text-slate-500">Recent customer key orders</p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500 font-mono leading-relaxed">
              No order dispatches have cleared the checkout gateway yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 4).map((o) => (
                <div key={o._id} className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-white/10 transition-colors">
                  <div className="flex justify-between items-start text-3xs font-mono">
                    <span className="text-slate-400 font-bold">{o.orderNumber}</span>
                    <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-black tracking-widest text-[8px]">
                      {o.status || 'Success'}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-slate-400">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <p className="text-[11px] font-bold text-slate-200 truncate">{o.customerName}</p>
                      <p className="text-[9px] text-slate-500 truncate">{o.customerEmail}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-3xs">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(o.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>
                    </div>
                    <span className="text-cyan-400 font-black font-mono">{formatINR(o.vendorTotal)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
