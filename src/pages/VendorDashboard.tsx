import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Boxes, 
  Layers, 
  Key, 
  Percent, 
  Ticket, 
  Settings,
  Shield,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowRight,
  LogOut,
  Upload,
  Landmark,
  Building,
  User,
  Info
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../components/auth/AuthContext';

// Import modular panels
import OverviewTab from '../components/seller-center/OverviewTab';
import ProductsTab from '../components/seller-center/ProductsTab';
import ProductFormTab from '../components/seller-center/ProductFormTab';
import InventoryTab from '../components/seller-center/InventoryTab';
import KeyVaultTab from '../components/seller-center/KeyVaultTab';
import OffersTab from '../components/seller-center/OffersTab';
import CouponsTab from '../components/seller-center/CouponsTab';
import StoreSettingsTab from '../components/seller-center/StoreSettingsTab';

import { 
  SellerProduct, 
  MetricSummary, 
  ProductAnalytics, 
  SellerOrder 
} from '../components/seller-center/types';

interface ApplicationForm {
  fullName: string;
  email: string;
  mobileNumber: string;
  alternateMobileNumber: string;
  dateOfBirth: string;
  country: string;
  state: string;
  city: string;
  address: string;
  storeName: string;
  storeDescription: string;
  businessType: 'Individual' | 'Freelancer' | 'Startup' | 'Registered Business' | 'Company' | '';
  yearsOfExperience: number;
  websiteUrl: string;
  portfolioUrl: string;
  storeLogo: string;
  storeBanner: string;
  storeCategory: 'Gaming' | 'Software' | 'Gift Cards' | 'Subscriptions' | 'Digital Services' | '';
  expectedMonthlySales: string;
  governmentIdType: 'Aadhar' | 'PAN' | 'Passport' | 'Driving License' | '';
  governmentIdNumber: string;
  governmentIdImage: string;
  taxId: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  linkedin: string;
  instagram: string;
  twitter: string;
  youtube: string;
  discord: string;
}

const emptyForm: ApplicationForm = {
  fullName: '',
  email: '',
  mobileNumber: '',
  alternateMobileNumber: '',
  dateOfBirth: '',
  country: '',
  state: '',
  city: '',
  address: '',
  storeName: '',
  storeDescription: '',
  businessType: '',
  yearsOfExperience: 0,
  websiteUrl: '',
  portfolioUrl: '',
  storeLogo: '',
  storeBanner: '',
  storeCategory: '',
  expectedMonthlySales: '',
  governmentIdType: '',
  governmentIdNumber: '',
  governmentIdImage: '',
  taxId: '',
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
  linkedin: '',
  instagram: '',
  twitter: '',
  youtube: '',
  discord: ''
};

export default function VendorDashboard() {
  const { user, token } = useAuth();

  // Root state
  const [loading, setLoading] = useState(true);
  const [application, setApplication] = useState<any>(null);
  
  // Dynamic metrics & statistics
  const [sellerSummary, setSellerSummary] = useState<MetricSummary | null>(null);
  const [productAnalytics, setProductAnalytics] = useState<ProductAnalytics[]>([]);
  const [ordersList, setOrdersList] = useState<SellerOrder[]>([]);
  const [products, setProducts] = useState<SellerProduct[]>([]);

  // Selected sub tab
  const [sellerViewTab, setSellerViewTab] = useState<string>('dashboard');
  const [preSelectedProduct, setPreSelectedProduct] = useState<SellerProduct | null>(null);
  const [editProduct, setEditProduct] = useState<SellerProduct | null>(null);

  // Application onboarding variables
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [form, setForm] = useState<ApplicationForm>(emptyForm);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string>('');
  const [actionError, setActionError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (token) {
      fetchApplicationAndStore();
    }
  }, [token]);

  const fetchApplicationAndStore = async () => {
    try {
      setLoading(true);
      // Fetch application status
      const appRes = await axios.get('/api/vendors/application', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (appRes.data?.success && appRes.data.application) {
        const app = appRes.data.application;
        setApplication(app);
        
        // Supply default values
        setForm({
          fullName: app.fullName || '',
          email: app.email || '',
          mobileNumber: app.mobileNumber || '',
          alternateMobileNumber: app.alternateMobileNumber || '',
          dateOfBirth: app.dateOfBirth ? app.dateOfBirth.substring(0, 10) : '',
          country: app.country || '',
          state: app.state || '',
          city: app.city || '',
          address: app.address || '',
          storeName: app.storeName || '',
          storeDescription: app.storeDescription || '',
          businessType: app.businessType || '',
          yearsOfExperience: app.yearsOfExperience || 0,
          websiteUrl: app.websiteUrl || '',
          portfolioUrl: app.portfolioUrl || '',
          storeLogo: app.storeLogo || '',
          storeBanner: app.storeBanner || '',
          storeCategory: app.storeCategory || '',
          expectedMonthlySales: app.expectedMonthlySales || '',
          governmentIdType: app.governmentIdType || '',
          governmentIdNumber: app.governmentIdNumber || '',
          governmentIdImage: app.governmentIdImage || '',
          taxId: app.taxId || '',
          bankName: app.bankName || '',
          accountHolderName: app.accountHolderName || '',
          accountNumber: app.accountNumber || '',
          ifscCode: app.ifscCode || '',
          upiId: app.upiId || '',
          linkedin: app.socialLinks?.linkedin || '',
          instagram: app.socialLinks?.instagram || '',
          twitter: app.socialLinks?.twitter || '',
          youtube: app.socialLinks?.youtube || '',
          discord: app.socialLinks?.discord || ''
        });

        // If approved, gather full server metrics
        if (app.applicationStatus === 'Approved') {
          await refreshSellerLedgerData();
        }
      } else {
        // Pre-fill user basic credentials
        if (user) {
          setForm(prev => ({
            ...prev,
            fullName: `${user.firstName} ${user.lastName}`.trim(),
            email: user.email,
            mobileNumber: (user as any).phone === '0000000000' ? '' : (user as any).phone || '',
            country: (user as any).country || '',
            state: (user as any).state || '',
            city: (user as any).city || ''
          }));
        }
      }
    } catch (err) {
      console.error('Error fetching application:', err);
    } finally {
      setLoading(false);
    }
  };

  const refreshSellerLedgerData = async () => {
    try {
      // 1. Fetch products
      const prRes = await axios.get('/api/products?isVendorView=true', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (prRes.data?.success) {
        setProducts(prRes.data.products);
      }

      // 2. Fetch full dashboard summaries
      const ansRes = await axios.get('/api/vendors/analytics', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (ansRes.data?.success) {
        setSellerSummary(ansRes.data.summary);
        setProductAnalytics(ansRes.data.productAnalytics || []);
        setOrdersList(ansRes.data.orders || []);
      }
    } catch (err) {
      console.error('LEDGER OVERVIEW FETCH ERROR:', err);
    }
  };

  // Onboarding File Uploading Support
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    setActionError('');
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingField(fieldName);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', fieldName);

    try {
      const res = await axios.post('/api/vendors/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}` 
        }
      });
      if (res.data?.success && res.data.url) {
        setForm(prev => ({ ...prev, [fieldName]: res.data.url }));
        setActionMessage(`Asset ${fieldName} uploaded successfully!`);
      }
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to upload document file.');
    } finally {
      setUploadingField(null);
    }
  };

  // Submit/Save application draft
  const handleOnboardingSubmit = async (isDraft: boolean) => {
    setActionError('');
    setActionMessage('');
    setSubmitting(true);

    const payload = {
      ...form,
      socialLinks: {
        linkedin: form.linkedin,
        instagram: form.instagram,
        twitter: form.twitter,
        youtube: form.youtube,
        discord: form.discord
      },
      applicationStatus: isDraft ? 'Draft' : 'Pending'
    };

    try {
      let res;
      if (application) {
        res = await axios.put('/api/vendors/application/update', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        const path = isDraft ? '/api/vendors/draft' : '/api/vendors/apply';
        res = await axios.post(path, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      if (res.data?.success) {
        setActionMessage(isDraft ? 'Draft saved successfully.' : 'Onboarding application uploaded safely!');
        setApplication(res.data.application);
      }
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Error processing request.');
    } finally {
      setSubmitting(false);
    }
  };

  // Catalog forms handlers
  const handleSaveProduct = async (payloadData: any) => {
    const isEdit = !!editProduct;
    try {
      let res;
      if (isEdit) {
        res = await axios.put(`/api/products/${editProduct?._id}`, payloadData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        res = await axios.post('/api/products', payloadData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      if (res.data?.success) {
        setActionMessage(isEdit ? 'Product listing parameters committed.' : 'New product listed safely!');
        setEditProduct(null);
        setSellerViewTab('products');
        await refreshSellerLedgerData();
      }
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Error publishing catalog ledger.');
    }
  };

  const handleDuplicateProduct = async (id: string) => {
    try {
      const res = await axios.post(`/api/products/${id}/duplicate`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setActionMessage('Catalog duplicated as draft successfully.');
        await refreshSellerLedgerData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Duplication of product failed.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      const res = await axios.delete(`/api/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setActionMessage('Listing flagged soft-deleted.');
        await refreshSellerLedgerData();
      }
    } catch (err: any) {
      alert('Delete operational failure.');
    }
  };

  // Nav rails links
  const sidebarLinks = [
    { id: 'dashboard', label: 'Surveillance Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products Directory', icon: Boxes },
    { id: 'inventory', label: 'Inventory Monitor', icon: Layers },
    { id: 'keyvault', label: 'Cryptographic KeyVault', icon: Key },
    { id: 'offers', label: 'Direct Offers', icon: Percent },
    { id: 'coupons', label: 'Voucher Coupons', icon: Ticket },
    { id: 'store-settings', label: 'Brand Settings', icon: Settings },
  ];

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <Clock className="w-8 h-8 animate-spin mx-auto text-cyan-400" />
          <p className="text-xs font-mono text-slate-500">Retrieving security clearances and loading DB structures...</p>
        </div>
      </div>
    );
  }

  // --- RENDERING ROUTE: APPROVED VENDOR SELLER HUB ---
  if (application && application.applicationStatus === 'Approved') {
    return (
      <div className="flex-1 min-h-screen bg-[#0a0a0b] text-white flex flex-col md:flex-row">
        
        {/* Left Interactive Side Rail Navigation */}
        <aside className="w-full md:w-64 bg-[#0d0d0f] border-r border-white/5 flex flex-col shrink-0">
          
          {/* Header */}
          <div className="p-6 border-b border-white/5 space-y-1">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#22d3ee] flex items-center gap-1.5 font-sans">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>Seller Hub</span>
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">Operations Ledger terminal</p>
          </div>

          {/* Navigation link elements */}
          <nav className="flex-1 p-4 space-y-1">
            {sidebarLinks.map(link => {
              const Icon = link.icon;
              const isActive = sellerViewTab === link.id || 
                               (link.id === 'products' && sellerViewTab === 'add-product') ||
                               (link.id === 'keyvault' && sellerViewTab === 'keyvault');
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    setEditProduct(null);
                    setPreSelectedProduct(null);
                    setSellerViewTab(link.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-mono transition-all ${
                    isActive 
                      ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/10' 
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sourcing credentials */}
          <div className="p-4 border-t border-white/5">
            <div className="bg-black/40 p-3 rounded-xl border border-white/5 space-y-1 text-center">
              <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">Operator session</p>
              <p className="text-[10px] font-bold text-slate-300 truncate">{form.fullName}</p>
            </div>
          </div>

        </aside>

        {/* Core sub-tab viewing frame */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          {/* Title Header */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Verified node active</span>
                <span className="text-slate-500 font-mono text-3xs">ID: {application._id.substring(18)}</span>
              </div>
              <h1 className="text-2xl font-black uppercase tracking-tight font-sans mt-0.5">
                {form.storeName || 'Sovereign Games Group'}
              </h1>
            </div>
            
            {actionMessage && (
              <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-4 py-2 rounded-xl text-3xs font-mono flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>{actionMessage}</span>
              </div>
            )}
          </header>

          {/* Active Tab Screen router */}
          {sellerViewTab === 'dashboard' && (
            <OverviewTab 
              summary={sellerSummary} 
              productAnalytics={productAnalytics} 
              orders={ordersList} 
              onNavigateTab={(tab) => {
                setSellerViewTab(tab);
              }}
            />
          )}

          {sellerViewTab === 'products' && (
            <ProductsTab 
              products={products}
              onAddProduct={() => {
                setEditProduct(null);
                setSellerViewTab('add-product');
              }}
              onEditProduct={(p) => {
                setEditProduct(p);
                setSellerViewTab('add-product');
              }}
              onDuplicateProduct={handleDuplicateProduct}
              onDeleteProduct={handleDeleteProduct}
              onRestockProduct={(p) => {
                setPreSelectedProduct(p);
                setSellerViewTab('keyvault');
              }}
            />
          )}

          {sellerViewTab === 'add-product' && (
            <ProductFormTab 
              editProduct={editProduct}
              onSave={handleSaveProduct}
              onCancel={() => setSellerViewTab('products')}
            />
          )}

          {sellerViewTab === 'inventory' && (
            <InventoryTab 
              products={products}
              onTriggerRestock={(p) => {
                setPreSelectedProduct(p);
                setSellerViewTab('keyvault');
              }}
            />
          )}

          {sellerViewTab === 'keyvault' && (
            <KeyVaultTab 
              products={products} 
              preSelectedProduct={preSelectedProduct} 
            />
          )}

          {sellerViewTab === 'offers' && (
            <OffersTab products={products} />
          )}

          {sellerViewTab === 'coupons' && (
            <CouponsTab />
          )}

          {sellerViewTab === 'store-settings' && (
            <StoreSettingsTab />
          )}

        </main>

      </div>
    );
  }

  // --- RENDERING ROUTE: UNDER REVIEW / RETRACTED / PENDING OR DRAFT ONBOARDING ---
  if (application && (application.applicationStatus === 'Pending' || application.applicationStatus === 'Under Review')) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#111113] border border-white/10 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/10 text-amber-500">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight">Onboarding Queue Access</h2>
            <div className="flex items-center justify-center gap-2">
              <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">
                {application.applicationStatus === 'Pending' ? 'Pending Review' : 'Under Assessment'}
              </span>
              <span className="text-xs text-slate-500 font-mono font-mono">ID: {application._id.substring(18)}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pt-2 leading-relaxed">
              The merchant identity application for store <span className="text-white font-bold">{application.storeName || 'Sovereign Brand'}</span> is compiled on our ledger and sits inside our administration review queue. Manual inspection will complete shortly.
            </p>
          </div>

          <div className="bg-black/45 p-4 rounded-xl border border-white/5 text-left text-2xs space-y-2 font-mono">
             <div className="flex justify-between border-b border-white/5 pb-1">
               <span className="text-slate-500">Corporate Representative:</span>
               <span className="text-slate-300 font-bold">{application.fullName}</span>
             </div>
             <div className="flex justify-between border-b border-white/5 pb-1">
               <span className="text-slate-500">Structure class:</span>
               <span className="text-slate-300">{application.businessType}</span>
             </div>
             <div className="flex justify-between">
               <span className="text-slate-500">Primary Category:</span>
               <span className="text-slate-300">{application.storeCategory}</span>
             </div>
          </div>

          <div className="flex flex-col gap-2">
            <button 
              onClick={fetchApplicationAndStore}
              className="bg-amber-500 hover:bg-amber-400 text-black py-2.5 rounded-xl text-3xs font-black uppercase tracking-widest transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5" /> Re-sync application status
            </button>
            <p className="text-[10px] text-slate-500 font-mono">We will send a notification once access is granted.</p>
          </div>
        </div>
      </div>
    );
  }

  // Suspend
  if (application && application.applicationStatus === 'Suspended') {
    return (
      <div className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10 flex items-center justify-center">
        <div className="max-w-md w-full bg-rose-950/20 border border-rose-500/20 rounded-2xl p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/10 text-rose-500">
            <AlertCircle className="w-8 h-8 font-mono" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight text-rose-400">Merchant Terminal Blocked</h2>
            <p className="text-xs text-rose-300/80 leading-relaxed font-mono">
              Suspension notes: "{application.rejectionReason || 'Commercial activity suspended due to policy infraction.'}"
            </p>
          </div>
          <p className="text-slate-500 text-[10px] font-mono">Contact merchant audit support ledger to appeal restrictions.</p>
        </div>
      </div>
    );
  }

  const stepsDef = [
    { num: 1, title: 'Personal Information', subtitle: 'Onboard Representative' },
    { num: 2, title: 'Business Structure', subtitle: 'Corporate Classification' },
    { num: 3, title: 'Brand Setup', subtitle: 'Concept & Metrics' },
    { num: 4, title: 'Merchant Security', subtitle: 'Government ID verification' },
    { num: 5, title: 'Ledger Node', subtitle: 'Receiving Bank Node' },
    { num: 6, title: 'Submit Ledger', subtitle: 'Compile, Audit & File' }
  ];

  const handleNext = () => {
    if (currentStep < 6) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const isStepValid = (step: number) => {
     switch (step) {
       case 1: return !!form.fullName && !!form.email && !!form.mobileNumber && !!form.dateOfBirth;
       case 2: return !!form.storeName && !!form.storeDescription && !!form.businessType;
       case 3: return !!form.storeCategory;
       case 4: return !!form.governmentIdType && !!form.governmentIdNumber;
       case 5: return !!form.bankName && !!form.accountHolderName && !!form.accountNumber && !!form.ifscCode;
       default: return true;
     }
  };

  return (
    <div id="onboarding-portal-frame" className="flex-1 overflow-y-auto bg-[#0a0a0b] text-white p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Onboarding Intro and rejection message banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2 font-sans">
              <Shield className="w-8 h-8 text-amber-500" />
              <span>Merchant Onboarding Vault</span>
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-1">Complete enrollment validation steps to acquire your digital store ledger node.</p>
          </div>
          {application && application.applicationStatus === 'Rejected' && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-4 py-2 rounded-xl text-2xs font-mono max-w-sm">
              <span className="font-bold uppercase tracking-widest text-3xs block text-rose-500 mb-0.5">Rejected Application Notes:</span>
              "{application.rejectionReason || 'Verify documentation is correct and readable.'}"
            </div>
          )}
        </div>

        {/* Progress Tracking Bar */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-5">
           <div className="grid grid-cols-6 gap-2">
             {stepsDef.map(step => (
                <div key={step.num} className="space-y-1.5">
                   <div 
                     className={`h-1.5 rounded-full transition-all duration-300 ${
                       currentStep === step.num 
                         ? 'bg-amber-500 shadow-sm shadow-amber-500/20' 
                         : currentStep > step.num 
                           ? 'bg-emerald-500' 
                           : 'bg-white/10'
                     }`} 
                   />
                   <div className="hidden md:block">
                     <p className={`text-[10px] font-black uppercase tracking-wide truncate ${currentStep === step.num ? 'text-amber-500' : currentStep > step.num ? 'text-emerald-400' : 'text-slate-500'}`}>
                       Step 0{step.num}
                     </p>
                     <p className="text-[9px] text-slate-500 font-mono truncate">{step.title}</p>
                   </div>
                </div>
             ))}
           </div>
           
           <div className="block md:hidden text-center text-xs font-mono text-slate-400 pt-3">
              Step <span className="text-amber-500 font-bold">{currentStep}</span> of 6: <span className="text-white font-bold">{stepsDef[currentStep - 1].title}</span>
           </div>
        </div>

        {actionMessage && (
          <div className="bg-[#22d3ee]/10 border border-[#22d3ee]/20 text-cyan-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {actionError && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-3xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Onboarding Interactive Fields Desk */}
        <div className="bg-[#111113] border border-white/5 rounded-2xl p-6 md:p-8 shadow-xl">
           
           {/* Step 1: Personal Profile */}
           {currentStep === 1 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Representative Identification</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5 font-mono">Physical individual credentials responsible for executing billing operations.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Full Legal Name *</label>
                     <input type="text" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="e.g. John Doe" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Representative Email Address *</label>
                     <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="e.g. representative@corporation.com" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Contact Mobile Number *</label>
                     <input type="text" value={form.mobileNumber} onChange={e => setForm({...form, mobileNumber: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono" placeholder="+91 99999 88888" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Date Of Birth *</label>
                     <input type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 focus:outline-none font-mono" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Operating Country *</label>
                     <input type="text" value={form.country} onChange={e => setForm({...form, country: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="India" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Operating State *</label>
                     <input type="text" value={form.state} onChange={e => setForm({...form, state: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="Delhi" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">City *</label>
                     <input type="text" value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="New Delhi" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Residential Operational Street Address *</label>
                     <input type="text" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="104, Outer ring street" />
                  </div>
                </div>
             </div>
           )}

           {/* Step 2: Brand/Shop parameters */}
           {currentStep === 2 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Business parameters</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5 font-mono">Configure details of your digital store branding.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Proposed Store Name *</label>
                     <input type="text" value={form.storeName} onChange={e => setForm({...form, storeName: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="e.g. Phoenix Games Inc." />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Business Type Class *</label>
                     <select value={form.businessType} onChange={e => setForm({...form, businessType: e.target.value as any})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono">
                        <option value="">Select Type</option>
                        <option value="Individual">Individual Creator</option>
                        <option value="Freelancer">Independent Freelancer</option>
                        <option value="Startup">Early Stage Startup</option>
                        <option value="Registered Business">Registered Business Entity</option>
                        <option value="Company">Private Limited Corporation</option>
                     </select>
                  </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[10px] font-mono text-slate-500 uppercase block">Store Brand Pitch / Description *</label>
                   <textarea rows={4} value={form.storeDescription} onChange={e => setForm({...form, storeDescription: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none resize-none" placeholder="Briefly pitched details about what digital key products, software or license accessories you will sell is required..." />
                </div>
             </div>
           )}

           {/* Step 3: Brand Setup category */}
           {currentStep === 3 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Catalog category Class</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5">Determine expected catalog categories mapping of your digital goods.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Stock Category Class *</label>
                     <select value={form.storeCategory} onChange={e => setForm({...form, storeCategory: e.target.value as any})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 focus:outline-none font-mono">
                        <option value="">Select Category</option>
                        <option value="Gaming">Gaming Activation Keys</option>
                        <option value="Software">Business/SaaS Software Vouchers</option>
                        <option value="Gift Cards">Digital Gift Card Vouchers</option>
                        <option value="Subscriptions">Software Subscriptions Services</option>
                        <option value="Digital Services">Custom Digital Developer Services</option>
                     </select>
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Expected Monthly Turnover (INR)</label>
                     <input type="text" value={form.expectedMonthlySales} onChange={e => setForm({...form, expectedMonthlySales: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono" placeholder="e.g. ₹10,000 - ₹50,050" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Store Brand Logo URL</label>
                     <input type="text" value={form.storeLogo} onChange={e => setForm({...form, storeLogo: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 focus:outline-none font-mono" placeholder="e.g. Logo image URL" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Profile Banner Background URL</label>
                     <input type="text" value={form.storeBanner} onChange={e => setForm({...form, storeBanner: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 focus:outline-none font-mono" placeholder="e.g. Profile Wide Banner URL" />
                  </div>
                </div>
             </div>
           )}

           {/* Step 4: ID Validation */}
           {currentStep === 4 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Representative identification Security Verification</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5">Physical individual identification document audit clearances.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Government Doc ID Category *</label>
                     <select value={form.governmentIdType} onChange={e => setForm({...form, governmentIdType: e.target.value as any})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono">
                        <option value="">Select ID Type</option>
                        <option value="Aadhar">Aadhar National ID</option>
                        <option value="PAN">PAN Tax Card</option>
                        <option value="Passport">International Passport</option>
                        <option value="Driving License">Driving license</option>
                     </select>
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Government ID Document Number *</label>
                     <input type="text" value={form.governmentIdNumber} onChange={e => setForm({...form, governmentIdNumber: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono" placeholder="e.g. ABCD9081J" />
                  </div>
                </div>

                <div className="space-y-1">
                   <label className="text-[10px] font-mono text-slate-500 uppercase block">Government ID scanner Copy Photo URL</label>
                   <input type="text" value={form.governmentIdImage} onChange={e => setForm({...form, governmentIdImage: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-slate-300 focus:outline-none font-mono" placeholder="Photostatic scanned image URL" />
                </div>
             </div>
           )}

           {/* Step 5: Bank details */}
           {currentStep === 5 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Receiving Bank Node Details</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5 font-mono">Verified savings or current physical bank account routes to settle customer transactions.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Bank Name *</label>
                     <input type="text" value={form.bankName} onChange={e => setForm({...form, bankName: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="State Bank of India" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Legal Account Holder Name *</label>
                     <input type="text" value={form.accountHolderName} onChange={e => setForm({...form, accountHolderName: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none" placeholder="John Doe" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">Bank Account Number *</label>
                     <input type="text" value={form.accountNumber} onChange={e => setForm({...form, accountNumber: e.target.value})} className="w-full bg-black/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono" placeholder="40090881901" />
                  </div>
                  <div className="space-y-1">
                     <label className="text-[10px] font-mono text-slate-500 uppercase block">IFSC Audit Routing Code *</label>
                     <input type="text" value={form.ifscCode} onChange={e => setForm({...form, ifscCode: e.target.value})} className="w-full bg-[#000000]/50 border border-white/5 rounded-lg px-4 py-2.5 text-xs text-white focus:outline-none font-mono" placeholder="SBIN0008011" />
                  </div>
                </div>
             </div>
           )}

           {/* Step 6: Submit Ledger review */}
           {currentStep === 6 && (
             <div className="space-y-6">
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-white">Compile, Review & File</h3>
                  <p className="text-2xs font-mono text-slate-500 mt-0.5">Audit summary of the compiled merchant application files.</p>
                </div>

                <div className="p-4 bg-black/55 border border-white/5 rounded-xl space-y-2 text-2xs font-mono">
                   <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">Representative:</span><span className="text-white font-bold">{form.fullName} ({form.email})</span></div>
                   <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">Proposed Store:</span><span className="text-[#22d3ee] font-bold">{form.storeName}</span></div>
                   <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">Business Class:</span><span>{form.businessType} - {form.storeCategory}</span></div>
                   <div className="flex justify-between border-b border-white/5 pb-1"><span className="text-slate-500">Tax ID / PAN:</span><span className="text-slate-300">{form.governmentIdNumber}</span></div>
                   <div className="flex justify-between"><span className="text-slate-500 font-mono">Bank node target:</span><span className="text-slate-300 font-bold">{form.bankName} Acc: ****{form.accountNumber.substring(form.accountNumber.length - 4)}</span></div>
                </div>

                <p className="text-3xs text-slate-500 font-mono leading-relaxed">
                   By submitting this ledger audit, you swear that physical individual details provided match correct government ID copies and legal bank routing nodes. Infractions invoke permanent bans.
                </p>
             </div>
           )}

           {/* Onboarding Back and Next flow controls */}
           <div className="flex justify-between items-center border-t border-white/5 pt-6 mt-8">
              <button 
                type="button"
                disabled={currentStep === 1 || submitting}
                onClick={handlePrev}
                className="px-5 py-2.5 border border-white/5 hover:bg-white/5 rounded-xl text-3xs font-black uppercase tracking-widest text-[#94a3b8] disabled:opacity-40 disabled:cursor-not-allowed font-mono transition-colors"
              >
                Back Step
              </button>
              
              <div className="flex gap-2">
                <button 
                  type="button" 
                  disabled={submitting}
                  onClick={() => handleOnboardingSubmit(true)}
                  className="px-4 py-2.5 border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white rounded-xl text-3xs font-black uppercase tracking-widest font-mono transition-all"
                >
                  Save Draft
                </button>
                
                {currentStep === 6 ? (
                  <button 
                    type="button" 
                    disabled={submitting}
                    onClick={() => handleOnboardingSubmit(false)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-2.5 rounded-xl text-3xs font-black uppercase tracking-widest transition-transform flex items-center gap-1 hover:scale-101 cursor-pointer"
                  >
                    File Application Node
                  </button>
                ) : (
                  <button 
                    type="button" 
                    disabled={submitting || !isStepValid(currentStep)}
                    onClick={handleNext}
                    className="bg-amber-500 hover:bg-amber-400 text-black px-6 py-2.5 rounded-xl text-3xs font-black uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-transform flex items-center gap-1 hover:scale-101 cursor-pointer font-mono"
                  >
                    Proceed Step <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
           </div>

        </div>

      </div>
    </div>
  );
}
