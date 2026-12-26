import type { Metadata } from "next";
import Link from "next/link";
import { ContactButton } from "@/components/public/PublicContactProvider.jsx";
import { publicCatalog } from "@/lib/products/catalog";
import CatalogBrowser from "@/components/public/products/CatalogBrowser.jsx";
import { prisma } from "@/server/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Productos | Software empresarial y datos",
  description: "Explora el ecosistema de productos de Dyxersoft para relaciones, ventas, finanzas, datos y operaciones.",
  alternates: { canonical: "/products" },
  openGraph: { title: "Productos | Dyxersoft", description: "Productos especializados para ventas, relaciones, finanzas, datos y operaciones empresariales.", url: "/products" }
};

export default async function ProductsPage() {
  const managedProducts = await prisma.catalogProduct.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }).catch(() => null);
  const products = publicCatalog(managedProducts);
  return <main id="main-content" className="dx-products dxp-catalog-page">
    <section className="dxp-catalog-hero"><div className="dxp-shell">
      <span className="dxp-eyebrow">Catálogo de productos</span><h1>Software empresarial conectado.</h1><p className="dxp-lede">Selecciona la solución que se adapta a tu organización. Cada producto conserva su propia identidad visual, disponibilidad y capacidades.</p>
      <div className="dxp-actions"><ContactButton>Ayúdame a elegir</ContactButton><Link href="/" className="dxp-btn outline">Volver al inicio</Link></div>
    </div></section>
    <section id="catalogo" className="dxp-section"><div className="dxp-shell">
      <div className="dxp-section-head"><div><span className="dxp-eyebrow">Nuestros productos</span><h2>Un producto para cada desafío.</h2><p>Explora el ecosistema empresarial. Selecciona un producto para descubrir su identidad y lo que puede aportar a tu negocio.</p></div></div>
      <CatalogBrowser products={products}/>
    </div></section>
    <section className="dxp-cta"><div className="dxp-shell dxp-cta-grid"><div><h2>¿No sabes por dónde comenzar?</h2><p>Conversemos sobre los desafíos de tu empresa.</p></div><ContactButton>Hablar con DyxerSoft</ContactButton></div></section>
  </main>;
}
