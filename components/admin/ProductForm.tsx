"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";

const CATEGORIES = ["Earrings","Necklaces","Rings","Bangles","Bracelets","Anklets"];

interface FormData {
  name:string; description:string; category:string; price:string; mrp:string;
  material:string; weight:string; stock:string; featured:boolean; active:boolean;
  images?: string[];
}

interface ProductFormProps {
  initialData?: Partial<FormData>;
  productId?: string;
  mode: "new"|"edit";
}

const EMPTY: FormData = { name:"",description:"",category:"Earrings",price:"",mrp:"",material:"",weight:"",stock:"",featured:false,active:true };

export default function ProductForm({ initialData, productId, mode }: ProductFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormData>({ ...EMPTY, ...initialData });
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData,string>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof FormData, v: string|boolean) => {
    setForm(f => ({...f,[k]:v}));
    setErrors(e => ({...e,[k]:undefined}));
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim())          e.name="Product name is required.";
    if (!form.price)                e.price="Price is required.";
    if (!form.mrp)                  e.mrp="MRP is required.";
    if (form.price && form.mrp && Number(form.price)>=Number(form.mrp)) e.price="Price must be less than MRP.";
    if (!form.stock)                e.stock="Stock quantity is required.";
    setErrors(e);
    return Object.keys(e).length===0;
  };

  const handleFiles = async (files: FileList|null) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (data.success) {
          setImages(imgs => [...imgs, data.url]);
        }
      } catch (e) {
        console.error("Upload failed", e);
      }
    }
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    
    const payload = {
      name: form.name,
      description: form.description,
      price: Math.round(Number(form.price) * 100),
      mrp: Math.round(Number(form.mrp) * 100),
      category: form.category,
      material: form.material,
      weight_grams: form.weight ? parseInt(form.weight) : null,
      stock: parseInt(form.stock),
      is_featured: form.featured ? 1 : 0,
      is_active: form.active ? 1 : 0,
      images: images
    };

    try {
      const url = mode === "new" ? "/api/products" : `/api/products/${productId}`;
      const method = mode === "new" ? "POST" : "PATCH";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.success) {
        toast.error("Error saving: " + data.error);
      } else {
        toast.success(mode === "new" ? "Product created!" : "Product updated!");
        router.push("/admin/products");
      }
    } catch (e) {
      toast.error("Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const inp = "w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-[#2C2C2A] placeholder-gray-300 focus:outline-none focus:border-[#D4537E] transition-colors";
  const err = (k: keyof FormData) => errors[k] ? <p className="text-xs text-red-500 mt-1">{errors[k]}</p> : null;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#2C2C2A]">{mode==="new"?"Add New Product":"Edit Product"}</h2>
          {productId && <p className="text-xs text-[#888780] mt-0.5">ID: {productId}</p>}
        </div>
        <button onClick={()=>router.push("/admin/products")} className="text-sm text-[#888780] hover:text-[#2C2C2A] transition-colors">Cancel</button>
      </div>

      {/* Image upload */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <p className="text-sm font-semibold text-[#2C2C2A] mb-3">Product Images</p>
        <div
          onDragOver={e=>{e.preventDefault();setDragging(true);}}
          onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);handleFiles(e.dataTransfer.files);}}
          onClick={()=>fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${dragging?"border-[#D4537E] bg-rose-50":"border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}
        >
          <p className="text-3xl mb-2">📸</p>
          <p className="text-sm font-medium text-[#2C2C2A]">Drag & drop images here</p>
          <p className="text-xs text-[#888780] mt-1">or click to browse · PNG, JPG up to 5MB</p>
          <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={e=>handleFiles(e.target.files)}/>
        </div>
        {images.length>0 && (
          <div className="flex gap-3 mt-3 flex-wrap">
            {images.map((src,i)=>(
              <div key={i} className="relative group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-20 h-20 object-cover rounded-xl border border-gray-100"/>
                <button onClick={()=>setImages(imgs=>imgs.filter((_,j)=>j!==i))}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Core fields */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
        <p className="text-sm font-semibold text-[#2C2C2A]">Product Details</p>

        <div>
          <label className="text-xs font-medium text-[#888780] mb-1 block">Product Name *</label>
          <input className={inp} placeholder="e.g. Kundan Temple Drop Earrings" value={form.name} onChange={e=>set("name",e.target.value)}/>
          {err("name")}
        </div>

        <div>
          <label className="text-xs font-medium text-[#888780] mb-1 block">Description</label>
          <textarea className={`${inp} resize-none h-24`} placeholder="Describe the product…" value={form.description} onChange={e=>set("description",e.target.value)}/>
        </div>

        <div>
          <label className="text-xs font-medium text-[#888780] mb-1 block">Category *</label>
          <select className={inp} value={form.category} onChange={e=>set("category",e.target.value)}>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-[#888780] mb-1 block">Sale Price (₹) *</label>
            <input className={inp} type="number" placeholder="399" value={form.price} onChange={e=>set("price",e.target.value)}/>
            {err("price")}
          </div>
          <div>
            <label className="text-xs font-medium text-[#888780] mb-1 block">MRP (₹) *</label>
            <input className={inp} type="number" placeholder="799" value={form.mrp} onChange={e=>set("mrp",e.target.value)}/>
            {err("mrp")}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-medium text-[#888780] mb-1 block">Material</label>
            <input className={inp} placeholder="Brass + Gold" value={form.material} onChange={e=>set("material",e.target.value)}/>
          </div>
          <div>
            <label className="text-xs font-medium text-[#888780] mb-1 block">Weight</label>
            <input className={inp} placeholder="12g" value={form.weight} onChange={e=>set("weight",e.target.value)}/>
          </div>
          <div>
            <label className="text-xs font-medium text-[#888780] mb-1 block">Stock Qty *</label>
            <input className={inp} type="number" placeholder="0" value={form.stock} onChange={e=>set("stock",e.target.value)}/>
            {err("stock")}
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
        <p className="text-sm font-semibold text-[#2C2C2A] mb-2">Settings</p>
        {([
          { k:"featured" as const, label:"Featured Product", sub:"Show on homepage trending section" },
          { k:"active"   as const, label:"Active / Visible",  sub:"Product is visible to shoppers" },
        ]).map(t=>(
          <div key={t.k} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#2C2C2A]">{t.label}</p>
              <p className="text-xs text-[#888780]">{t.sub}</p>
            </div>
            <button onClick={()=>set(t.k, !form[t.k])}
              className={`relative w-11 h-6 rounded-full transition-colors ${form[t.k]?"bg-emerald-500":"bg-gray-200"}`}>
              <span className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all"
                style={{left: form[t.k]?"calc(100% - 18px)":"4px"}}/>
            </button>
          </div>
        ))}
      </div>

      {/* Save */}
      <div className="flex gap-3">
        <button onClick={()=>router.push("/admin/products")} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-semibold text-[#888780] hover:border-gray-400 transition-colors">Cancel</button>
        <button onClick={handleSave} disabled={saving}
          className="flex-1 py-3 rounded-xl bg-[#D4537E] text-white font-bold text-sm hover:bg-[#B8426A] active:scale-95 transition-all disabled:opacity-60 shadow-md">
          {saving?"Saving…":mode==="new"?"Add Product":"Save Changes"}
        </button>
      </div>
    </div>
  );
}
