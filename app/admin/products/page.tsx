"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const Sk = ({className=""}:{className?:string}) => <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`}/>;

interface Product { id:number;name:string;category_name:string;price:number;mrp:number;stock:number;is_active:0|1; }

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [error,    setError]    = useState("");

  const load = useCallback(() => {
    setLoading(true);
    const q = search ? `?search=${encodeURIComponent(search)}` : "?all=1";
    fetch(`/api/products${q}`)
      .then(r=>r.json())
      .then(({ success, data, error: e }) => {
        if (success) setProducts(data); else setError(e);
      })
      .catch(()=>setError("Failed to load products"))
      .finally(()=>setLoading(false));
  }, [search]);

  useEffect(() => { const t = setTimeout(load, search ? 350 : 0); return ()=>clearTimeout(t); }, [load, search]);

  const toggleActive = async (p: Product) => {
    await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ is_active: p.is_active === 1 ? 0 : 1 }),
    });
    setProducts(ps=>ps.map(x=>x.id===p.id?{...x,is_active:x.is_active===1?0:1}:x));
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    setProducts(ps=>ps.filter(p=>p.id!==id));
  };

  const fmtPrice = (paise: number) => `₹${(paise/100).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#2C2C2A]">Products</h2>
          <p className="text-xs text-[#888780] mt-0.5">{loading?"Loading…":`${products.length} products`}</p>
        </div>
        <Link href="/admin/products/new"
          className="px-4 py-2 rounded-xl bg-[#D4537E] text-white text-sm font-semibold hover:bg-[#B8426A] transition-colors shadow-sm">
          + Add New
        </Link>
      </div>

      {error && <p className="text-xs text-red-600 bg-red-50 px-4 py-2 rounded-xl">⚠ {error}</p>}

      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
        </svg>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…"
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#D4537E] transition-colors"/>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50">
              <tr>{["Product","Category","Price","Stock","Active","Actions"].map(h=>(
                <th key={h} className="text-left text-xs text-[#888780] font-semibold px-4 py-3">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading
                ? Array(6).fill(0).map((_,i)=>(
                  <tr key={i}>{Array(6).fill(0).map((_,j)=><td key={j} className="px-4 py-3"><Sk className="h-4 w-20"/></td>)}</tr>
                ))
                : products.length===0
                  ? <tr><td colSpan={6} className="py-10 text-center text-sm text-[#888780]">No products found.</td></tr>
                  : products.map(p=>(
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-medium text-[#2C2C2A] text-xs leading-snug">{p.name}</span>
                      </td>
                      <td className="px-4 py-3 text-[#888780] text-xs">{p.category_name}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#2C2C2A]">{fmtPrice(p.price)}</span>
                        <span className="text-xs text-[#888780] line-through ml-1">{fmtPrice(p.mrp)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold ${p.stock===0?"text-red-500":p.stock<5?"text-amber-500":"text-emerald-600"}`}>
                          {p.stock===0?"Out of stock":p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={()=>toggleActive(p)}
                          className={`relative w-10 h-5 rounded-full transition-colors ${p.is_active===1?"bg-emerald-500":"bg-gray-200"}`}>
                          <span className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all"
                            style={{left:p.is_active===1?"calc(100% - 18px)":"2px"}}/>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/products/${p.id}/edit`} className="text-xs text-[#D4537E] font-medium hover:underline">Edit</Link>
                          <button onClick={()=>handleDelete(p.id)} className="text-xs text-red-400 font-medium hover:text-red-600 transition-colors">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
