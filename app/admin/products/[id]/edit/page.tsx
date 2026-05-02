import ProductForm from "@/components/admin/ProductForm";
import { productQueries } from "@/lib/queries";
import { notFound } from "next/navigation";

interface Props { params: { id: string } }

export default async function EditProductPage({ params }: Props) {
  const p = productQueries.getById(Number(params.id));
  if (!p) notFound();

  const initialData = {
    name: p.name,
    description: p.description ?? "",
    category: p.category_name ?? "Earrings",
    price: (p.price / 100).toString(),
    mrp: (p.mrp / 100).toString(),
    material: p.material ?? "",
    weight: p.weight_grams?.toString() ?? "",
    stock: p.stock.toString(),
    featured: p.is_featured === 1,
    active: p.is_active === 1,
  };

  return <ProductForm mode="edit" productId={params.id} initialData={initialData} />;
}
