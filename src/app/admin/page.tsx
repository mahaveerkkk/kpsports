'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Inquiry, InquiryStatus, Order, PaymentStatus, Product, ProductionStatus, StoreSettings } from '@/types';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  MessageSquareQuote,
  Settings,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Download,
  ExternalLink,
  ShieldCheck,
  Upload,
  X,
  TrendingUp,
  Users,
  IndianRupee,
  CheckCircle2,
  Database,
} from 'lucide-react';

type Tab = 'overview' | 'products' | 'orders' | 'inquiries' | 'settings';

const PRODUCTION_STAGES: ProductionStatus[] = [
  'Pending',
  'Design Approved',
  'In Printing',
  'Quality Check',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const INQUIRY_STAGES: InquiryStatus[] = ['New', 'Contacted', 'Quoted', 'Converted', 'Archived'];

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [backendMode, setBackendMode] = useState<string>('checking');

  const [tab, setTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    announcementText: '',
    whatsappNumber: '919756293395',
    gstPercent: 18,
    advancePercent: 50,
    defaultMoq: 12,
  });

  // Filters
  const [prodSearch, setProdSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<string>('all');

  // Product Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodForm, setProdForm] = useState({
    title: '',
    category: 'cricket' as Product['category'],
    basePrice: 299,
    moq: 12,
    rating: 5,
    tag: '',
    image: '',
    description: '',
    featuresText: '',
    isFeatured: false,
    isActive: true,
  });
  const [uploadingImg, setUploadingImg] = useState(false);

  // Roster Modal
  const [rosterOrder, setRosterOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadAllData = useCallback(async (authToken: string) => {
    const headers = { Authorization: `Bearer ${authToken}` };
    const [pRes, oRes, iRes, sRes] = await Promise.all([
      fetch('/api/products?all=1'),
      fetch('/api/orders', { headers }),
      fetch('/api/inquiries', { headers }),
      fetch('/api/settings'),
    ]);

    if (oRes.status === 401) {
      localStorage.removeItem('kp_admin_token');
      setToken(null);
      return;
    }

    const pData = await pRes.json();
    const oData = await oRes.json();
    const iData = await iRes.json();
    const sData = await sRes.json();

    setProducts(pData.products || []);
    setBackendMode(pData.backendMode || 'local-fallback');
    setOrders(oData.orders || []);
    setInquiries(iData.inquiries || []);
    if (sData.settings) setSettings(sData.settings);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('kp_admin_token');
    if (saved) {
      setToken(saved);
      loadAllData(saved);
    }
  }, [loadAllData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setLoginError(data.error || 'Invalid credentials');
      return;
    }
    localStorage.setItem('kp_admin_token', data.token);
    setToken(data.token);
    loadAllData(data.token);
  }

  function logout() {
    localStorage.removeItem('kp_admin_token');
    setToken(null);
  }

  // Analytics
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.grandTotal, 0);
    const totalAdvance = orders.reduce((s, o) => s + o.amountPaid, 0);
    const totalBalance = orders.reduce((s, o) => s + o.balanceDue, 0);
    const newLeads = inquiries.filter((i) => i.status === 'New').length;
    const activeProducts = products.filter((p) => p.isActive !== false).length;

    const categoryTotals: Record<string, number> = {
      cricket: 0,
      football: 0,
      polo: 0,
      activewear: 0,
    };
    orders.forEach((o) => {
      o.items.forEach((it) => {
        categoryTotals[it.category] = (categoryTotals[it.category] || 0) + it.unitPrice * it.quantity;
      });
    });

    return { totalRevenue, totalAdvance, totalBalance, newLeads, activeProducts, categoryTotals };
  }, [orders, inquiries, products]);

  // Product Handlers
  function openAddProduct() {
    setEditingProduct(null);
    setProdForm({
      title: '',
      category: 'cricket',
      basePrice: 299,
      moq: 12,
      rating: 5,
      tag: 'New Arrival',
      image: '',
      description: '',
      featuresText: '100% Dry-Fit Sublimation\nCustom Names & Numbers Free',
      isFeatured: false,
      isActive: true,
    });
    setProductModalOpen(true);
  }

  function openEditProduct(p: Product) {
    setEditingProduct(p);
    setProdForm({
      title: p.title,
      category: p.category,
      basePrice: p.basePrice,
      moq: p.moq,
      rating: p.rating,
      tag: p.tag,
      image: p.image,
      description: p.description,
      featuresText: p.features.join('\n'),
      isFeatured: Boolean(p.isFeatured),
      isActive: p.isActive !== false,
    });
    setProductModalOpen(true);
  }

  async function handleProductImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('bucket', 'product-images');
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (data.url) {
        setProdForm((prev) => ({ ...prev, image: data.url }));
        showToast(`Image uploaded (${data.storage})`);
      }
    } finally {
      setUploadingImg(false);
    }
  }

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const payload = {
      title: prodForm.title,
      category: prodForm.category,
      basePrice: Number(prodForm.basePrice),
      moq: Number(prodForm.moq),
      rating: Number(prodForm.rating),
      tag: prodForm.tag,
      image: prodForm.image || '/assets/kp_sports_logo.jpeg',
      description: prodForm.description,
      features: prodForm.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      isFeatured: prodForm.isFeatured,
      isActive: prodForm.isActive,
    };

    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setProductModalOpen(false);
      await loadAllData(token);
      showToast(editingProduct ? 'Product updated!' : 'Product created!');
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!token || !confirm('Delete this product permanently?')) return;
    const res = await fetch(`/api/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadAllData(token);
      showToast('Product deleted');
    }
  }

  async function updateOrderStatus(id: string, patch: { productionStatus?: ProductionStatus; paymentStatus?: PaymentStatus }) {
    if (!token) return;
    const res = await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadAllData(token);
      showToast('Order status updated');
    }
  }

  async function updateInquiryStatus(id: string, status: InquiryStatus) {
    if (!token) return;
    const res = await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      await loadAllData(token);
      showToast('Lead status updated');
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(settings),
    });
    if (res.ok) showToast('Store settings saved!');
  }

  function exportRosterCsv(order: Order) {
    const rows = [['OrderNumber', 'Product', 'TeamName', 'Fabric', 'Collar', 'PlayerName', 'Number', 'Size']];
    order.items.forEach((item) => {
      item.playerRoster.forEach((p) => {
        rows.push([
          order.orderNumber,
          item.title,
          item.teamName,
          item.fabric,
          item.collar,
          p.name || 'Unnamed',
          p.number,
          p.size,
        ]);
      });
    });
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${order.orderNumber}-player-roster.csv`;
    a.click();
  }

  // LOGIN SCREEN
  if (!token) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#111114] border border-white/10 p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#c8ff00]/15 border border-[#c8ff00]/30 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6 text-[#c8ff00]" />
            </div>
            <h1 className="text-2xl font-black text-white">KP Sports Command Center</h1>
            <p className="text-xs text-slate-400">
              Authorized Administrator Access Only
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email (creativemanoj01@gmail.com)"
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password / PIN"
              className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
            />
            {loginError && <p className="text-xs text-red-400 font-semibold">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#c8ff00] hover:bg-white text-slate-950 font-black text-sm cursor-pointer"
            >
              Unlock Admin Dashboard
            </button>
          </form>

          <div className="text-center pt-2">
            <Link href="/" className="text-xs text-slate-400 hover:text-[#c8ff00]">
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter((p) =>
    p.title.toLowerCase().includes(prodSearch.toLowerCase())
  );
  const filteredOrders = orders.filter((o) => {
    const matchesStage = orderFilter === 'all' || o.productionStatus === orderFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.customerPhone.includes(q);
    return matchesStage && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col lg:flex-row">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="w-full lg:w-64 bg-[#0c0c0f] border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-black text-white">
                <span className="text-[#c8ff00]">KP</span> ADMIN
              </span>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-0.5">
                <Database className="w-3 h-3" />
                {backendMode === 'supabase' ? 'Supabase Live' : 'Local JSON Store'}
              </div>
            </div>
            <Link href="/" className="p-2 rounded-lg bg-white/5 text-slate-400 hover:text-white" title="View Store">
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {[
              { id: 'overview', label: 'Analytics', icon: LayoutDashboard },
              { id: 'products', label: `Catalog (${products.length})`, icon: Package },
              { id: 'orders', label: `Orders (${orders.length})`, icon: ClipboardList },
              { id: 'inquiries', label: `Leads (${stats.newLeads} new)`, icon: MessageSquareQuote },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as Tab)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2.5 whitespace-nowrap cursor-pointer transition-all ${
                  tab === item.id
                    ? 'bg-[#c8ff00] text-slate-950'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4" /> {item.label}
              </button>
            ))}
          </nav>
        </div>

        <button
          onClick={logout}
          className="hidden lg:flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto space-y-8">
        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <h1 className="text-2xl font-black text-white">Business &amp; Production Overview</h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                { label: 'Total Order Value', val: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, sub: `${orders.length} total orders`, icon: TrendingUp, color: 'text-[#c8ff00]' },
                { label: '50% Advance Collected', val: `₹${stats.totalAdvance.toLocaleString('en-IN')}`, sub: 'Verified Razorpay/Booking', icon: IndianRupee, color: 'text-emerald-400' },
                { label: 'Balance Due on Dispatch', val: `₹${stats.totalBalance.toLocaleString('en-IN')}`, sub: 'Remaining 50% receivable', icon: ClipboardList, color: 'text-sky-400' },
                { label: 'Active Catalog & Leads', val: `${stats.activeProducts} Kits`, sub: `${stats.newLeads} new bulk inquiries`, icon: Users, color: 'text-purple-400' },
              ].map((kpi) => (
                <div key={kpi.label} className="p-5 rounded-2xl bg-[#111114] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">{kpi.label}</span>
                    <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <div className="text-2xl font-black text-white">{kpi.val}</div>
                  <div className="text-[11px] text-slate-500">{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Category Revenue Bar Chart */}
            <div className="p-6 rounded-3xl bg-[#111114] border border-white/10 space-y-4">
              <h2 className="text-base font-bold text-white">Revenue by Sportswear Category</h2>
              <div className="space-y-3">
                {Object.entries(stats.categoryTotals).map(([cat, amount]) => {
                  const max = Math.max(1, ...Object.values(stats.categoryTotals));
                  const pct = Math.round((amount / max) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="uppercase font-bold text-slate-300">{cat}</span>
                        <span className="text-[#c8ff00] font-bold">₹{amount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-white/5 overflow-hidden">
                        <div className="h-full bg-[#c8ff00] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-black text-white">Catalog &amp; Supabase Media Manager</h1>
              <div className="flex flex-wrap gap-3">
                <input
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Search catalog..."
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
                {backendMode === 'supabase' && (
                  <button
                    onClick={async () => {
                      const res = await fetch('/api/products/seed', {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` },
                      });
                      const data = await res.json();
                      if (res.ok) {
                        await loadAllData(token);
                        showToast(`Seeded ${data.seeded} products to Supabase!`);
                      } else {
                        showToast(data.error || 'Seed failed');
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
                  >
                    Sync Catalog to Supabase
                  </button>
                )}
                <button
                  onClick={openAddProduct}
                  className="px-4 py-2.5 rounded-xl bg-[#c8ff00] hover:bg-white text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Jersey
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredProducts.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-[#111114] border border-white/10 flex gap-4">
                  <img src={p.image} alt={p.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] uppercase font-bold text-[#c8ff00]">{p.category}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.isActive !== false ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                          {p.isActive !== false ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white truncate mt-0.5">{p.title}</h3>
                      <p className="text-xs text-slate-400">₹{p.basePrice} • MOQ {p.moq}</p>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => openEditProduct(p)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-xs font-semibold text-red-400 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS & PRODUCTION PIPELINE */}
        {tab === 'orders' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-black text-white">Orders &amp; Production Pipeline</h1>
              <div className="flex flex-wrap gap-3">
                <input
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order #, Name, Phone..."
                  className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
                <select
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl bg-[#111114] border border-white/10 text-xs text-white"
                >
                  <option value="all">All Stages</option>
                  {PRODUCTION_STAGES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#111114] border border-white/10 text-center text-sm text-slate-400">
                No orders in this stage yet.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((o) => (
                  <div key={o.id} className="p-5 rounded-2xl bg-[#111114] border border-white/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-black text-white">
                          {o.orderNumber} — {o.customerName}{' '}
                          <span className="text-xs font-normal text-[#c8ff00]">({o.teamName || 'Squad'})</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {o.customerPhone} • {o.customerEmail} • Total ₹{o.grandTotal.toLocaleString('en-IN')} (Paid ₹{o.amountPaid.toLocaleString('en-IN')})
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={o.productionStatus}
                          onChange={(e) => updateOrderStatus(o.id, { productionStatus: e.target.value as ProductionStatus })}
                          className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-[#d9ff4d]"
                        >
                          {PRODUCTION_STAGES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => setRosterOrder(o)}
                          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-white cursor-pointer"
                        >
                          View Roster
                        </button>
                        <button
                          onClick={() => exportRosterCsv(o)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-bold text-emerald-400 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" /> CSV
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INQUIRIES CRM */}
        {tab === 'inquiries' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-black text-white">Bulk Inquiries (Lead CRM)</h1>
            {inquiries.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#111114] border border-white/10 text-center text-sm text-slate-400">
                No bulk inquiries submitted yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-5 rounded-2xl bg-[#111114] border border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">
                        {inq.name} <span className="text-xs text-[#c8ff00]">({inq.quantity} pcs • {inq.category})</span>
                      </div>
                      <div className="text-xs text-slate-400">{inq.phone} • {inq.email}</div>
                      {inq.message && <p className="text-xs text-slate-300 pt-1">{inq.message}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={inq.status}
                        onChange={(e) => updateInquiryStatus(inq.id, e.target.value as InquiryStatus)}
                        className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-xs font-bold text-white"
                      >
                        {INQUIRY_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      <a
                        href={`https://wa.me/${inq.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SETTINGS */}
        {tab === 'settings' && (
          <form onSubmit={saveSettings} className="max-w-2xl p-6 rounded-3xl bg-[#111114] border border-white/10 space-y-5">
            <h1 className="text-xl font-black text-white">Storefront &amp; Business Settings</h1>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5">Top Announcement Bar</label>
              <input
                value={settings.announcementText}
                onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">WhatsApp Number</label>
                <input
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">GST %</label>
                <input
                  type="number"
                  value={settings.gstPercent}
                  onChange={(e) => setSettings({ ...settings, gstPercent: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5">Default MOQ</label>
                <input
                  type="number"
                  value={settings.defaultMoq}
                  onChange={(e) => setSettings({ ...settings, defaultMoq: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#c8ff00] hover:bg-white text-slate-950 font-black text-sm cursor-pointer"
            >
              Save Settings
            </button>
          </form>
        )}
      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveProduct}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#111114] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-white">
                {editingProduct ? 'Edit Jersey' : 'Add New Catalog Jersey'}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                required
                value={prodForm.title}
                onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })}
                placeholder="Product Title *"
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
              <select
                value={prodForm.category}
                onChange={(e) => setProdForm({ ...prodForm, category: e.target.value as Product['category'] })}
                className="px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-white/10 text-sm text-white"
              >
                <option value="cricket">Cricket</option>
                <option value="football">Football</option>
                <option value="polo">Polo</option>
                <option value="activewear">Activewear</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <input
                type="number"
                required
                value={prodForm.basePrice}
                onChange={(e) => setProdForm({ ...prodForm, basePrice: Number(e.target.value) })}
                placeholder="Base Price ₹"
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
              <input
                type="number"
                required
                value={prodForm.moq}
                onChange={(e) => setProdForm({ ...prodForm, moq: Number(e.target.value) })}
                placeholder="MOQ"
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
              <input
                value={prodForm.tag}
                onChange={(e) => setProdForm({ ...prodForm, tag: e.target.value })}
                placeholder="Tag (e.g. Hot)"
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4 text-[#c8ff00]" />
                {uploadingImg ? 'Uploading...' : 'Upload Photo'}
                <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
              </label>
              <input
                value={prodForm.image}
                onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                placeholder="Or paste Image URL"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
              />
            </div>

            <textarea
              required
              rows={2}
              value={prodForm.description}
              onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
              placeholder="Product Description *"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-sm text-white"
            />
            <textarea
              rows={3}
              value={prodForm.featuresText}
              onChange={(e) => setProdForm({ ...prodForm, featuresText: e.target.value })}
              placeholder="Features (one per line)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white"
            />

            <div className="flex gap-6 text-xs font-semibold text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.isFeatured}
                  onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                />
                Featured on Hero
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.isActive}
                  onChange={(e) => setProdForm({ ...prodForm, isActive: e.target.checked })}
                />
                Active in Catalog
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#c8ff00] hover:bg-white text-slate-950 font-black text-sm cursor-pointer"
            >
              {editingProduct ? 'Save Changes' : 'Publish Product'}
            </button>
          </form>
        </div>
      )}

      {/* ROSTER VIEW MODAL */}
      {rosterOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-[#111114] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-white">
                Production Roster — {rosterOrder.orderNumber}
              </h2>
              <button onClick={() => setRosterOrder(null)} className="text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            {rosterOrder.items.map((item) => (
              <div key={item.cartItemId} className="space-y-2 border-t border-white/10 pt-3">
                <div className="text-sm font-bold text-[#c8ff00]">
                  {item.title} • {item.teamName} ({item.fabric}, {item.collar})
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold text-slate-400 border-b border-white/10 pb-1">
                  <span>Player Name</span>
                  <span>Number</span>
                  <span>Size</span>
                </div>
                {item.playerRoster.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-3 gap-2 text-xs text-slate-200">
                    <span>{p.name || `Player ${idx + 1}`}</span>
                    <span>#{p.number}</span>
                    <span>{p.size}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
