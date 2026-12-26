"use client";
import { useEffect,useState,type ComponentType,type ComponentPropsWithoutRef } from "react";
import { ArrowDown,ArrowUp,Plus,RefreshCw,Save,Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getStoredSession } from "@/features/auth/auth-service";
import { listPublicProducts,type CatalogProduct } from "@/features/products/product-service";
import { apiRequest } from "@/lib/api-client";
import { institutionalSchema,imageKeys,sectionKeys,solutionIcons,type InstitutionalContent,type InstitutionalRecord,type SectionKey } from "@/lib/institutional/content";
import { Button as UiButton } from "@/components/ui/button";
import { Input as UiInput } from "@/components/ui/input";
import { Textarea as UiTextarea } from "@/components/ui/textarea";

const Button=UiButton as ComponentType<ComponentPropsWithoutRef<"button">&{variant?:"default"|"outline";size?:"default"|"icon"}>;
const Input=UiInput as ComponentType<ComponentPropsWithoutRef<"input">>;
const Textarea=UiTextarea as ComponentType<ComponentPropsWithoutRef<"textarea">>;

const names:Record<SectionKey,string>={solutions:"Soluciones",services:"Servicios",process:"Cómo trabajamos",experiences:"Experiencias"};
const images:Record<typeof imageKeys[number],string>={pigim:"PIGIM",analytics:"Analítica",automation:"Automatización",software:"Software",ai:"Inteligencia artificial",cloud:"Cloud y seguridad"};
type EditableItem={id:string;title:string;description:string;enabled:boolean;icon?:typeof solutionIcons[number];productSlug?:string;image?:typeof imageKeys[number];target?:"product"|"services"};
const field="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
const token=()=>getStoredSession()?.token||null;

export function InstitutionalContentManager(){
  const [record,setRecord]=useState<InstitutionalRecord|null>(null);
  const [active,setActive]=useState<SectionKey>("solutions");
  const [products,setProducts]=useState<CatalogProduct[]>([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [dirty,setDirty]=useState(false);
  const [error,setError]=useState("");
  const [canManage,setCanManage]=useState(false);
  const load=async()=>{
    setLoading(true);setError("");
    try{const result=await apiRequest<InstitutionalRecord>("/institutional",{token:token()});setRecord(result);setDirty(false)}
    catch(e){setError(e instanceof Error?e.message:"No se pudo cargar el contenido.")}
    finally{setLoading(false)}
  };
  useEffect(()=>{setCanManage(getStoredSession()?.user.permissions.includes("institutional:manage")??false);void load();listPublicProducts().then(setProducts).catch(()=>{})},[]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=""};
    window.addEventListener("beforeunload",warn); return()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  if(loading&&!record)return <p className="p-6 text-muted-foreground" role="status">Cargando contenido institucional…</p>;
  if(!record)return <section className="rounded-lg border bg-card p-6"><h1 className="text-xl font-bold">Contenido institucional</h1><p role="alert" className="my-4 text-destructive">{error}</p><Button onClick={load}>Reintentar</Button></section>;
  const section=record.content[active];
  const editSection=(patch:Record<string,unknown>)=>{
    setRecord(current=>current?{...current,content:{...current.content,[active]:{...current.content[active],...patch}} as InstitutionalContent}:current);setDirty(true);
  };
  const list=section.items as EditableItem[];
  const changeItem=(index:number,patch:Partial<EditableItem>)=>editSection({items:list.map((item,i)=>i===index?{...item,...patch}:item)});
  const move=(i:number,offset:number)=>{const next=[...list];const dest=i+offset;if(dest>=0&&dest<next.length){[next[i],next[dest]]=[next[dest],next[i]];editSection({items:next})}};
  const add=()=>{
    const id="item-"+crypto.randomUUID().replaceAll("-","").slice(0,16);
    const item:EditableItem={id,title:"Nuevo elemento",description:"Describe esta opción.",enabled:false};
    if(active==="solutions"){item.icon="↗";item.productSlug=products[0]?.slug||"dyxersales"}
    if(active==="experiences"){item.image="software";item.target="services"}
    editSection({items:[...list,item]});
  };
  const save=async()=>{
    if(!dirty||!canManage||saving)return;
    const checked=institutionalSchema.safeParse({...record.content,experiences:{...record.content.experiences,sectors:record.content.experiences.sectors.map(s=>s.trim()).filter(Boolean)}});
    if(!checked.success){setError(checked.error.issues.map(i=>i.path.join(".")+": "+i.message).join(" · "));return}
    setSaving(true);setError("");
    try{const result=await apiRequest<InstitutionalRecord>("/institutional",{method:"PUT",token:token(),body:{content:checked.data,revision:record.revision}});setRecord(result);setDirty(false);toast.success("Contenido publicado correctamente.")}
    catch(e){setError(e instanceof Error?e.message:"No se pudo publicar.")}
    finally{setSaving(false)}
  };
  const productSelect=(value:string|undefined,onChange:(value:string)=>void)=><select className={field} value={value||""} onChange={e=>onChange(e.target.value)}><option value="">Seleccionar producto</option>{value&&!products.some(p=>p.slug===value)&&<option value={value}>{value} (no disponible)</option>}{products.map(p=><option key={p.slug} value={p.slug}>{p.name}</option>)}</select>;
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-bold">Contenido institucional</h1><p className="mt-1 text-sm text-muted-foreground">Administra las secciones de la página principal. Los cambios se publican al guardar.</p>{record.updatedAt&&<p className="mt-1 text-xs text-muted-foreground">Última publicación: {new Date(record.updatedAt).toLocaleString("es-BO")}</p>}</div><div className="flex gap-2"><Button variant="outline" disabled={saving||loading} onClick={()=>{if(!dirty||window.confirm("¿Descartar los cambios sin guardar?"))void load()}}><RefreshCw size={16} className="mr-2"/>Recargar</Button><Button disabled={!dirty||!canManage||saving} onClick={save}><Save size={16} className="mr-2"/>{saving?"Publicando…":"Guardar y publicar"}</Button></div></header>
    {error&&<div role="alert" className="rounded border border-destructive/40 bg-destructive/10 p-3 text-sm">{error}</div>}
    {!canManage&&<p className="text-sm text-muted-foreground">Tienes permiso de consulta, pero no de publicación.</p>}
    {dirty&&<p className="text-sm text-muted-foreground" role="status">Cambios sin publicar</p>}
    <div className="flex flex-wrap gap-2" role="group" aria-label="Sección institucional">{sectionKeys.map(key=><Button key={key} variant={active===key?"default":"outline"} aria-pressed={active===key} onClick={()=>setActive(key)}>{names[key]}</Button>)}</div>
    <fieldset disabled={!canManage||saving} className="space-y-4">
      <section className="space-y-4 rounded-xl border bg-card p-5"><label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={section.enabled} onChange={e=>editSection({enabled:e.target.checked})}/> Mostrar sección en la página pública</label>
        <div className="grid gap-4 md:grid-cols-2"><label className="space-y-1 text-sm font-medium">Etiqueta<Input value={section.eyebrow} onChange={e=>editSection({eyebrow:e.target.value})} maxLength={80}/></label><label className="space-y-1 text-sm font-medium">Título<Input value={section.title} onChange={e=>editSection({title:e.target.value})} maxLength={180}/></label></div>
        <label className="block space-y-1 text-sm font-medium">Descripción<Textarea value={section.description} onChange={e=>editSection({description:e.target.value})} maxLength={500}/></label>
        {active==="services"&&<label className="block space-y-1 text-sm font-medium">Imagen institucional<select className={field} value={record.content.services.image} onChange={e=>editSection({image:e.target.value})}>{imageKeys.map(k=><option key={k} value={k}>{images[k]}</option>)}</select></label>}
      </section>
      <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Elementos</h2><Button variant="outline" onClick={add} disabled={list.length>=24}><Plus size={16} className="mr-2"/>Añadir elemento</Button></div>
      {list.map((item,i)=><article key={item.id} className="space-y-3 rounded-lg border bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={item.enabled} onChange={e=>changeItem(i,{enabled:e.target.checked})}/> Visible</label><div className="flex gap-1"><Button size="icon" variant="outline" aria-label="Subir elemento" disabled={i===0} onClick={()=>move(i,-1)}><ArrowUp size={16}/></Button><Button size="icon" variant="outline" aria-label="Bajar elemento" disabled={i===list.length-1} onClick={()=>move(i,1)}><ArrowDown size={16}/></Button><Button size="icon" variant="outline" aria-label="Eliminar elemento" onClick={()=>{if(window.confirm("¿Quitar este elemento de la sección? El cambio se aplica al publicar."))editSection({items:list.filter((_,j)=>j!==i)})}}><Trash2 size={16}/></Button></div></div>
        <label className="block space-y-1 text-sm font-medium">Título<Input value={item.title} onChange={e=>changeItem(i,{title:e.target.value})} maxLength={140}/></label>
        <label className="block space-y-1 text-sm font-medium">Descripción<Textarea rows={2} value={item.description} onChange={e=>changeItem(i,{description:e.target.value})} maxLength={500}/></label>
        {active==="solutions"&&<div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm font-medium">Icono<select className={field} value={item.icon} onChange={e=>changeItem(i,{icon:e.target.value as EditableItem["icon"]})}>{solutionIcons.map(icon=><option key={icon}>{icon}</option>)}</select></label><label className="space-y-1 text-sm font-medium">Producto de destino{productSelect(item.productSlug,productSlug=>changeItem(i,{productSlug}))}</label></div>}
        {active==="experiences"&&<div className="grid gap-3 sm:grid-cols-2"><label className="space-y-1 text-sm font-medium">Imagen<select className={field} value={item.image} onChange={e=>changeItem(i,{image:e.target.value as EditableItem["image"]})}>{imageKeys.map(k=><option key={k} value={k}>{images[k]}</option>)}</select></label><label className="space-y-1 text-sm font-medium">Destino<select className={field} value={item.target} onChange={e=>changeItem(i,{target:e.target.value as EditableItem["target"],productSlug:e.target.value==="product"?(item.productSlug||products[0]?.slug||"dyxersales"):undefined})}><option value="services">Servicios</option><option value="product">Producto</option></select></label>{item.target==="product"&&<label className="space-y-1 text-sm font-medium">Producto de destino{productSelect(item.productSlug,productSlug=>changeItem(i,{productSlug}))}</label>}</div>}
      </article>)}
      {active==="experiences"&&<section className="rounded-lg border bg-card p-4"><label className="block space-y-2 text-sm font-medium">Sectores (uno por línea)<Textarea rows={6} value={record.content.experiences.sectors.join("\n")} onChange={e=>editSection({sectors:e.target.value.split("\n")})}/></label></section>}
    </fieldset>
  </div>;
}
