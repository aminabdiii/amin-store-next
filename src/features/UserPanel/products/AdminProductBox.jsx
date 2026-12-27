import { productPath } from "../../../routing/paths";
import { FiEdit2 } from "react-icons/fi";
import Link from "next/link";
import { useState } from "react";
import EditProductModal from "./EditProductModal";
import ProductImage from "../../../ui/ProductImage";
export default function AdminProductBox({ product }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Link
        href={productPath(product.id)}
        className="flex grow flex-col gap-3 text-sm font-semibold hover:underline"
      >
        <ProductImage src={product.images?.[0]?.url} className="product-shot w-full" />
        <span dir="auto">{product.title}</span>
      </Link>
      <button type="button" className="action secondary" onClick={() => setEditing(true)}>
        <FiEdit2 />
        Edit
      </button>
      {editing && <EditProductModal isOpenEditModal={product.id} onClose={() => setEditing(false)} />}
    </div>
  );
}
