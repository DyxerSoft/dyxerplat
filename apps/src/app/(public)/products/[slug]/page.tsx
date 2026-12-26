import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProduct, publicCatalog, products } from "@/lib/products/catalog";
import ProductPage from "@/components/public/products/ProductPage.jsx";
import { publicDemonstrations } from "@/lib/products/demonstrations";
import { prisma } from "@/server/prisma";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) {
    const managed = await prisma.catalogProduct.findFirst({ where: { slug, isActive: true }, select: { name: true, shortDescription: true } }).catch(() => null);
    return managed ? { title: `${managed.name} | Dyxersoft`, description: managed.shortDescription } : {};
  }
  const path = `/products/${product.slug}`;
  return {
    title: product.seo.title,
    description: product.seo.description,
    alternates: { canonical: path },
    openGraph: { title: `${product.seo.title} | Dyxersoft`, description: product.seo.description, url: path }
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const catalogProduct = getProduct(slug);
  const managed = await prisma.catalogProduct.findFirst({
    where: { slug },
    include: { plans: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } }
  }).catch(() => undefined);
  if (managed === null || managed?.isActive === false || (!catalogProduct && !managed)) notFound();
  const product = catalogProduct ? (managed ? {
    ...catalogProduct,
    name: managed.name,
    logoUrl: managed.logoMediaId ? `/api/v1/media/${managed.logoMediaId}` : null,
    status: managed.status as typeof catalogProduct.status,
    shortDescription: managed.shortDescription,
    description: managed.description,
    problem: managed.additionalInfo || catalogProduct.problem,
    seo: { title: `${managed.name} | Dyxersoft`, description: managed.shortDescription }
  } : { ...catalogProduct }) : {
    slug: managed!.slug,
    name: managed!.name,
    logoUrl: managed!.logoMediaId ? `/api/v1/media/${managed!.logoMediaId}` : null,
    platform: "Business Platform" as const,
    platformDescription: "Producto del catálogo Dyxersoft.",
    status: managed!.status,
    tagline: managed!.shortDescription,
    shortDescription: managed!.shortDescription,
    description: managed!.description,
    problem: managed!.additionalInfo || managed!.description,
    capabilities: managed!.plans.flatMap((plan) => plan.benefits),
    workflow: [],
    useCases: [],
    relatedProducts: [],
    seo: { title: managed!.name, description: managed!.shortDescription }
  };

  const relatedSlugs = products.filter(item=>item.platform===product.platform&&item.slug!==product.slug).map(item=>item.slug);
  const activeRelated = await prisma.catalogProduct.findMany({ where: { isActive: true, slug: { in: relatedSlugs } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }).catch(() => null);
  const relatedProducts = activeRelated ? publicCatalog(activeRelated) : publicCatalog(null).filter(item => relatedSlugs.includes(item.slug));
  const softwareApplication = "appUrl" in product && product.appUrl ? {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: product.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: product.appUrl,
    description: product.seo.description
  } : null;

  return (
    <>
      {softwareApplication && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareApplication) }} />}
      <ProductPage product={product} relatedProducts={relatedProducts} demonstration={publicDemonstrations(managed ?? null, slug)} configuredPlans={(managed?.plans ?? []) as Array<{ id: string; name: string; price: number; currency: string; benefits: string[]; additionalInfo: string | null }>} />
    </>
  );
}
