import { PublicContactProvider } from "@/components/public/PublicContactProvider.jsx";
import { getPublicInstitutional } from "@/server/modules/institutional/institutional.service";
import { institutionalDefaults, visibleInstitutional } from "@/lib/institutional/content";
import { publicCatalog } from "@/lib/products/catalog";
import { prisma } from "@/server/prisma";

export const dynamic = "force-dynamic";

export default async function PublicLayout({children}:Readonly<{children:React.ReactNode}>){
  const [institutional, managed] = await Promise.all([
    getPublicInstitutional().catch(error=>{console.error("Institutional content unavailable",error);return visibleInstitutional(institutionalDefaults)}),
    prisma.catalogProduct.findMany({where:{isActive:true},orderBy:[{sortOrder:"asc"},{name:"asc"}]}).catch(()=>null)
  ]);
  return <PublicContactProvider institutional={institutional} products={publicCatalog(managed)}>{children}</PublicContactProvider>;
}
