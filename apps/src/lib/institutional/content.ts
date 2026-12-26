import { z } from "zod";

export const imageKeys=["pigim","analytics","automation","software","ai","cloud"] as const;
export const solutionIcons=["↗","◎","▥"] as const;
export const sectionKeys=["solutions","services","process","experiences"] as const;
export type SectionKey=typeof sectionKeys[number];
const text=(max:number)=>z.string().trim().min(1).max(max);
const slug=z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const item=z.object({id:slug,title:text(140),description:text(500),enabled:z.boolean()}).strict();
const heading=z.object({enabled:z.boolean(),eyebrow:text(80),title:text(180),description:text(500)}).strict();
const items=<T extends z.ZodTypeAny>(schema:T)=>z.array(schema).max(24).superRefine((value,ctx)=>{
  const ids=value.map(v=>v.id);
  if(new Set(ids).size!==ids.length)ctx.addIssue({code:z.ZodIssueCode.custom,message:"Los elementos deben tener identificadores únicos."});
});
export const institutionalSchema=z.object({
  solutions:heading.extend({items:items(item.extend({icon:z.enum(solutionIcons),productSlug:slug}))}),
  services:heading.extend({image:z.enum(imageKeys),items:items(item)}),
  process:heading.extend({items:items(item)}),
  experiences:heading.extend({items:items(item.extend({image:z.enum(imageKeys),target:z.enum(["product","services"]),productSlug:slug.optional()})).superRefine((values,ctx)=>values.forEach((v,index)=>{if(v.target==="product"&&!v.productSlug)ctx.addIssue({code:z.ZodIssueCode.custom,path:[index,"productSlug"],message:"Selecciona el producto."})})),sectors:z.array(text(100)).max(24)})
}).strict();
export type InstitutionalContent=z.infer<typeof institutionalSchema>;
export type InstitutionalRecord={content:InstitutionalContent;revision:number;updatedAt:string|null};

const entry=(id:string,title:string,description:string)=>({id,title,description,enabled:true});
const section=(eyebrow:string,title:string,description:string)=>({eyebrow,title,description,enabled:true});
export const institutionalDefaults:InstitutionalContent={
  solutions:{...section("Soluciones empresariales","¿Qué necesitas resolver hoy?","Elige un punto de partida según tus objetivos, no tu conocimiento técnico."),items:[
    {...entry("ventas","Quiero vender mejor","Gestiona ventas digitales y relaciones comerciales."),icon:"↗",productSlug:"dyxersales"},
    {...entry("operacion","Quiero controlar mi operación","Centraliza incidencias, inventario y tareas."),icon:"◎",productSlug:"pigim"},
    {...entry("datos","Quiero aprovechar mis datos","Integra información y mejora las decisiones."),icon:"▥",productSlug:"dyxerflow"},
  ]},
  services:{...section("Software a medida","Tu operación es única. Tu solución también.","Diseñamos y desarrollamos tecnología adaptada a los procesos, usuarios y datos de tu organización."),image:"software",items:[
    entry("desarrollo-saas","Desarrollo SaaS","Desarrolla plataformas web escalables y alineadas a tu negocio."),
    entry("dashboards-ejecutivos","Dashboards ejecutivos","Visualiza indicadores y facilita las decisiones ejecutivas."),
    entry("ingenieria-datos","Ingeniería de datos","Integra, transforma y organiza datos empresariales."),
    entry("automatizacion","Automatización","Simplifica tareas repetitivas y conecta flujos de trabajo."),
    entry("inteligencia-artificial","Inteligencia artificial","Aplica modelos de IA a clasificación, predicción y soporte."),
    entry("modernizacion-segura","Modernización segura","Moderniza sistemas existentes con continuidad operativa."),
  ]},
  process:{...section("Cómo trabajamos","De tu idea a una solución que funciona.","Un proceso claro y un equipo que te acompaña en cada etapa."),items:[
    entry("diagnostico","Diagnóstico","Entendemos tus procesos, problemas y objetivos."),
    entry("diseno","Diseño","Definimos la experiencia, flujos y solución técnica."),
    entry("desarrollo","Desarrollo iterativo","Construimos por etapas y validamos juntos."),
    entry("despliegue","Despliegue y soporte","Acompañamos tu operación y su evolución."),
  ]},
  experiences:{...section("Experiencias y capacidades","Conoce lo que podemos construir.","Software, datos y automatización para los desafíos de tu operación."),items:[
    {...entry("pigim-tour","PIGIM · Tour de producto","Explora una plataforma de gestión de incidencias."),image:"pigim",target:"product",productSlug:"pigim"},
    {...entry("dashboards","Dashboards ejecutivos","Información para monitorear indicadores y decisiones."),image:"analytics",target:"services"},
    {...entry("flujos","Flujos de trabajo inteligentes","Automatización de tareas y seguimiento de procesos."),image:"automation",target:"services"},
    {...entry("aplicaciones","Aplicaciones empresariales","Software adaptado al flujo real de tu negocio."),image:"software",target:"services"},
    {...entry("asistencia","Análisis y asistencia inteligente","IA aplicada a clasificación, análisis y soporte."),image:"ai",target:"services"},
    {...entry("cloud","Cloud y seguridad","Infraestructura, permisos e integraciones empresariales."),image:"cloud",target:"services"},
  ],sectors:["Telecomunicaciones","Servicios financieros","Cooperativas","Retail","Empresas de servicios","Soporte y operaciones"]},
};
export const saveInstitutionalSchema=z.object({body:z.object({revision:z.number().int().min(0),content:institutionalSchema}).strict()});
export function visibleInstitutional(content:InstitutionalContent):InstitutionalContent{
  return {...content,solutions:{...content.solutions,items:content.solutions.items.filter(i=>i.enabled)},services:{...content.services,items:content.services.items.filter(i=>i.enabled)},process:{...content.process,items:content.process.items.filter(i=>i.enabled)},experiences:{...content.experiences,items:content.experiences.items.filter(i=>i.enabled)}};
}
