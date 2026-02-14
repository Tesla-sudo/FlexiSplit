
import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, Receipt, History, Settings, Send, Loader2, CheckCircle2, AlertCircle, X, ExternalLink, Building2, CreditCard, Bell, ShieldCheck, User, Save, Trash2, Zap, Clock, Lock, RefreshCcw, Search, TrendingUp, Award, Fingerprint, Globe } from 'lucide-react';
import { generateInvoiceAI } from './services/geminiService';
import { FlexiSplitOutput, AnalyticsData, RiskLevel, CustomerCreditProfile } from './types';
import RiskBadge from './components/RiskBadge';
import AnalyticsDashboard from './components/AnalyticsDashboard';

// Mocked Historical Data for better demo experience
const INITIAL_HISTORY: FlexiSplitOutput[] = [
  {
    invoice: {
      invoice_id: "fs-8821-x9",
      business_name: "ABC Electronics",
      customer_phone: "0722000111",
      currency: "KES",
      line_items: [{ description: "iPhone 15 Pro Max", quantity: 1, unit_price: 185000, total: 185000 }],
      subtotal: 159482,
      tax: 25518,
      total_amount: 185000,
      deposit_paid: 45000,
      remaining_balance: 140000
    },
    installment_plan: {
      duration_months: 4,
      installment_amount: 35000,
      schedule: [
        { due_date: "2024-06-15", amount: 35000, status: 'paid', payment_link_payload: {} },
        { due_date: "2024-07-15", amount: 35000, status: 'pending', payment_link_payload: {} },
        { due_date: "2024-08-15", amount: 35000, status: 'pending', payment_link_payload: {} },
        { due_date: "2024-09-15", amount: 35000, status: 'pending', payment_link_payload: {} }
      ]
    },
    risk_assessment: {
      risk_level: RiskLevel.MEDIUM,
      risk_score: 45,
      reasoning: "High ticket item with 24% deposit. Acceptable for existing customers.",
      recommendations: "Enable service lock until 50% of balance is cleared."
    },
    compliance_controls: { auto_reminder: true, late_fee_enabled: true, service_lock_enabled: true },
    payhero_payloads: { deposit_payment_link: {}, installment_links: [] }
  }
];

const MOCK_CREDIT_PROFILES: CustomerCreditProfile[] = [
  {
    phone: "0722000111",
    reputation_score: 94,
    reliability_rate: 98.2,
    plans_completed: 12,
    active_plans: 2,
    shared_merchants: 4,
    late_payment_frequency: 'rare',
    avg_deposit_rate: 35,
    total_lifetime_value: 850000,
    status: 'trusted'
  },
  {
    phone: "0712345678",
    reputation_score: 76,
    reliability_rate: 84.5,
    plans_completed: 3,
    active_plans: 1,
    shared_merchants: 2,
    late_payment_frequency: 'occasional',
    avg_deposit_rate: 20,
    total_lifetime_value: 120000,
    status: 'observing'
  },
  {
    phone: "0799888777",
    reputation_score: 32,
    reliability_rate: 45.0,
    plans_completed: 1,
    active_plans: 1,
    shared_merchants: 1,
    late_payment_frequency: 'frequent',
    avg_deposit_rate: 10,
    total_lifetime_value: 45000,
    status: 'restricted'
  }
];

const MOCK_ANALYTICS: AnalyticsData = {
  totalSales: 2150000,
  collectedAmount: 1420000,
  outstandingBalance: 730000,
  riskDistribution: [
    { name: 'Low', value: 72 },
    { name: 'Medium', value: 18 },
    { name: 'High', value: 10 },
  ],
  monthlyCollections: [
    { month: 'Jan', amount: 320000 },
    { month: 'Feb', amount: 410000 },
    { month: 'Mar', amount: 380000 },
    { month: 'Apr', amount: 440000 },
    { month: 'May', amount: 480000 },
    { month: 'Jun', amount: 520000 },
  ]
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'generator' | 'invoices' | 'reputation' | 'settings'>('dashboard');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userInput, setUserInput] = useState('');
  const [businessName, setBusinessName] = useState('ABC Electronics');
  const [customerPhone, setCustomerPhone] = useState('0712345678');
  const [result, setResult] = useState<FlexiSplitOutput | null>(null);
  const [history, setHistory] = useState<FlexiSplitOutput[]>(INITIAL_HISTORY);
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGenerate = async () => {
    if (!userInput.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const output = await generateInvoiceAI(userInput, businessName, customerPhone);
      setResult(output);
      setHistory(prev => [output, ...prev]);
    } catch (err: any) {
      console.error("AI Generation failed", err);
      setError("Failed to generate invoice. Ensure your description includes price and terms.");
    } finally {
      setIsGenerating(false);
    }
  };

  const simulatePayment = () => {
    setIsSimulatingPayment(true);
    setTimeout(() => {
      setIsSimulatingPayment(false);
      alert("Plan Activated! PayHero STK Push for Deposit sent to " + customerPhone + ". Future installments are now scheduled in the automation queue.");
      clearResult();
      setActiveTab('invoices');
    }, 2000);
  };

  const clearResult = () => {
    setResult(null);
    setUserInput('');
    setError(null);
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'generator', label: 'Plan Architect', icon: Plus },
    { id: 'invoices', label: 'Portfolio', icon: History },
    { id: 'reputation', label: 'Reputation Lab', icon: Globe },
    { id: 'settings', label: 'Automation Hub', icon: Settings },
  ];

  const filteredProfiles = MOCK_CREDIT_PROFILES.filter(p => p.phone.includes(searchQuery));

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed inset-y-0 shadow-sm z-10">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200">F</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight">FlexiSplit AI</h1>
          </div>
          
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id as any); setError(null); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 ${
                  activeTab === item.id 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-100' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-1 opacity-10">
               <Zap className="w-12 h-12 text-blue-400" />
            </div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Automation Engine</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            </div>
            <p className="text-sm font-bold mb-1">Active Cron Jobs: 124</p>
            <p className="text-[10px] text-slate-400 mb-4">Next trigger: Today 00:00</p>
            <button className="w-full bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold py-2 rounded-xl transition-colors">
              View Logs
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-10">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              {activeTab === 'dashboard' && 'Merchant Dashboard'}
              {activeTab === 'generator' && 'Payment Architect'}
              {activeTab === 'invoices' && 'Plan Portfolio'}
              {activeTab === 'reputation' && 'Reputation Network'}
              {activeTab === 'settings' && 'Automation Controls'}
            </h2>
            <p className="text-slate-500 text-sm font-medium mt-1">
              {activeTab === 'dashboard' && 'High-level view of your split-payment ecosystem'}
              {activeTab === 'generator' && 'Register recurring STK pushes backed by credit intelligence'}
              {activeTab === 'invoices' && 'Tracking live installment lifecycles'}
              {activeTab === 'reputation' && 'Decentralized installment trust layer for African SMEs'}
              {activeTab === 'settings' && 'Configure PayHero triggers and system guardrails'}
            </p>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex flex-col text-right mr-4">
                <span className="text-sm font-bold text-slate-900">{businessName}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Trust Rating: 4.8/5.0</span>
             </div>
             <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-lg">AE</div>
          </div>
        </header>

        {activeTab === 'dashboard' && <AnalyticsDashboard data={MOCK_ANALYTICS} />}

        {activeTab === 'generator' && (
          <div className="max-w-5xl mx-auto space-y-8">
            {!result ? (
              <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100">
                {error && (
                  <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-sm font-medium animate-in fade-in zoom-in">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    {error}
                  </div>
                )}
                
                {/* Reputation Quick Look */}
                {customerPhone.length >= 10 && (
                   <div className="mb-8 p-6 bg-blue-50/50 border border-blue-100 rounded-[32px] animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white">
                               <Fingerprint className="w-6 h-6" />
                            </div>
                            <div>
                               <p className="text-xs font-black text-blue-400 uppercase tracking-widest">Network Verification</p>
                               <p className="text-lg font-black text-blue-900 tracking-tight">Customer Reputation Found</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-6">
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase">Reliability Rate</p>
                               <p className="text-xl font-black text-emerald-600">92%</p>
                            </div>
                            <div className="h-10 w-px bg-blue-100"></div>
                            <div className="text-right">
                               <p className="text-[10px] font-black text-slate-400 uppercase">Shared Across</p>
                               <p className="text-xl font-black text-blue-600">4 SMEs</p>
                            </div>
                         </div>
                      </div>
                   </div>
                )}

                <div className="mb-10 flex flex-col md:flex-row gap-6">
                  <div className="flex-1">
                    <label className="block text-sm font-bold text-slate-700 mb-3">Merchant Context</label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input 
                        type="text" 
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-medium"
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-bold text-slate-700 mb-3">Customer Phone (Identity Key)</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input 
                        type="text" 
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all font-medium"
                      />
                    </div>
                  </div>
                </div>

                <label className="block text-sm font-bold text-slate-700 mb-3">Installment Terms</label>
                <div className="relative">
                  <textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="E.g., I sold a 50kg bag of fertilizer for 15,000. Customer paid 3k deposit. Balance in 3 months installments."
                    className="w-full h-48 p-8 bg-slate-50 border border-slate-200 rounded-[32px] resize-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all placeholder:text-slate-300 font-medium text-lg leading-relaxed shadow-inner"
                  />
                  <div className="absolute bottom-6 right-6 flex items-center gap-4">
                    <button
                      onClick={handleGenerate}
                      disabled={isGenerating || !userInput.trim()}
                      className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-blue-200 active:scale-95"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          ARCHITECTING LIFE-CYCLE...
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5" />
                          ARCHITECT PLAN
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
                {/* Result view same as before */}
                <div className="flex items-center justify-between">
                  <button 
                    onClick={clearResult}
                    className="text-slate-400 flex items-center gap-2 hover:text-slate-900 font-bold text-sm transition-all"
                  >
                    <Trash2 className="w-4 h-4" /> DISCARD DRAFT
                  </button>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={simulatePayment}
                      disabled={isSimulatingPayment}
                      className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-base font-black shadow-xl shadow-blue-100 flex items-center gap-3 hover:bg-blue-700 active:scale-95 transition-all"
                    >
                      {isSimulatingPayment ? (
                        <><Loader2 className="w-5 h-5 animate-spin" /> REGISTERING PLAN...</>
                      ) : (
                        <><Zap className="w-5 h-5" /> ACTIVATE AUTO-PAYMENT</>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Reuse column layouts */}
                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
                      <div className="p-10 border-b border-slate-50 flex justify-between items-start bg-slate-50/50">
                        <div>
                          <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight italic">PAYMENT ARCHITECTURE</h3>
                          <div className="flex items-center gap-2 mt-2">
                             <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                             <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Global ID: {result.invoice.invoice_id.slice(0, 12)}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <RiskBadge level={result.risk_assessment.risk_level as RiskLevel} score={result.risk_assessment.risk_score} />
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-tighter">Auto-Reputation Enabled</span>
                        </div>
                      </div>
                      <div className="p-10">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Portfolio Value</p>
                              <p className="text-lg font-black text-slate-900">KES {result.invoice.total_amount.toLocaleString()}</p>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Upfront Flow</p>
                              <p className="text-lg font-black text-emerald-600">KES {result.invoice.deposit_paid.toLocaleString()}</p>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Repayment Span</p>
                              <p className="text-lg font-black text-blue-600">{result.installment_plan.duration_months} M</p>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                              <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Auto-Triggers</p>
                              <p className="text-lg font-black text-rose-600">{result.installment_plan.schedule.length}x STK</p>
                           </div>
                        </div>
                        <div className="bg-blue-600/5 p-8 rounded-[32px] border border-blue-100 relative overflow-hidden">
                           <h4 className="text-sm font-black text-blue-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <RefreshCcw className="w-4 h-4" /> Collection Logic
                           </h4>
                           <div className="space-y-4">
                              <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
                                 <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                                 <p>Triggering PayHero Subscription for {customerPhone}</p>
                              </div>
                              <div className="flex items-center gap-4 text-sm font-bold text-slate-500">
                                 <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                                 <p>Monthly recurring STK Pushes until {result.invoice.remaining_balance.toLocaleString()} KES is settled.</p>
                              </div>
                           </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10">
                      <h4 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                        <Clock className="w-6 h-6 text-blue-600" />
                        Automation Schedule
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {result.installment_plan.schedule.map((inst, idx) => (
                          <div key={idx} className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative overflow-hidden group hover:bg-white hover:shadow-md transition-all">
                             <div className="flex items-center gap-4 relative z-10">
                              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center font-black text-blue-600 text-lg border border-slate-100 shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">{idx + 1}</div>
                              <div>
                                <p className="text-xl font-black text-slate-900 tracking-tight">KES {inst.amount.toLocaleString()}</p>
                                <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black mt-1">Due: {inst.due_date}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 p-10">
                      <h4 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2 uppercase tracking-tight">
                         <ShieldCheck className="w-5 h-5 text-emerald-500" />
                         Credit Guard
                      </h4>
                      <p className="text-sm text-slate-500 mb-8 font-medium leading-relaxed italic">
                        "{result.risk_assessment.reasoning}"
                      </p>
                      <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[32px]">
                        <p className="text-sm text-blue-900 font-bold">
                          {result.risk_assessment.recommendations}
                        </p>
                      </div>
                    </div>

                    <div className="bg-slate-900 rounded-[40px] shadow-2xl p-10 text-white relative overflow-hidden">
                      <h4 className="text-lg font-black mb-8 uppercase tracking-tight">System Guardrails</h4>
                      <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-300">Auto Reminders</p>
                            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/20"></div>
                         </div>
                         <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-300">Late Fee Triggers</p>
                            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                         </div>
                         <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-slate-300">Reputation Logging</p>
                            <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse"></div>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-6">
             <table className="w-full text-left">
               <thead>
                 <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] border-b border-slate-100">
                    <th className="px-10 py-6">Identity Reference</th>
                    <th className="px-10 py-6">Reputation Status</th>
                    <th className="px-10 py-6">Life-Cycle Value</th>
                    <th className="px-10 py-6">Next Trigger</th>
                    <th className="px-10 py-6 text-right">Repayment Status</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                 {history.map((inv, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-all duration-200">
                      <td className="px-10 py-8">
                        <span className="text-sm font-black text-slate-900 italic tracking-tight uppercase">#{inv.invoice.invoice_id.slice(0, 10)}</span>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">{inv.invoice.customer_phone}</p>
                      </td>
                      <td className="px-10 py-8">
                        <RiskBadge level={inv.risk_assessment.risk_level as RiskLevel} score={inv.risk_assessment.risk_score} />
                      </td>
                      <td className="px-10 py-8 text-sm text-slate-900 font-black">KES {inv.invoice.total_amount.toLocaleString()}</td>
                      <td className="px-10 py-8 text-sm text-blue-600 font-black tracking-tight flex items-center gap-2">
                         <RefreshCcw className="w-3 h-3" /> Auto-Queue
                      </td>
                      <td className="px-10 py-8 text-right">
                        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center justify-end gap-1.5 bg-emerald-50 px-3 py-1 rounded-full">
                           Verified Repayment Flow
                        </span>
                      </td>
                    </tr>
                 ))}
               </tbody>
             </table>
          </div>
        )}

        {activeTab === 'reputation' && (
           <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                 <div className="lg:col-span-1 bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Network Health</h4>
                    <div className="space-y-6">
                       <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400">Total Identities</span>
                          <span className="text-lg font-black text-slate-900">4,821</span>
                       </div>
                       <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400">Trusted Users</span>
                          <span className="text-lg font-black text-emerald-600">3,120</span>
                       </div>
                       <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400">Default Rate</span>
                          <span className="text-lg font-black text-rose-600">3.2%</span>
                       </div>
                    </div>
                    <div className="mt-8 pt-8 border-t border-slate-50">
                       <p className="text-[10px] text-slate-400 font-medium leading-relaxed italic">
                          "Connecting African SMEs to share installment reputation data. Lower risk, higher sales."
                       </p>
                    </div>
                 </div>

                 <div className="lg:col-span-3 bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                       <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                          <Globe className="w-5 h-5 text-blue-600" />
                          Installment Identity Directory
                       </h4>
                       <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Search by phone number..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-blue-100 outline-none w-full md:w-64"
                          />
                       </div>
                    </div>
                    <div className="overflow-x-auto">
                       <table className="w-full text-left">
                          <thead>
                             <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                <th className="px-8 py-4 text-center">Score</th>
                                <th className="px-8 py-4">Identity</th>
                                <th className="px-8 py-4">Reliability</th>
                                <th className="px-8 py-4">Shared SMEs</th>
                                <th className="px-8 py-4">Completed</th>
                                <th className="px-8 py-4 text-right">Reputation</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                             {filteredProfiles.map((profile, idx) => (
                                <tr key={idx} className="hover:bg-slate-50 transition-all group">
                                   <td className="px-8 py-6">
                                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-base shadow-lg ${
                                         profile.reputation_score > 80 ? 'bg-emerald-500 shadow-emerald-100' :
                                         profile.reputation_score > 50 ? 'bg-amber-500 shadow-amber-100' : 'bg-rose-500 shadow-rose-100'
                                      }`}>
                                         {profile.reputation_score}
                                      </div>
                                   </td>
                                   <td className="px-8 py-6">
                                      <p className="text-sm font-black text-slate-900">{profile.phone}</p>
                                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Verified Identity</p>
                                   </td>
                                   <td className="px-8 py-6 text-sm font-black text-slate-700">
                                      {profile.reliability_rate}%
                                   </td>
                                   <td className="px-8 py-6">
                                      <div className="flex items-center gap-1.5">
                                         <Building2 className="w-3.5 h-3.5 text-slate-400" />
                                         <span className="text-sm font-bold text-slate-600">{profile.shared_merchants} Businesses</span>
                                      </div>
                                   </td>
                                   <td className="px-8 py-6">
                                      <div className="flex items-center gap-1.5">
                                         <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                         <span className="text-sm font-bold text-slate-600">{profile.plans_completed} Plans</span>
                                      </div>
                                   </td>
                                   <td className="px-8 py-6 text-right">
                                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                         profile.status === 'trusted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                         profile.status === 'observing' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                      }`}>
                                         {profile.status}
                                      </span>
                                   </td>
                                </tr>
                             ))}
                             {filteredProfiles.length === 0 && (
                                <tr>
                                   <td colSpan={6} className="px-8 py-20 text-center italic text-slate-400 text-sm font-bold">No identity records matching your search</td>
                                </tr>
                             )}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                    <TrendingUp className="w-8 h-8 text-blue-600 mb-6" />
                    <h5 className="text-lg font-black text-slate-900 mb-2">Build Portable Credit</h5>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                       Every installment payment on FlexiSplit strengthens a customer's global profile. Reliable payers unlock lower deposits across the entire SME network.
                    </p>
                 </div>
                 <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                    <Award className="w-8 h-8 text-emerald-500 mb-6" />
                    <h5 className="text-lg font-black text-slate-900 mb-2">Trust Badging</h5>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                       Identify "Super-Payers" instantly. Customers with 95%+ reliability rate are highlighted to merchants for premium loyalty offers.
                    </p>
                 </div>
                 <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
                    <ShieldCheck className="w-8 h-8 text-indigo-500 mb-6" />
                    <h5 className="text-lg font-black text-slate-900 mb-2">Decentralized Security</h5>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">
                       Reputation data is encrypted and shared only through SME-verified nodes. Identity is tied to the mobile wallet key, ensuring immutable history.
                    </p>
                 </div>
              </div>
           </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-6">
            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
               <h4 className="text-xl font-black text-slate-900 flex items-center gap-3">
                 <Building2 className="w-6 h-6 text-blue-600" />
                 SME Profile
               </h4>
               <div className="space-y-4">
                 <div>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Business Brand</label>
                   <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 shadow-inner" />
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Automation Support Email</label>
                   <input type="email" defaultValue="finance@abcelectronics.co.ke" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700 shadow-inner" />
                 </div>
               </div>
               <button className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-xl">
                 <Save className="w-5 h-5" /> UPDATE DEFAULTS
               </button>
            </div>

            <div className="bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 space-y-8">
               <h4 className="text-xl font-black text-slate-900 flex items-center gap-3">
                 <Zap className="w-6 h-6 text-indigo-600" />
                 Trigger Defaults
               </h4>
               <div className="space-y-4">
                 <div className="p-5 bg-indigo-50 border border-indigo-100 rounded-[32px] flex items-center justify-between">
                    <div>
                      <p className="text-sm font-black text-indigo-900 uppercase">PayHero Automation</p>
                      <p className="text-[10px] text-indigo-600 font-bold italic">Recurring STK Enabled</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-sm">
                      <Zap className="w-6 h-6" />
                    </div>
                 </div>
                 <div>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Reputation Feed</label>
                   <div className="flex items-center gap-2">
                      <input type="checkbox" defaultChecked className="w-5 h-5 rounded-lg border-slate-200 text-blue-600" />
                      <span className="text-sm font-bold text-slate-600 tracking-tight">Participate in Global SME Identity Pool</span>
                   </div>
                   <p className="text-[9px] text-slate-400 mt-2 italic font-medium leading-relaxed">By enabling this, you share anonymized installment reliability data to help build the African Credit Reputation Layer.</p>
                 </div>
               </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
