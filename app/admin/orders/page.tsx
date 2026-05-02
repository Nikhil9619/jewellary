"use client";
import { useState, useEffect } from "react";

const Sk = ({className=""}:{className?:string}) => <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`}/>;

const TABS = ["All","Pending","Paid","Shipped","Delivered","Cancelled"] as const;
type Tab = typeof TABS[number];

interface Order {
  id:string; customer:string; phone:string; items:{name:string;qty:number;price:number}[];
  address:string; amount:number; status:string; method:string; date:string;
}

const MOCK: Order[] = [
  { id:"JEW1746101",customer:"Priya Sharma",  phone:"9876543210",items:[{name:"Kundan Earrings",qty:1,price:399},{name:"Temple Jhumka",qty:1,price:299}],address:"12, MG Road, Pune, MH — 411001",amount:698, status:"paid",      method:"UPI",   date:"30 Apr 2024" },
  { id:"JEW1746098",customer:"Ananya Roy",    phone:"9988776655",items:[{name:"Gold Layered Chain",qty:1,price:549}],                                          address:"45, Park St, Kolkata, WB — 700016",amount:549, status:"shipped",   method:"Card",  date:"29 Apr 2024" },
  { id:"JEW1746095",customer:"Meera Kapoor",  phone:"9811223344",items:[{name:"Pearl Studs",qty:2,price:398},{name:"Boho Anklet",qty:1,price:249}],            address:"7, Lajpat Nagar, Delhi — 110024",  amount:647, status:"delivered", method:"UPI",   date:"28 Apr 2024" },
  { id:"JEW1746091",customer:"Divya Lal",     phone:"9922334455",items:[{name:"Temple Jhumka",qty:1,price:299}],                                               address:"3, Anna Nagar, Chennai, TN — 600040",amount:299, status:"pending",   method:"COD",   date:"28 Apr 2024" },
  { id:"JEW1746088",customer:"Sneha Mishra",  phone:"9900112233",items:[{name:"Oxidised Bangle",qty:2,price:698}],                                             address:"22, FC Road, Pune, MH — 411004",   amount:698, status:"cancelled", method:"Card",  date:"27 Apr 2024" },
];

const STATUS_FLOW = ["pending","paid","shipped","delivered"] as const;
const BADGE: Record<string,string> = {
  pending:"bg-amber-100 text-amber-700", paid:"bg-blue-100 text-blue-700",
  shipped:"bg-purple-100 text-purple-700", delivered:"bg-emerald-100 text-emerald-700", cancelled:"bg-red-100 text-red-600",
};

export default function OrdersPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<Tab>("All");
  const [selected, setSelected] = useState<Order|null>(null);
  const [updatingId, setUpdatingId] = useState<string|null>(null);

  useEffect(() => { const t = setTimeout(() => { setOrders(MOCK); setLoading(false); }, 800); return () => clearTimeout(t); }, []);

  const filtered = tab==="All" ? orders : orders.filter(o=>o.status===tab.toLowerCase());

  const nextStatus = (s:string) => {
    const i = STATUS_FLOW.indexOf(s as typeof STATUS_FLOW[number]);
    return i>=0 && i<STATUS_FLOW.length-1 ? STATUS_FLOW[i+1] : null;
  };

  const updateStatus = (id:string, status:string) => {
    setUpdatingId(id);
    setTimeout(() => {
      setOrders(os=>os.map(o=>o.id===id?{...o,status}:o));
      if (selected?.id===id) setSelected(s=>s?{...s,status}:null);
      setUpdatingId(null);
    }, 600);
  };

  const printInvoice = (o: Order) => {
    const w = window.open("","_blank")!;
    w.document.write(`<html><head><title>Invoice ${o.id}</title><style>body{font-family:sans-serif;padding:32px;max-width:600px;margin:auto}h1{color:#2C2C2A}table{width:100%;border-collapse:collapse}td,th{border:1px solid #eee;padding:8px;font-size:13px}@media print{button{display:none}}</style></head><body>
      <h1>Jewelova — Invoice</h1>
      <p><b>Order:</b> ${o.id} &nbsp; <b>Date:</b> ${o.date}</p>
      <p><b>Customer:</b> ${o.customer} &nbsp; <b>Phone:</b> ${o.phone}</p>
      <p><b>Address:</b> ${o.address}</p>
      <p><b>Payment:</b> ${o.method}</p>
      <table><tr><th>Item</th><th>Qty</th><th>Price</th></tr>
      ${o.items.map(i=>`<tr><td>${i.name}</td><td>${i.qty}</td><td>₹${i.price}</td></tr>`).join("")}
      <tr><td colspan="2"><b>Total</b></td><td><b>₹${o.amount}</b></td></tr></table>
      <p style="margin-top:24px;font-size:12px;color:#888">Thank you for shopping at Jewelova!</p>
      <button onclick="window.print()">🖨️ Print</button></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-bold text-[#2C2C2A]">Orders</h2><p className="text-xs text-[#888780] mt-0.5">{orders.length} total orders</p></div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {TABS.map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${tab===t?"bg-[#2C2C2A] text-white":"bg-white border border-gray-200 text-[#888780] hover:border-gray-400"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* List */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-gray-50">
                <tr>{["Order ID","Customer","Amount","Status","Date",""].map(h=>(
                  <th key={h} className="text-left text-xs text-[#888780] font-semibold px-4 py-3">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {loading ? Array(5).fill(0).map((_,i)=>(
                  <tr key={i}>{Array(6).fill(0).map((_,j)=><td key={j} className="px-4 py-3"><Sk className="h-4 w-16"/></td>)}</tr>
                )) : filtered.map(o=>(
                  <tr key={o.id} onClick={()=>setSelected(o)}
                    className={`cursor-pointer hover:bg-gray-50 transition-colors ${selected?.id===o.id?"bg-rose-50":""}`}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#2C2C2A]">{o.id}</td>
                    <td className="px-4 py-3 text-[#2C2C2A] text-xs">{o.customer}</td>
                    <td className="px-4 py-3 font-semibold text-[#2C2C2A]">₹{o.amount}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${BADGE[o.status]}`}>{o.status}</span></td>
                    <td className="px-4 py-3 text-[#888780] text-xs">{o.date}</td>
                    <td className="px-4 py-3 text-[#D4537E] text-xs font-medium">→</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length===0 && <div className="py-10 text-center text-[#888780] text-sm">No {tab.toLowerCase()} orders.</div>}
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="lg:w-80 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-xs font-bold text-[#2C2C2A]">{selected.id}</p>
                <p className="text-xs text-[#888780] mt-0.5">{selected.date}</p>
              </div>
              <button onClick={()=>setSelected(null)} className="text-[#888780] hover:text-[#2C2C2A] text-lg">✕</button>
            </div>

            <div className="text-sm space-y-1.5">
              <p><span className="text-[#888780]">Customer:</span> <span className="font-medium text-[#2C2C2A]">{selected.customer}</span></p>
              <p><span className="text-[#888780]">Phone:</span> <span className="text-[#2C2C2A]">{selected.phone}</span></p>
              <p><span className="text-[#888780]">Payment:</span> <span className="text-[#2C2C2A]">{selected.method}</span></p>
              <p><span className="text-[#888780]">Address:</span> <span className="text-[#2C2C2A] text-xs leading-relaxed">{selected.address}</span></p>
            </div>

            <div className="border-t border-gray-50 pt-3 space-y-2">
              <p className="text-xs font-semibold text-[#888780] uppercase tracking-wider">Items</p>
              {selected.items.map((item,i)=>(
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-[#2C2C2A]">{item.name} × {item.qty}</span>
                  <span className="font-semibold text-[#2C2C2A]">₹{item.price}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm font-bold text-[#2C2C2A] pt-1 border-t border-gray-50">
                <span>Total</span><span>₹{selected.amount}</span>
              </div>
            </div>

            {/* Status update */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#888780] uppercase tracking-wider">Status</p>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${BADGE[selected.status]}`}>{selected.status}</span>
                {nextStatus(selected.status) && (
                  <button onClick={()=>updateStatus(selected.id,nextStatus(selected.status)!)} disabled={updatingId===selected.id}
                    className="text-xs bg-[#2C2C2A] text-white px-3 py-1 rounded-full hover:bg-[#3d3d3a] transition-colors disabled:opacity-50 capitalize">
                    {updatingId===selected.id?"…":`→ ${nextStatus(selected.status)}`}
                  </button>
                )}
              </div>
            </div>

            <button onClick={()=>printInvoice(selected)}
              className="w-full py-2.5 rounded-xl border-2 border-gray-200 text-sm font-medium text-[#2C2C2A] hover:border-[#D4537E] hover:text-[#D4537E] transition-colors">
              🖨️ Download Invoice
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
