import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { AppError } from "@/server/common/AppError";
import { institutionalDefaults, institutionalSchema, visibleInstitutional, type InstitutionalContent, type InstitutionalRecord } from "@/lib/institutional/content";

const key="website";
export async function getInstitutional():Promise<InstitutionalRecord>{
  const entry=await prisma.institutionalContent.findUnique({where:{key}});
  if(!entry)return {content:institutionalDefaults,revision:0,updatedAt:null};
  return {content:institutionalSchema.parse(entry.content),revision:entry.revision,updatedAt:entry.updatedAt.toISOString()};
}
export async function getPublicInstitutional():Promise<InstitutionalContent>{
  const entry=await getInstitutional();
  return visibleInstitutional(entry.content);
}
export async function saveInstitutional(content:InstitutionalContent,revision:number,actorId:string){
  const data={content:content as Prisma.InputJsonValue,updatedById:actorId};
  try{
    if(revision===0){
      await prisma.institutionalContent.create({data:{key,...data,revision:1}});
    } else {
      const updated=await prisma.institutionalContent.updateMany({where:{key,revision},data:{...data,revision:{increment:1}}});
      if(updated.count===0)throw new AppError("El contenido fue actualizado por otro usuario. Recarga antes de guardar.",409,"INSTITUTIONAL_CONFLICT");
    }
  }catch(error){
    if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")throw new AppError("El contenido fue actualizado por otro usuario. Recarga antes de guardar.",409,"INSTITUTIONAL_CONFLICT");
    throw error;
  }
  return getInstitutional();
}
