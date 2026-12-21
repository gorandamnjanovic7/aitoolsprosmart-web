// POČETAK FAJLA: src/V8PayoneerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  Zap, Clock, CheckCircle, Send, DollarSign, User,
  ShieldAlert, Mail, FileText, FileCheck2, Landmark
} from 'lucide-react';
import {
  openV10DocumentPrint,
  openV10TaxAccountingInvoice,
  detectOrderLicenseTier
} from './dodatno/V10LicenseEngine';

const PayoneerRowActions = ({ req, onUpdateStatus, usdRate = 106.5 }) => {
  const [tier, setTier] = useState(() => detectOrderLicenseTier(req));
  const isSettled = req.status === 'paid' || req.isPaid === true;

  const normalizedOrder = {
    ...req,
    method: 'Payoneer B2B Wire / Receiving Account',
    isPaid: isSettled
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <div className="inline-flex items-center rounded-lg bg-black border border-white/15 p-0.5">
          <button
            type="button"
            onClick={() => setTier('standard')}
            className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
              tier === 'standard' ? 'bg-sky-400 text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            STD
          </button>
          <button
            type="button"
            onClick={() => setTier('enterprise')}
            className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
              tier === 'enterprise' ? 'bg-amber-400 text-black' : 'text-gray-400 hover:text-white'
            }`}
          >
            ENT
          </button>
          <button
            type="button"
            onClick={() => setTier('buyout')}
            className={`px-2 py-1 rounded text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
              tier === 'buyout' ? 'bg-fuchsia-400 text-black' : 'text-gray-400 hover:text-white'
            }`}
            title="Exclusive Market Buyout ($1,290)"
          >
            BUYOUT
          </button>
        </div>

        {req.status === 'pending' && (
          <button
            type="button"
            onClick={() => onUpdateStatus(req.id, 'invoice_sent')}
            className="bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/50 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
          >
            Mark Sent
          </button>
        )}

        {(req.status === 'pending' || req.status === 'invoice_sent') && (
          <button
            type="button"
            onClick={() => onUpdateStatus(req.id, 'paid')}
            className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/50 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
          >
            <Zap size={11} /> Mark Paid
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-1.5">
        {!isSettled ? (
          <>
            <button
              type="button"
              onClick={() =>
                openV10DocumentPrint({
                  orderData: normalizedOrder,
                  tierOverride: tier,
                  withInvoice: false,
                  paymentOverride: 'proforma'
                })
              }
              className="bg-zinc-900 hover:bg-zinc-800 text-amber-300 border border-amber-500/40 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer"
            >
              <FileText size={11} /> Specimen
            </button>

            <button
              type="button"
              onClick={() =>
                openV10DocumentPrint({
                  orderData: normalizedOrder,
                  tierOverride: tier,
                  withInvoice: true,
                  paymentOverride: 'proforma'
                })
              }
              className="bg-orange-600 hover:bg-orange-500 text-black px-3.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer"
            >
              <Send size={11} /> Pro-Forma PDF
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                openV10DocumentPrint({
                  orderData: normalizedOrder,
                  tierOverride: tier,
                  withInvoice: false,
                  paymentOverride: 'paid'
                })
              }
              className="bg-zinc-900 hover:bg-sky-400 text-sky-300 hover:text-black border border-sky-400/40 px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer"
            >
              <FileText size={11} /> Client Lic.
            </button>

            <button
              type="button"
              onClick={() =>
                openV10DocumentPrint({
                  orderData: normalizedOrder,
                  tierOverride: tier,
                  withInvoice: true,
                  paymentOverride: 'paid'
                })
              }
              className="bg-amber-500 hover:bg-amber-400 text-black px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all cursor-pointer"
            >
              <FileCheck2 size={12} /> Client Inv+Lic
            </button>

            <button
              type="button"
              onClick={() =>
                openV10TaxAccountingInvoice({
                  orderData: normalizedOrder,
                  usdToRsdRate: usdRate
                })
              }
              className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 transition-all shadow-[0_0_12px_rgba(16,185,129,0.35)] cursor-pointer"
              title="Štampaj dvojezični SRB/ENG račun sa USD i RSD iznosom za Poresku / knjigovođu"
            >
              <Landmark size={11} /> SRB Poreska Faktura
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const V8PayoneerDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usdRate, setUsdRate] = useState(() => {
    if (typeof window !== 'undefined') {
      return Number(localStorage.getItem('v10_nbs_usd_rate')) || 106.5;
    }
    return 106.5;
  });

  useEffect(() => {
    const q = query(collection(db, 'v8_payoneer_requests'), orderBy('requestDate', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));
      setRequests(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateStatus = async (id, newStatus) => {
    try {
      const requestRef = doc(db, 'v8_payoneer_requests', id);
      const updatePayload =
        newStatus === 'paid'
          ? { status: 'paid', isPaid: true, paidAt: serverTimestamp() }
          : { status: newStatus };
      await updateDoc(requestRef, updatePayload);

      if (newStatus === 'paid') {
        const matchedReq = requests.find((r) => r.id === id);
        const buyerEmail = String(matchedReq?.clientEmail || matchedReq?.email || '').trim().toLowerCase();
        if (buyerEmail && Array.isArray(matchedReq?.selectedProjects) && matchedReq.selectedProjects.length > 0) {
          await setDoc(
            doc(db, 'checkout_requests', buyerEmail),
            { status: 'paid', isPaid: true, paidAt: serverTimestamp() },
            { merge: true }
          );
        }
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Greška pri ažuriranju statusa!');
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date)) return 'N/A';
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'invoice_sent': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'paid': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="bg-[#050505] text-white font-sans pb-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-widest text-white flex items-center gap-3">
              <ShieldAlert className="text-orange-500 w-8 h-8" />
              Payoneer <span className="text-orange-500">B2B Command Center</span>
            </h1>
            <p className="text-gray-400 text-xs mt-1.5 font-bold uppercase tracking-widest">
              Pro-Forma Quotes, Client Licensing &amp; SRB Poreska Faktura (USD/RSD)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-[#0a0a0a] border border-emerald-500/35 rounded-xl px-4 py-2.5">
              <label className="block text-[9px] text-emerald-400 font-black uppercase tracking-widest">
                Srednji kurs USD (RSD)
              </label>
              <input
                type="number"
                step="0.01"
                value={usdRate}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setUsdRate(v);
                  localStorage.setItem('v10_nbs_usd_rate', String(v));
                }}
                className="w-24 bg-transparent text-white font-black text-base outline-none"
              />
            </div>

            <div className="bg-[#0a0a0a] border border-white/10 rounded-xl px-5 py-2.5 text-center">
              <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Total</div>
              <div className="text-xl font-black text-white">{requests.length}</div>
            </div>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          {loading ? (
            <div className="p-10 text-center text-orange-500 font-black uppercase tracking-widest animate-pulse">
              Loading Secure Data...
            </div>
          ) : requests.length === 0 ? (
            <div className="p-10 text-center text-gray-500 font-bold uppercase tracking-widest">
              No Payoneer B2B requests found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-[11px] text-gray-400 font-black uppercase tracking-widest">
                    <th className="p-5">Client / Company</th>
                    <th className="p-5">Package / Price</th>
                    <th className="p-5">Requested</th>
                    <th className="p-5">Status</th>
                    <th className="p-5 text-right">Client License &amp; SRB Tax Faktura</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {requests.map((req) => (
                    <tr key={req.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-5">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 mt-0.5 shrink-0">
                            <User size={18} />
                          </div>
                          <div>
                            <div className="font-bold text-white text-sm">
                              {req.company ? `${req.company} (${req.firstName || ''} ${req.lastName || ''})` : `${req.firstName || ''} ${req.lastName || ''}`}
                            </div>
                            <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                              <Mail size={12} /> {req.clientEmail}
                            </div>
                            {req.country && <div className="text-[10px] text-gray-500 uppercase font-bold mt-0.5">{req.country}</div>}
                          </div>
                        </div>
                      </td>

                      <td className="p-5">
                        <div className="font-black text-xs text-gray-200 uppercase tracking-wide max-w-xs">
                          {req.productName}
                        </div>
                        <div className="text-orange-500 font-black flex items-center gap-0.5 mt-1 text-base">
                          <DollarSign size={15} /> {req.price}
                        </div>
                      </td>

                      <td className="p-5 text-xs text-gray-400 font-bold uppercase">
                        {formatDate(req.requestDate || req.timestamp)}
                      </td>

                      <td className="p-5">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusStyle(req.status)}`}>
                          {req.status === 'pending' && <Clock size={12} />}
                          {req.status === 'invoice_sent' && <Send size={12} />}
                          {req.status === 'paid' && <CheckCircle size={12} />}
                          {(req.status || 'pending').replace('_', ' ')}
                        </span>
                      </td>

                      <td className="p-5 text-right">
                        <PayoneerRowActions req={req} onUpdateStatus={updateStatus} usdRate={usdRate} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default V8PayoneerDashboard;
// KRAJ FAJLA: src/V8PayoneerDashboard.jsx