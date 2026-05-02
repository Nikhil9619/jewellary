"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useCartStore } from "@/lib/cartStore";

type Step = 1 | 2 | 3;
type PayMethod = "upi" | "card" | "cod" | "emi";
interface Addr { name:string;phone:string;pincode:string;city:string;state:string;line1:string;line2:string;landmark:string; }
const EMPTY: Addr = {name:"",phone:"",pincode:"",city:"",state:"",line1:"",line2:"",landmark:""};

function StepBar({ step }: { step: Step }) {
  const labels = ["Delivery","Payment","Review"];
  return (
    <div className="flex items-center mb-8">
      {labels.map((l,i) => {
        const n=(i+1) as Step; const done=step>n; const active=step===n;
        return (
          <div key={l} className="flex items-center flex-1 last:flex-none">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${done?"bg-emerald-500 text-white":active?"bg-[#2C2C2A] text-white":"bg-gray-200 text-gray-400"}`}>{done?"✓":n}</div>
            <span className={`ml-2 text-sm font-medium ${active?"text-[#2C2C2A]":"text-[#888780]"}`}>{l}</span>
            {i<2 && <div className={`flex-1 h-0.5 mx-3 rounded ${step>n?"bg-emerald-400":"bg-gray-200"}`}/>}
          </div>
        );
      })}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, coupon, clearCart } = useCartStore();
  const [step, setStep] = useState<Step>(1);
  const [addr, setAddr] = useState<Addr>(EMPTY);
  const [fetching, setFetching] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("upi");
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const subtotal = items.reduce((s,i)=>s+i.price*i.qty,0);
  const delivery = subtotal>=499?0:49;
  const codCharge = payMethod==="cod"?30:0;
  const discount = coupon?.discount??0;
  const total = Math.max(0, subtotal+delivery+codCharge-discount);

  useEffect(() => {
    if (addr.pincode.length!==6) return;
    setFetching(true);
    fetch(`https://api.postalpincode.in/pincode/${addr.pincode}`)
      .then(r=>r.json())
      .then(d=>{ const po=d?.[0]?.PostOffice?.[0]; if(po) setAddr(a=>({...a,city:po.District,state:po.State})); })
      .catch(()=>{})
      .finally(()=>setFetching(false));
  },[addr.pincode]);

  const set = (k:keyof Addr,v:string) => setAddr(a=>({...a,[k]:v}));

  const validateStep1 = () => {
    if (!addr.name.trim()){setErr("Full name is required.");return false;}
    if (!/^\d{10}$/.test(addr.phone)){setErr("Enter a valid 10-digit phone.");return false;}
    if (addr.pincode.length!==6){setErr("Enter a valid 6-digit pincode.");return false;}
    if (!addr.line1.trim()){setErr("Address line 1 is required.");return false;}
    setErr("");return true;
  };

  const handlePlaceOrder = async () => {
    if (payMethod==="cod") {
      const id=`JEW${Date.now()}`; clearCart();
      router.push(`/order-success/${id}?method=cod&total=${total}`); return;
    }
    setLoading(true); setErr("");
    try {
      const res = await fetch("/api/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({amount:total})});
      const data = await res.json();
      if (!data.order_id){setErr("Failed to create order.");setLoading(false);return;}
      const rzp = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID??"rzp_test_placeholder",
        amount:data.amount, currency:data.currency, name:"Jewelova",
        order_id:data.order_id,
        prefill:{name:addr.name,contact:addr.phone},
        theme:{color:"#D4537E"},
        handler: async(resp)=>{
          const id=`JEW${Date.now()}`;
          await fetch("/api/verify-payment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...resp,orderId:id,cartItems:items,amount:total})});
          clearCart(); router.push(`/order-success/${id}?method=online&total=${total}`);
        },
        modal:{ondismiss:()=>setLoading(false)},
      });
      rzp.open();
    } catch { setErr("Something went wrong."); setLoading(false); }
  };

  if (items.length===0) return (
    <div className="min-h-screen bg-[#F9F7F4] flex flex-col items-center justify-center gap-4">
      <p className="text-5xl">🛒</p>
      <p className="font-semibold text-[#2C2C2A]">Your cart is empty.</p>
      <Link href="/" className="px-6 py-2.5 rounded-full bg-[#2C2C2A] text-white text-sm font-semibold">Go shopping →</Link>
    </div>
  );

  const inp = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#D4537E] transition-colors";
  const radio = (v:PayMethod,icon:string,title:string,sub:string, extra?:React.ReactNode) => (
    <label key={v} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-colors ${payMethod===v?"border-[#D4537E] bg-rose-50":"border-gray-200 hover:border-gray-300"}`}>
      <input type="radio" name="pay" value={v} checked={payMethod===v} onChange={()=>setPayMethod(v)} className="mt-0.5"/>
      <div className="flex-1">
        <p className="text-sm font-semibold text-[#2C2C2A]">{icon} {title}</p>
        <p className="text-xs text-[#888780]">{sub}</p>
        {extra}
      </div>
    </label>
  );

  return (
    <div className="min-h-screen bg-[#F9F7F4]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload"/>
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-full bg-[#8B1D2C] flex items-center justify-center text-white text-base font-serif italic shadow-sm group-hover:scale-105 transition-transform">
              K
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg font-bold text-[#2C2C2A] tracking-tight">Kanchan <span className="text-[#8B1D2C]">Jewels</span></span>
              <span className="text-[7px] uppercase tracking-[0.2em] text-[#888780] font-semibold mt-0.5">Imitation Jewellery</span>
            </div>
          </Link>
          <span className="text-xs text-[#888780] font-medium hidden sm:block">Secure Checkout 🔒</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6">
          <StepBar step={step}/>

          {/* STEP 1 — Address */}
          {step===1 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-[#2C2C2A] mb-2">Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-[#888780] mb-1 block">Full name *</label><input className={inp} placeholder="Priya Sharma" value={addr.name} onChange={e=>set("name",e.target.value)}/></div>
                <div><label className="text-xs font-medium text-[#888780] mb-1 block">Phone *</label><input className={inp} placeholder="9876543210" type="tel" value={addr.phone} onChange={e=>set("phone",e.target.value)}/></div>
              </div>
              <div><label className="text-xs font-medium text-[#888780] mb-1 block">Pincode *</label>
                <div className="relative"><input className={inp} placeholder="110001" type="number" value={addr.pincode} onChange={e=>set("pincode",e.target.value.slice(0,6))}/>{fetching&&<span className="absolute right-3 top-3 text-xs text-[#888780]">Fetching…</span>}</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-[#888780] mb-1 block">City</label><input className={`${inp} bg-gray-50`} placeholder="Auto-filled" value={addr.city} onChange={e=>set("city",e.target.value)}/></div>
                <div><label className="text-xs font-medium text-[#888780] mb-1 block">State</label><input className={`${inp} bg-gray-50`} placeholder="Auto-filled" value={addr.state} onChange={e=>set("state",e.target.value)}/></div>
              </div>
              <div><label className="text-xs font-medium text-[#888780] mb-1 block">Address line 1 *</label><input className={inp} placeholder="House no., Street name" value={addr.line1} onChange={e=>set("line1",e.target.value)}/></div>
              <div><label className="text-xs font-medium text-[#888780] mb-1 block">Address line 2</label><input className={inp} placeholder="Apartment, Block, Colony" value={addr.line2} onChange={e=>set("line2",e.target.value)}/></div>
              <div><label className="text-xs font-medium text-[#888780] mb-1 block">Landmark (optional)</label><input className={inp} placeholder="Near metro / school…" value={addr.landmark} onChange={e=>set("landmark",e.target.value)}/></div>
              {err && <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
              <button id="btn-step1-next" onClick={()=>{if(validateStep1())setStep(2);}} className="w-full py-3.5 rounded-xl bg-[#2C2C2A] text-white font-bold text-sm hover:bg-[#3d3d3a] active:scale-95 transition-all">Continue to Payment →</button>
            </div>
          )}

          {/* STEP 2 — Payment */}
          {step===2 && (
            <div className="space-y-3">
              <h2 className="font-semibold text-[#2C2C2A] mb-2">Payment Method</h2>
              {radio("upi","📲","UPI","Google Pay, PhonePe, Paytm & more",
                payMethod==="upi"?<input value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="yourname@upi" className="mt-2 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#D4537E]"/>:null)}
              {radio("card","💳","Credit / Debit Card","Visa, Mastercard, RuPay — secured by Razorpay")}
              {radio("cod","💰","Cash on Delivery","+₹30 handling charge applies")}
              {total>1000&&radio("emi","📅","EMI","No-cost EMI options available at checkout")}
              <div className="flex gap-3 pt-2">
                <button onClick={()=>setStep(1)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-semibold text-[#888780] hover:border-gray-400 transition-colors">← Back</button>
                <button id="btn-step2-next" onClick={()=>setStep(3)} className="flex-1 py-3 rounded-xl bg-[#2C2C2A] text-white font-bold text-sm hover:bg-[#3d3d3a] active:scale-95 transition-all">Review Order →</button>
              </div>
            </div>
          )}

          {/* STEP 3 — Review */}
          {step===3 && (
            <div className="space-y-4">
              <h2 className="font-semibold text-[#2C2C2A] mb-2">Review & Place Order</h2>
              <div className="bg-gray-50 rounded-xl p-4 text-sm">
                <div className="flex justify-between mb-1"><p className="font-semibold text-[#2C2C2A]">📍 Delivery Address</p><button onClick={()=>setStep(1)} className="text-xs text-[#D4537E] font-medium">Edit</button></div>
                <p className="text-[#888780]">{addr.name} · {addr.phone}</p>
                <p className="text-[#888780]">{addr.line1}{addr.line2&&`, ${addr.line2}`}, {addr.city}, {addr.state} — {addr.pincode}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-sm">
                <div className="flex justify-between mb-1"><p className="font-semibold text-[#2C2C2A]">💳 Payment</p><button onClick={()=>setStep(2)} className="text-xs text-[#D4537E] font-medium">Edit</button></div>
                <p className="text-[#888780]">{payMethod==="upi"?`UPI${upiId?` · ${upiId}`:""}`:{card:"Credit/Debit Card",cod:"Cash on Delivery (+₹30)",emi:"EMI"}[payMethod]}</p>
              </div>
              <div className="space-y-2">
                {items.map(item=>(
                  <div key={`${item.id}-${item.variant}`} className="flex items-center gap-3 text-xs">
                    <div className={`${item.bg} w-9 h-9 rounded-lg flex items-center justify-center text-xl`}>{item.emoji}</div>
                    <p className="flex-1 text-[#2C2C2A] line-clamp-1">{item.name} × {item.qty}</p>
                    <p className="font-semibold text-[#2C2C2A]">₹{item.price*item.qty}</p>
                  </div>
                ))}
              </div>
              {err&&<p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{err}</p>}
              <div className="flex gap-3 pt-2">
                <button onClick={()=>setStep(2)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-semibold text-[#888780] hover:border-gray-400 transition-colors">← Back</button>
                <button id="btn-place-order" onClick={handlePlaceOrder} disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-[#D4537E] text-white font-bold text-sm hover:bg-[#B8426A] active:scale-95 transition-all disabled:opacity-60 shadow-lg">
                  {loading?"Processing…":`Place Order · ₹${total}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right summary */}
        <div className="hidden lg:block">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-20">
            <h3 className="font-semibold text-[#2C2C2A] mb-4 text-sm">Order Summary</h3>
            <div className="space-y-2 text-xs text-[#888780] pb-4 border-b border-gray-50">
              <div className="flex justify-between"><span>Subtotal</span><span className="text-[#2C2C2A] font-medium">₹{subtotal}</span></div>
              <div className="flex justify-between"><span>Delivery</span>{delivery===0?<span className="text-emerald-600 font-medium">FREE</span>:<span>₹{delivery}</span>}</div>
              {codCharge>0&&<div className="flex justify-between text-amber-600"><span>COD charge</span><span>₹{codCharge}</span></div>}
              {discount>0&&<div className="flex justify-between text-emerald-600"><span>Coupon</span><span>−₹{discount}</span></div>}
            </div>
            <div className="flex justify-between text-sm font-bold text-[#2C2C2A] pt-3"><span>Total</span><span>₹{total}</span></div>
            <p className="text-[10px] text-[#888780] mt-4 text-center">🔒 SSL encrypted · Safe checkout</p>
          </div>
        </div>
      </div>
    </div>
  );
}
