"use client";
import { useState, useEffect } from "react";

const Sk = ({className=""}:{className?:string}) => <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`}/>;

interface Coupon { id:string;code:string;discount:number;minOrder:number;expiry:string;active:boolean;uses:number; }

const MOCK: Coupon[] = [
  { id:"1", code:"DIWALI20", discount:20, minOrder:499, expiry:"2024-11-01", active:true,  uses:142 },
  { id:"2", code:"SAVE50",   discount:50, minOrder:0,   expiry:"2024-12-31", active:true,  uses:89  },
  { id:"3", code:"FIRST10",  discount:10, minOrder:299, expiry:"2025-01-01", active:true,  uses:203 },
  { id:"4", code:"HOLI25",   discount:25, minOrder:599, expiry:"2024-03-31", active:false, uses:67  },
];

const EMPTY = { code:"", discount:"", minOrder:"", expiry:"", active:true };

export default function CouponsPage() {
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState("");

  useEffect(() => { const t = setTimeout(() => { setCoupons(MOCK); setLoading(false); }, 700); return () => clearTimeout(t); }, []);

  const toggleActive = (id: string) =>
    setCoupons(cs=>cs.map(c=>c.id===id?{...c,active:!c.active}:c));

  const handleCreate = async () => {
    if (!form.code.trim()) { setFormErr("Coupon code is required."); return; }
    if (!form.discount || Number(form.discount)<1 || Number(form.discount)>100) { setFormErr("Discount must be 1–100%."); return; }
    if (!form.expiry) { setFormErr("Expiry date is required."); return; }
    setFormErr(""); setSaving(true);
    await new Promise(r=>setTimeout(r,800));
    const newCoupon: Coupon = {
      id: String(Date.now()), code:form.code.toUpperCase(),
      discount:Number(form.discount), minOrder:Number(form.minOrder)||0,
      expiry:form.expiry, active:form.active, uses:0,
    };
    setCoupons(cs=>[newCoupon,...cs]);
    setSaving(false); setShowForm(false); setForm(EMPTY);
  };

  const inp = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#D4537E] transition-colors";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-[#2C2C2A]">Coupons</h2><p className="text-xs text-[#888780] mt-0.5">{coupons.length} coupons total</p></div>
        <button onClick={()=>setShowForm(v=>!v)}
          className="px-4 py-2 rounded-xl bg-[#D4537E] text-white text-sm font-semibold hover:bg-[#B8426A] transition-colors shadow-sm">
          {showForm?"Cancel":"+ Create Coupon"}
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
          <p className="font-semibold text-[#2C2C2A]">New Coupon</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#888780] mb-1 block">Coupon Code *</label>
              <input className={`${inp} uppercase tracking-widest`} placeholder="DIWALI20" value={form.code} onChange={e=>setForm(f=>({...f,code:e.target.value.toUpperCase()}))}/>
            </div>
            <div>
              <label className="text-xs font-medium text-[#888780] mb-1 block">Discount % *</label>
              <input className={inp} type="number" placeholder="20" min="1" max="100" value={form.discount} onChange={e=>setForm(f=>({...f,discount:e.target.value}))}/>
            </div>
            <div>
              <label className="text-xs font-medium text-[#888780] mb-1 block">Min Order (₹)</label>
              <input className={inp} type="number" placeholder="499" value={form.minOrder} onChange={e=>setForm(f=>({...f,minOrder:e.target.value}))}/>
            </div>
            <div>
              <label className="text-xs font-medium text-[#888780] mb-1 block">Expiry Date *</label>
              <input className={inp} type="date" value={form.expiry} onChange={e=>setForm(f=>({...f,expiry:e.target.value}))}/>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={()=>setForm(f=>({...f,active:!f.active}))}
              className={`relative w-11 h-6 rounded-full transition-colors ${form.active?"bg-emerald-500":"bg-gray-200"}`}>
              <span className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all" style={{left:form.active?"calc(100% - 18px)":"4px"}}/>
            </button>
            <span className="text-sm text-[#2C2C2A] font-medium">{form.active?"Active":"Inactive"}</span>
          </div>
          {formErr && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{formErr}</p>}
          <button onClick={handleCreate} disabled={saving}
            className="w-full py-3 rounded-xl bg-[#D4537E] text-white font-bold text-sm hover:bg-[#B8426A] active:scale-95 transition-all disabled:opacity-60">
            {saving?"Creating…":"Create Coupon"}
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>{["Code","Discount","Min Order","Expiry","Uses","Active",""].map(h=>(
                <th key={h} className="text-left text-xs text-[#888780] font-semibold px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? Array(4).fill(0).map((_,i)=>(
                <tr key={i}>{Array(7).fill(0).map((_,j)=><td key={j} className="px-4 py-3"><Sk className="h-4 w-16"/></td>)}</tr>
              )) : coupons.map(c=>{
                const expired = new Date(c.expiry) < new Date();
                return (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-[#2C2C2A] text-xs tracking-wider">{c.code}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">{c.discount}% off</span>
                    </td>
                    <td className="px-4 py-3 text-[#888780] text-xs">{c.minOrder>0?`₹${c.minOrder}+`:"No min"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${expired?"text-red-500":"text-[#2C2C2A]"}`}>
                        {new Date(c.expiry).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
                        {expired&&" (Expired)"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#888780] text-xs">{c.uses}</td>
                    <td className="px-4 py-3">
                      <button onClick={()=>toggleActive(c.id)}
                        className={`relative w-10 h-5 rounded-full transition-colors ${c.active?"bg-emerald-500":"bg-gray-200"}`}>
                        <span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all" style={{left:c.active?"calc(100% - 18px)":"2px"}}/>
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={()=>setCoupons(cs=>cs.filter(x=>x.id!==c.id))}
                        className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading&&coupons.length===0&&<div className="py-10 text-center text-sm text-[#888780]">No coupons yet. Create one above.</div>}
        </div>
      </div>
    </div>
  );
}
