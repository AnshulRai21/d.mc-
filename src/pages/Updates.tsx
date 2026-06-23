import React, { useState } from 'react';
import { Bell, Sparkles, Server, ShoppingBag, ShieldCheck, Gamepad2, Layers, Cpu, ArrowLeft, Heart, MessageSquare } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

interface UpdateItem {
  id: string;
  type: 'release' | 'website' | 'system';
  version: string;
  date: string;
  title: string;
  description: string;
  badge: string;
  badgeColor: string;
  image?: string;
  actionLabel?: string;
  actionPath?: string;
  details?: string[];
}

export default function Updates() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'all' | 'release' | 'website' | 'system'>('all');
  
  const updatesList: UpdateItem[] = [
    {
      id: 'update-1',
      type: 'website',
      version: 'v1.4.2',
      date: 'JUNE 12, 2026',
      title: 'Global Delivery Addresses & Compliance Checkout',
      badge: 'WEBSITE UPDATE',
      badgeColor: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
      description: 'We have deployed the fully-compliant dynamic address ledger system which auto-saves your delivery coordinates directly into your profile databases. The checkout page now computes 18% standard GST and loyalty coins deductions with full double-signed checkout security.',
      actionLabel: 'Configure Address',
      actionPath: '/addresses',
      details: [
        'Secure dynamic form interface with land-mark verification and mobile check validation.',
        'Immediate local and cloud persistence.',
        'Automatic routing address update displayed directly inside the top navigation bar.'
      ]
    },
    {
      id: 'update-2',
      type: 'release',
      version: 'v1.4.0',
      date: 'JUNE 10, 2026',
      title: 'Elden Ring: Shadow of the Erdtree Stock Restored',
      badge: 'NEW RELEASE',
      badgeColor: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
      image: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&w=1200&q=80',
      description: 'The highly demanded DLC Expansion keys are back in standard catalog vault reserves. Grab your PC STEAM and Xbox digital credentials immediately. Includes free 150 Loyalty Coins on immediate cart settlement.',
      actionLabel: 'Purchase Key',
      actionPath: '/store',
      details: [
        'Instant digital game key email delivery or direct order library reveal.',
        'Region locked standard security matching Indian Subcontinent servers.',
        '100% genuine keys procured directly from authorized global publisher channels.'
      ]
    },
    {
      id: 'update-3',
      type: 'website',
      version: 'v1.3.8',
      date: 'JUNE 08, 2026',
      title: 'Loyalty Reward Coins & Redesigned Vest Wallet Ledger',
      badge: 'WEBSITE UPDATE',
      badgeColor: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
      description: 'You can now earn secure digital coins with every transaction settlement and redeem them as hard balance during active checkout steps! Real-time synchronization has been introduced for user reward points status metrics.',
      actionLabel: 'Review Benefits',
      actionPath: '/profile',
      details: [
        'Deduct up to 10% of subtotal instantly (1 Elite Coin = ₹1 cash discount).',
        'Load and top up your secure platform Vest Wallet from your profile controls.',
        'Guaranteed zero payment-server failures when settling using internal wallet credits.'
      ]
    },
    {
      id: 'update-4',
      type: 'system',
      version: 'v1.3.0',
      date: 'MAY 28, 2026',
      title: 'AI Companion & Real-time Support Terminal Online',
      badge: 'SYSTEM REWRITE',
      badgeColor: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
      description: 'Our custom-tuned Gemini cognitive portal is officially online to assist with product inquiries, delivery diagnostics, catalog searching, and digital code queries immediately.',
      actionLabel: 'Launch Chat Portal',
      actionPath: '/',
      details: [
        'Persistent sliding sidebar messenger interface available on every viewport page.',
        'Direct context-aware integration of standard store inventories and pricing guidelines.',
        'Advanced natural dialogue processing for dynamic product suggestions.'
      ]
    },
    {
      id: 'update-5',
      type: 'release',
      version: 'v1.2.5',
      date: 'MAY 15, 2026',
      title: 'Marvel\'s Spider-Man 2 PS5 Key Stock Restock',
      badge: 'NEW RELEASE',
      badgeColor: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
      image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80',
      description: 'Take swing onto PlayStation 5 next-generation virtual environments with brand-new digital license tokens. Available in dynamic Deluxe and Standard Editions with secure activation keys.',
      actionLabel: 'Store Search',
      actionPath: '/store',
      details: [
        'Guaranteed pre-order bonus DLC packs unlocked.',
        'Seamless integration with your official Indian PSN account profiles.'
      ]
    }
  ];

  const filteredUpdates = updatesList.filter(item => {
    if (activeTab === 'all') return true;
    return item.type === activeTab;
  });

  return (
    <div className="flex-1 bg-[#0a0a0b] text-white min-h-screen p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Breadcrumb Back Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-amber-500 uppercase tracking-widest transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
          </button>
          
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500 uppercase font-black">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            Live Deployment: Active
          </div>
        </div>

        {/* Title and Intro */}
        <div className="space-y-4 border-b border-white/5 pb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Bell className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tight">System & Release Updates</h1>
              <p className="text-xs text-slate-450 font-mono mt-1">Platform development roadmaps, game drops, and vault logs.</p>
            </div>
          </div>
        </div>

        {/* Filters/Tabs Selector */}
        <div className="flex flex-wrap gap-2.5 border-b border-white/5 pb-6">
          {[
            { id: 'all', label: 'All Log Details', icon: Layers },
            { id: 'release', label: 'New Releases', icon: Gamepad2 },
            { id: 'website', label: 'Website & Features', icon: Sparkles },
            { id: 'system', label: 'System & Security', icon: Server }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/10' 
                    : 'bg-[#111113] border-white/5 text-slate-400 hover:text-white hover:border-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Updates list */}
        <div className="space-y-12 relative before:absolute before:top-4 before:bottom-4 before:left-6 before:w-[1px] before:bg-white/5">
          {filteredUpdates.length === 0 ? (
            <div className="text-center py-16 bg-[#111113] border border-white/5 rounded-2xl">
              <p className="text-sm text-slate-500 font-mono">No update matches found in your selected category filter.</p>
            </div>
          ) : (
            filteredUpdates.map((item) => (
              <div key={item.id} className="relative pl-14 group">
                
                {/* Custom timeline bullet node */}
                <div className="absolute left-[18px] top-1.5 -translate-x-1/2 w-8 h-8 rounded-full bg-[#111113] border border-white/10 group-hover:border-amber-500/50 flex items-center justify-center transition-all z-10 shadow-lg select-none">
                  {item.type === 'release' && <Gamepad2 className="w-3.5 h-3.5 text-rose-450" />}
                  {item.type === 'website' && <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
                  {item.type === 'system' && <Server className="w-3.5 h-3.5 text-indigo-400" />}
                </div>

                {/* Main Card body */}
                <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 md:p-8 space-y-5 hover:border-white/10 shadow-xl transition-all relative overflow-hidden">
                  
                  {/* Backdrop glowing background mesh */}
                  <div className="absolute -right-24 -top-24 w-48 h-48 bg-amber-500/5 blur-3xl rounded-full pointer-events-none" />

                  {/* Top line detail info */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                      <span className={`text-[10px] font-black uppercase px-2.5 py-1 border rounded-md tracking-wider font-mono ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {item.version}
                      </span>
                    </div>

                    <span className="font-mono text-[11px] text-slate-400 font-bold bg-white/5 px-2.5 py-1 rounded">
                      {item.date}
                    </span>
                  </div>

                  {/* Header Title */}
                  <div className="space-y-2">
                    <h2 className="text-lg md:text-xl font-black uppercase text-slate-100 group-hover:text-amber-500 transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed font-normal">
                      {item.description}
                    </p>
                  </div>

                  {/* Optional Update Banner image */}
                  {item.image && (
                    <div className="h-44 w-full rounded-xl overflow-hidden border border-white/5 relative group-hover:border-white/10 transition-all">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-60" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    </div>
                  )}

                  {/* Specific bullets specifications breakdown */}
                  {item.details && (
                    <ul className="space-y-2 text-xs text-slate-450 border-t border-white/5 pt-4">
                      {item.details.map((detail, index) => (
                        <li key={index} className="flex items-start gap-2.5">
                          <span className="text-amber-500 font-bold font-mono mt-0.5">•</span>
                          <span className="text-slate-400 leading-relaxed font-semibold">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Footer dynamic navigation redirect element */}
                  {item.actionLabel && item.actionPath && (
                    <div className="flex justify-start border-t border-white/5 pt-4.5">
                      <button
                        onClick={() => navigate(item.actionPath!)}
                        className="bg-white/5 hover:bg-amber-500 text-slate-350 hover:text-black border border-white/10 hover:border-transparent px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all inline-flex items-center gap-1.5 cursor-pointer scale-100 hover:scale-101"
                      >
                        {item.actionLabel}
                      </button>
                    </div>
                  )}

                </div>
              </div>
            ))
          )}
        </div>

        {/* Loyalty reassurance footer */}
        <div className="p-8 bg-gradient-to-r from-amber-500/10 to-[#111113] border border-amber-500/15 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl">
          <div className="space-y-1.5">
            <h4 className="text-sm font-black uppercase text-amber-500 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-500" /> Platform Engineering Guarantee
            </h4>
            <p className="text-xs text-slate-400 max-w-lg leading-relaxed">
              Log notifications are pushed server-side matching global time zones. Feel free to contact our live support companion for customized delivery adjustments or to request specific title restocks.
            </p>
          </div>
          <button 
            onClick={() => navigate('/store')} 
            className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all font-sans whitespace-nowrap cursor-pointer shadow-lg shadow-amber-500/20"
          >
            Explore Catalog Drops
          </button>
        </div>

      </div>
    </div>
  );
}
