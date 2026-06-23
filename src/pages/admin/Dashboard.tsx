import React, { useState, useEffect } from 'react';
import { 
  Shield, Check, X, Building, User, Users, Store as StoreIcon, 
  BarChart3, CreditCard, Activity, HeadphonesIcon, Gift, Calendar, 
  Phone, Mail, FileText, Landmark, Info, Search, Eye
} from 'lucide-react';
import { useAuth } from '../../components/auth/AuthContext';

interface VendorApp {
  _id: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  alternateMobileNumber?: string;
  dateOfBirth?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  storeName: string;
  storeDescription: string;
  businessType: string;
  yearsOfExperience?: number;
  websiteUrl?: string;
  portfolioUrl?: string;
  storeLogo?: string;
  storeBanner?: string;
  storeCategory: string;
  expectedMonthlySales?: string;
  governmentIdType: string;
  governmentIdNumber: string;
  governmentIdImage?: string;
  taxId?: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  upiId?: string;
  applicationStatus: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

interface Analytics {
  totalUsers: number;
  totalVendors: number;
  pendingVendors: number;
  totalOrders: number;
  totalRevenue: number;
  activeProducts: number;
  supportTickets: number;
  activeSubscriptions: number;
}

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [applications, setApplications] = useState<VendorApp[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  // Filter/tab state
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

  // Detail Modal State
  const [selectedApp, setSelectedApp] = useState<VendorApp | null>(null);

  // Remarks Action State
  const [actionApp, setActionApp] = useState<{ app: VendorApp; action: 'approve' | 'reject' } | null>(null);
  const [remarks, setRemarks] = useState('');
  const [submittingAction, setSubmittingAction] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (token) fetchData();
  }, [token]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appRes, analyticsRes] = await Promise.all([
         fetch('/api/admin/vendor-applications', { headers: { Authorization: `Bearer ${token}` } }),
         fetch('/api/admin/analytics', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      const appData = await appRes.json();
      const analyticsData = await analyticsRes.json();

      if (appData.success) {
        setApplications(appData.applications || []);
      }
      if (analyticsData.success) {
        setAnalytics(analyticsData.analytics);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionApp) return;

    try {
      setSubmittingAction(true);
      const appEndpoint = `/api/admin/vendor-applications/${actionApp.app._id}/${actionApp.action}`;
      const res = await fetch(appEndpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ remarks })
      });
      const data = await res.json();
      if (data.success) {
        setActionApp(null);
        setRemarks('');
        setSelectedApp(null); // Close detail drawer if open
        setToast({ message: data.message || 'Vendor Application updated successfully.', type: 'success' });
        setTimeout(() => setToast(null), 4000);
        fetchData(); // reload
      } else {
        setToast({ message: data.message || 'Action execution failed.', type: 'error' });
        setTimeout(() => setToast(null), 4000);
      }
    } catch (err) {
      console.error(err);
      setToast({ message: 'Network failure connecting to administration endpoint.', type: 'error' });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setSubmittingAction(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0a0a0b] text-white">
        <p className="text-rose-400 font-mono text-sm uppercase tracking-widest font-bold">Access Denied: Administration Clearance Required</p>
      </div>
    );
  }

  // Filter applications list
  const filteredApps = applications.filter(app => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Pending') return app.applicationStatus === 'Pending' || app.applicationStatus === 'Under Review';
    if (statusFilter === 'Approved') return app.applicationStatus === 'Approved';
    if (statusFilter === 'Rejected') return app.applicationStatus === 'Rejected';
    return true;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10 relative">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tight flex items-center gap-3">
               <Shield className="w-8 h-8 text-indigo-500 animate-pulse" /> Admin Command Platform
            </h2>
            <p className="text-sm font-mono text-slate-500">System surveillance, ledger controls, and corporate onboarding.</p>
          </div>
          <button 
            onClick={fetchData} 
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-3xs font-black uppercase tracking-widest transition-colors shadow-lg shadow-indigo-500/20"
          >
            Re-sync Ledger Systems
          </button>
        </div>

        {loading ? (
          <div className="p-10 bg-[#111113] border border-white/5 rounded-2xl flex items-center justify-center font-mono text-xs text-slate-400 gap-2">
             <Activity className="w-4 h-4 text-indigo-400 animate-spin" /> Synchronizing master systems...
          </div>
        ) : (
          <>
            {/* Analytics Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#111113] border border-white/5 p-4 rounded-xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400"><Users className="w-5 h-5"/></div>
                <div>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Total Accounts</p>
                   <p className="text-2xl font-black">{analytics?.totalUsers || 0}</p>
                </div>
              </div>
              <div className="bg-[#111113] border border-white/5 p-4 rounded-xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400"><StoreIcon className="w-5 h-5"/></div>
                <div>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Brands</p>
                   <p className="text-2xl font-black">{analytics?.totalVendors || 0}</p>
                </div>
              </div>
              <div className="bg-[#111113] border border-white/5 p-4 rounded-xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400"><CreditCard className="w-5 h-5"/></div>
                <div>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Gross Revenue</p>
                   <p className="text-2xl font-black font-mono">₹{analytics?.totalRevenue || 0}</p>
                </div>
              </div>
              <div className="bg-[#111113] border border-white/5 p-4 rounded-xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400"><BarChart3 className="w-5 h-5"/></div>
                <div>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Ledger Entries</p>
                   <p className="text-2xl font-black">{analytics?.totalOrders || 0}</p>
                </div>
              </div>
            </div>

            {/* Vendor Applications Queue */}
            <div className="space-y-4">
               <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/5 pb-2">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vendor Onboarding Registry ({filteredApps.length})</h3>
                  
                  {/* Status selection filters */}
                  <div className="flex bg-black/60 border border-white/5 p-1 rounded-xl text-3xs font-black uppercase tracking-widest">
                     {(['All', 'Pending', 'Approved', 'Rejected'] as const).map(tabKey => (
                       <button 
                         key={tabKey}
                         onClick={() => setStatusFilter(tabKey)}
                         className={`px-4 py-2 rounded-lg transition-colors ${statusFilter === tabKey ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                       >
                         {tabKey}
                       </button>
                     ))}
                  </div>
               </div>

               {filteredApps.length === 0 ? (
                 <p className="text-xs font-mono text-slate-500 bg-[#111113] border border-white/5 p-6 rounded-xl text-center">No Applications match selected filter.</p>
               ) : (
                 <div className="bg-[#111113] border border-white/5 rounded-2xl overflow-hidden">
                   <div className="overflow-x-auto">
                     <table className="w-full text-left border-collapse">
                       <thead>
                         <tr className="border-b border-white/5 bg-black/35 font-mono">
                           <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Store / Applicant Name</th>
                           <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email ID</th>
                           <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Phone</th>
                           <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Filing Date</th>
                           <th className="p-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
                           <th className="p-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-white/5">
                          {filteredApps.map(app => (
                            <tr key={app._id} className="hover:bg-white/5 transition-colors group">
                              <td className="p-4">
                                <p className="text-sm font-bold text-white transition-colors group-hover:text-indigo-400">{app.storeName}</p>
                                <p className="text-[10px] text-slate-500 font-mono transition-colors">By: {app.fullName}</p>
                              </td>
                              <td className="p-3">
                                <span className="text-xs font-mono text-slate-400">{app.email}</span>
                              </td>
                              <td className="p-3">
                                <span className="text-xs font-mono text-slate-400">{app.mobileNumber}</span>
                              </td>
                              <td className="p-3">
                                <span className="text-xs font-mono text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</span>
                              </td>
                              <td className="p-3">
                                {app.applicationStatus === 'Draft' && <span className="bg-slate-500/10 text-slate-400 border border-slate-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest">Draft</span>}
                                {(app.applicationStatus === 'Pending' || app.applicationStatus === 'Under Review') && <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest animate-pulse">Pending Review</span>}
                                {app.applicationStatus === 'Approved' && <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest">Approved</span>}
                                {app.applicationStatus === 'Rejected' && <span className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest">Rejected</span>}
                                {app.applicationStatus === 'Suspended' && <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest">Suspended</span>}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {(app.applicationStatus === 'Pending' || app.applicationStatus === 'Under Review') && (
                                    <>
                                      <button 
                                        onClick={() => setActionApp({ app, action: 'approve' })}
                                        className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-3xs font-black uppercase tracking-widest transition-colors"
                                      >
                                        Approve
                                      </button>
                                      <button 
                                        onClick={() => setActionApp({ app, action: 'reject' })}
                                        className="px-2.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-3xs font-black uppercase tracking-widest transition-colors"
                                      >
                                        Reject
                                      </button>
                                    </>
                                  )}
                                  <button 
                                    onClick={() => setSelectedApp(app)}
                                    className="px-2.5 py-1.5 bg-white/5 hover:bg-indigo-500/20 hover:text-indigo-400 text-slate-400 border border-white/15 rounded-lg text-3xs font-black uppercase tracking-widest transition-colors flex items-center gap-1"
                                  >
                                    <Eye className="w-3.5 h-3.5" /> View Details
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                       </tbody>
                     </table>
                   </div>
                 </div>
               )}
            </div>
          </>
        )}

      </div>

      {/* DETAIL MODAL DRAWER */}
      {selectedApp && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-end">
           <div className="w-full max-w-2xl bg-[#0e0e11] border-l border-white/10 h-full p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
              
              {/* Top Row details */}
              <div className="space-y-6">
                 <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                       <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Merchant Profile Assessment</span>
                       <h3 className="text-xl font-bold text-white uppercase">{selectedApp.storeName}</h3>
                    </div>
                    <button onClick={() => setSelectedApp(null)} className="text-slate-400 hover:text-white bg-white/5 p-2 rounded-xl border border-white/5"><X className="w-5 h-5"/></button>
                 </div>

                 <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                    <div className="bg-black/55 p-3 rounded-lg border border-white/5">
                       <span className="text-slate-500 block text-[10px]">Legal Representative</span>
                       <span className="font-bold text-slate-300">{selectedApp.fullName}</span>
                    </div>
                    <div className="bg-black/55 p-3 rounded-lg border border-white/5">
                       <span className="text-slate-500 block text-[10px]">Classification Structure</span>
                       <span className="font-bold text-slate-300">{selectedApp.businessType}</span>
                    </div>
                    <div className="bg-black/55 p-3 rounded-lg border border-white/5">
                       <span className="text-slate-500 block text-[10px]">Turnover Forecast bracket</span>
                       <span className="font-bold text-slate-300">{selectedApp.expectedMonthlySales || 'Micro turnover'}</span>
                    </div>
                    <div className="bg-black/55 p-3 rounded-lg border border-white/5">
                       <span className="text-slate-500 block text-[10px]">Main Catalog Target</span>
                       <span className="font-bold text-slate-300">{selectedApp.storeCategory}</span>
                    </div>
                 </div>

                 {/* Personal and physical domicile */}
                 <div className="bg-black/35 p-4 rounded-xl border border-white/5 space-y-3">
                    <h4 className="text-2xs font-mono text-indigo-400 uppercase tracking-widest">Representative Personal and Contact Coordinates</h4>
                    <div className="grid grid-cols-2 gap-2 text-2xs font-mono text-slate-300">
                       <div><span className="text-slate-500">Representative Email:</span> {selectedApp.email}</div>
                       <div><span className="text-slate-500">Representative Phone:</span> {selectedApp.mobileNumber}</div>
                       <div><span className="text-slate-500">Alternate Contact:</span> {selectedApp.alternateMobileNumber || 'None'}</div>
                       <div><span className="text-slate-500">Date of Birth:</span> {selectedApp.dateOfBirth ? selectedApp.dateOfBirth.substring(0, 10) : 'None'}</div>
                       <div><span className="text-slate-500">Filing Origin:</span> {selectedApp.city}, {selectedApp.state}, {selectedApp.country}</div>
                    </div>
                    <p className="text-2xs font-mono text-slate-400 leading-relaxed pt-2 border-t border-white/5">
                       <span className="text-slate-500">Physical Legal Address:</span> {selectedApp.address}
                    </p>
                 </div>

                 {/* Identity scan section */}
                 <div className="space-y-2">
                    <h4 className="text-2xs font-mono text-indigo-400 uppercase tracking-widest">Government Compliance verification Scanning Scan</h4>
                    <div className="bg-black/35 p-3 rounded-xl border border-white/5 flex gap-4 font-mono text-2xs text-slate-300">
                       <div className="flex-1 space-y-1">
                          <div><span className="text-slate-500">Identification Class card:</span> <span className="font-bold">{selectedApp.governmentIdType}</span></div>
                          <div><span className="text-slate-500">Identification credential No:</span> <span className="font-bold text-indigo-400">{selectedApp.governmentIdNumber}</span></div>
                          {selectedApp.taxId && <div><span className="text-slate-500">Federal Tax GSTIN:</span> {selectedApp.taxId}</div>}
                       </div>
                       
                       <div className="w-32 h-20 rounded border border-white/10 overflow-hidden shrink-0 bg-slate-900 group cursor-pointer relative">
                          {selectedApp.governmentIdImage ? (
                             <a href={selectedApp.governmentIdImage} target="_blank" rel="noreferrer">
                                <img src={selectedApp.governmentIdImage} alt="ID Document Scan" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                             </a>
                          ) : (
                             <span className="w-full h-full flex items-center justify-center text-rose-500">Missing scan</span>
                          )}
                       </div>
                    </div>
                 </div>

                 {/* Settlement Payout Node Details */}
                 <div className="bg-black/35 p-4 rounded-xl border border-white/5 space-y-3">
                    <h4 className="text-2xs font-mono text-indigo-400 uppercase tracking-widest">Receiving Settlement bank Node accounts Details</h4>
                    <div className="grid grid-cols-2 gap-2 text-2xs font-mono text-slate-300">
                       <div><span className="text-slate-500">Institutional Bank Target:</span> <span className="font-bold block text-xs">{selectedApp.bankName}</span></div>
                       <div><span className="text-slate-500">Official Holder:</span> <span className="font-bold block text-xs truncate">{selectedApp.accountHolderName}</span></div>
                       <div><span className="text-slate-500">Financial Ledger Number:</span> <span className="font-bold block text-xs text-amber-500 font-mono">{selectedApp.accountNumber}</span></div>
                       <div><span className="text-slate-500">IFSC Routing Index:</span> <span className="font-bold block text-xs font-mono">{selectedApp.ifscCode}</span></div>
                    </div>
                    {selectedApp.upiId && (
                       <p className="text-2xs font-mono text-slate-400 border-t border-white/5 pt-2">
                          <span className="text-slate-500">Sovereign UPI node:</span> {selectedApp.upiId}
                       </p>
                    )}
                 </div>
              </div>

              {/* Drawer bottoms action row */}
              <div className="pt-6 border-t border-white/5 flex gap-3">
                 {selectedApp.applicationStatus === 'Pending' || selectedApp.applicationStatus === 'Under Review' ? (
                   <>
                      <button 
                        onClick={() => setActionApp({ app: selectedApp, action: 'approve' })}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                      >
                         <Check className="w-4 h-4"/> Approve Application Node
                      </button>
                      <button 
                        onClick={() => setActionApp({ app: selectedApp, action: 'reject' })}
                        className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-bold py-3 rounded-lg text-xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
                      >
                         <X className="w-4 h-4"/> Reject & Request corrections
                      </button>
                   </>
                 ) : (
                    <div className="text-xs text-slate-500 font-mono">
                       Action operations disabled. Current filing application has completed review with status: <span className="text-white font-bold">{selectedApp.applicationStatus}</span>.
                    </div>
                 )}
              </div>

           </div>
        </div>
      )}

      {/* REMARKS INPUT & CONFIRMATION MODAL */}
      {actionApp && (
         <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
            <form onSubmit={handleReviewSubmit} className="w-full max-w-md bg-[#0f0f12] border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl">
               <div>
                  <h4 className={`text-sm font-black uppercase tracking-wider ${actionApp.action === 'approve' ? 'text-emerald-400' : 'text-rose-400'}`}>
                     {actionApp.action === 'approve' ? 'Confirm Vendor Application Approval' : 'Reject Vendor Application'}
                  </h4>
                  <p className="text-[10px] font-mono text-slate-400 mt-1 leading-relaxed">
                     {actionApp.action === 'approve' 
                       ? `Are you sure you want to approve "${actionApp.app.storeName}" as an official verified vendor? This will elevate their role and provision their digital storefront on our marketplace.` 
                       : `Are you sure you want to reject the application for "${actionApp.app.storeName}"? Rejection criteria notes will be sent back directly to the merchant.`
                     }
                  </p>
               </div>

               <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase">Audit Remarks / Reason *</label>
                  <textarea 
                     required={actionApp.action === 'reject'} 
                     rows={3} 
                     value={remarks}
                     onChange={e => setRemarks(e.target.value)}
                     className="w-full bg-black/50 border border-white/10 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-indigo-500/50 resize-none font-mono" 
                     placeholder={actionApp.action === 'approve' ? "Optional welcome comments..." : "Reason for rejection (e.g. Government ID scan is blurry)"}
                  />
               </div>

               <div className="flex gap-2 justify-end pt-2">
                  <button 
                     type="button" 
                     onClick={() => { setActionApp(null); setRemarks(''); }} 
                     className="bg-white/5 hover:bg-white/10 border border-white/5 py-2 px-4 rounded-lg text-3xs font-black uppercase tracking-widest text-slate-400"
                  >
                     Cancel
                  </button>
                  <button 
                     type="submit" 
                     onClick={handleActionSubmit}
                     disabled={submittingAction}
                     className={`py-2 px-6 rounded-lg text-3xs font-black uppercase tracking-widest text-black font-bold flex items-center gap-1.5 ${actionApp.action === 'approve' ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-rose-500 hover:bg-rose-400'}`}
                  >
                     {submittingAction ? 'Processing...' : actionApp.action === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
                  </button>
               </div>
            </form>
         </div>
      )}

      {/* MASTER SYSTEM TOASTS OVERLAY */}
      {toast && (
        <div className={`fixed bottom-5 right-5 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 z-[70] border animate-bounce ${
          toast.type === 'success' 
            ? 'bg-[#111113] border-emerald-500/30 text-emerald-400' 
            : 'bg-[#111113] border-rose-500/30 text-rose-400'
        }`}>
           <span className="w-2 h-2 rounded-full animate-ping bg-emerald-400" />
           <span className="font-mono text-xs font-bold">{toast.message}</span>
        </div>
      )}

    </div>
  );
}

// Dummy handler to ensure react form event doesn't trigger page load
const handleReviewSubmit = (e: React.FormEvent) => {
  e.preventDefault();
};
