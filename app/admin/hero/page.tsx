import { redirect } from 'next/navigation';
import { productQueries, settingQueries } from '@/lib/queries';
import db from '@/lib/db';
import Link from 'next/link';
import fs from 'node:fs/promises';
import path from 'node:path';

export default async function HeroAdminPage({ searchParams }: { searchParams: { success?: string } }) {
  const products = productQueries.getAll();
  const heroImageSetting = settingQueries.get('hero_campaign_image');
  const currentHeroImage = heroImageSetting?.value || "https://images.unsplash.com/photo-1599643478514-4a4204561845?q=80&w=2000";

  async function updateHero(formData: FormData) {
    'use server';
    
    // 1. Handle File Upload (Campaign Background)
    const heroFile = formData.get('heroFile') as File | null;
    let campaignImageUrl = formData.get('imageUrl') as string;

    if (heroFile && heroFile.size > 0) {
      const bytes = await heroFile.arrayBuffer();
      const buffer = Buffer.from(bytes);

      // Ensure upload directory exists
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      try {
        await fs.access(uploadDir);
      } catch {
        await fs.mkdir(uploadDir, { recursive: true });
      }

      // Save file
      const fileName = `hero-campaign-${Date.now()}-${heroFile.name.replace(/\s+/g, '-')}`;
      const filePath = path.join(uploadDir, fileName);
      await fs.writeFile(filePath, buffer);
      
      campaignImageUrl = `/uploads/${fileName}`;
    }

    // 2. Update Database
    if (campaignImageUrl) {
      settingQueries.set('hero_campaign_image', campaignImageUrl);
    }

    // 3. Update Featured Products
    const featuredIds = formData.getAll('featured') as string[];
    db.prepare('UPDATE products SET is_featured = 0').run();
    if (featuredIds.length > 0) {
      const stmt = db.prepare('UPDATE products SET is_featured = 1 WHERE id = ?');
      featuredIds.forEach(id => stmt.run(Number(id)));
    }

    redirect('/admin/hero?success=1');
  }

  return (
    <div className="p-8 max-w-4xl mx-auto font-[family-name:var(--font-roboto)]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black text-[#1A1A1A] tracking-tight">Hero Designer</h1>
          <p className="text-sm text-gray-500">Customize your homepage campaign and featured sets.</p>
        </div>
        <Link href="/admin/dashboard" className="px-4 py-2 rounded-full border border-gray-200 text-xs font-bold uppercase tracking-widest hover:bg-gray-50 transition-all">
          Dashboard
        </Link>
      </div>

      {searchParams.success && (
        <div className="mb-8 p-4 bg-green-50 border border-green-100 text-green-700 rounded-xl text-sm font-medium animate-pulse">
          ✓ Hero section updated successfully! Your changes are live.
        </div>
      )}

      <form action={updateHero} className="space-y-10">
        
        {/* SECTION 1: CAMPAIGN IMAGE */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#7B1C2E] text-white flex items-center justify-center text-sm font-black">01</span>
            Main Campaign Image
          </h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#7B1C2E] mb-3">Upload New Image</label>
                <div className="relative group">
                  <input 
                    name="heroFile"
                    type="file" 
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="w-full h-32 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center group-hover:border-[#7B1C2E] group-hover:bg-[#7B1C2E]/5 transition-all">
                     <span className="text-2xl mb-2">📸</span>
                     <span className="text-xs font-bold text-gray-400 group-hover:text-[#7B1C2E]">Click to upload from computer</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3">OR USE EXTERNAL URL</label>
                <input 
                  name="imageUrl"
                  type="text" 
                  defaultValue={currentHeroImage.startsWith('http') ? currentHeroImage : ''}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-transparent focus:bg-white focus:border-[#7B1C2E] outline-none transition-all text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Current Preview</label>
              <div className="aspect-[4/3] relative rounded-3xl overflow-hidden bg-gray-100 border border-gray-200 shadow-inner">
                 <img src={currentHeroImage} alt="Preview" className="w-full h-full object-cover" />
                 <div className="absolute top-4 right-4 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[10px] text-white font-black uppercase tracking-widest">
                   Active Image
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: FEATURED PRODUCTS */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-6 flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-[#7B1C2E] text-white flex items-center justify-center text-sm font-black">02</span>
            Featured Products
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-4 no-scrollbar">
            {products.map(product => (
              <label 
                key={product.id}
                className={`group flex items-center p-4 rounded-2xl border-2 cursor-pointer transition-all ${product.is_featured ? 'border-[#7B1C2E] bg-[#7B1C2E]/5 shadow-md' : 'border-gray-50 hover:border-gray-200'}`}
              >
                <div className="relative">
                  <input 
                    type="checkbox" 
                    name="featured" 
                    value={product.id} 
                    defaultChecked={product.is_featured === 1}
                    className="w-6 h-6 rounded-lg text-[#7B1C2E] focus:ring-[#7B1C2E] border-gray-200"
                  />
                </div>
                <div className="ml-5 flex items-center gap-4 flex-1">
                   <div className="w-14 h-14 rounded-xl bg-white shadow-sm flex items-center justify-center overflow-hidden border border-gray-100">
                     {product.images?.[0] && <img src={product.images[0].image_url} alt="" className="w-full h-full object-contain p-1" />}
                   </div>
                   <div className="flex flex-col">
                      <span className="text-[14px] font-black text-[#1A1A1A] line-clamp-1 group-hover:text-[#7B1C2E] transition-colors">{product.name}</span>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{product.category_name}</span>
                      <span className="text-[12px] text-[#7B1C2E] font-bold mt-1">₹{(product.price / 100).toLocaleString('en-IN')}</span>
                   </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="sticky bottom-8 bg-white/80 backdrop-blur-xl p-6 rounded-[32px] border border-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex items-center justify-between">
           <div className="flex flex-col">
             <span className="text-sm font-black text-[#1A1A1A]">Ready to go?</span>
             <span className="text-xs text-gray-500">Your changes will be live instantly.</span>
           </div>
           <button 
             type="submit"
             className="px-12 py-5 bg-[#7B1C2E] text-white rounded-full text-sm font-black tracking-[0.2em] uppercase hover:bg-[#C9A96E] hover:scale-105 transition-all shadow-2xl shadow-[#7B1C2E]/40"
           >
             Save Changes
           </button>
        </div>

      </form>
    </div>
  );
}
