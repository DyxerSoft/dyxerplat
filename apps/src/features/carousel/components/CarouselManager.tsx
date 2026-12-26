"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Images, Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import { getStoredSession } from "@/features/auth/auth-service";
import { listPublicProducts, type CatalogProduct } from "@/features/products/product-service";
import {
  carouselImageUrl, carouselMimeTypes, MAX_CAROUSEL_BATCH_BYTES, MAX_CAROUSEL_IMAGE_BYTES, MAX_CAROUSEL_SLIDES,
  saveCarouselSchema, type CarouselDraftSlide, type CarouselImageUpload, type CarouselRecord, type CarouselAdminRecord,
} from "@/lib/carousel/content";

const field = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
const outline = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring";
const primary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring";
const iconButton = outline + " !min-h-9 w-9 !p-0";
const sessionToken = () => getStoredSession()?.token ?? null;
const bytes = (base64: string) => Math.floor(base64.length * 3 / 4) - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0);

function readImage(file: File): Promise<CarouselImageUpload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen. Intenta nuevamente."));
    reader.onload = () => {
      if (typeof reader.result !== "string") return reject(new Error("No se pudo leer la imagen."));
      resolve({ fileName: file.name, mimeType: file.type as CarouselImageUpload["mimeType"], dataBase64: reader.result.split(",")[1] ?? "" });
    };
    reader.readAsDataURL(file);
  });
}

function preview(slide: CarouselDraftSlide) {
  return slide.upload ? `data:${slide.upload.mimeType};base64,${slide.upload.dataBase64}` : slide.image ? carouselImageUrl(slide.image) : null;
}

export function CarouselManager() {
  const [record, setRecord] = useState<CarouselRecord | null>(null);
  const [slides, setSlides] = useState<CarouselDraftSlide[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reading, setReading] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [canManage, setCanManage] = useState(false);
  const [error, setError] = useState("");
  const [productError, setProductError] = useState(false);
  const readSequence = useRef(new Map<string, number>());

  async function load() {
    setLoading(true); setError(""); setProductError(false);
    const [config, catalog] = await Promise.allSettled([
      apiRequest<CarouselAdminRecord>("/carousel", { token: sessionToken() }),
      listPublicProducts(),
    ]);
    if (config.status === "fulfilled") {
      setRecord(config.value); setSlides(config.value.slides); setCanManage(config.value.canManage); setDirty(false);
    } else {
      setRecord(null); setSlides([]); setCanManage(false); setDirty(false);
      setError(config.reason instanceof Error ? config.reason.message : "No se pudo cargar el carrusel.");
    }
    if (catalog.status === "fulfilled") setProducts(catalog.value);
    else setProductError(true);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(id: string, patch: Partial<CarouselDraftSlide>) {
    setSlides(previous => previous.map(slide => slide.id === id ? { ...slide, ...patch } : slide));
    setDirty(true);
  }

  function add() {
    if (slides.length >= MAX_CAROUSEL_SLIDES) return;
    setSlides(previous => [...previous, { id: "slide-" + crypto.randomUUID().replaceAll("-", ""), image: null, productSlug: null, enabled: true }]);
    setDirty(true);
  }

  function move(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= slides.length) return;
    const reordered = [...slides];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setSlides(reordered); setDirty(true);
  }

  async function chooseImage(id: string, file?: File) {
    if (!file) return;
    setError("");
    if (!carouselMimeTypes.some(mime => mime === file.type)) {
      setError("Selecciona una imagen JPG, PNG o WebP."); return;
    }
    if (!file.size || file.size > MAX_CAROUSEL_IMAGE_BYTES) {
      setError("La imagen debe pesar como máximo 1,5 MB."); return;
    }
    const sequence = (readSequence.current.get(id) ?? 0) + 1;
    readSequence.current.set(id, sequence);
    setReading(count => count + 1);
    try {
      const upload = await readImage(file);
      // Decode the browser preview before accepting a potentially corrupt image.
      const previewImage = new window.Image();
      previewImage.src = `data:${upload.mimeType};base64,${upload.dataBase64}`;
      await previewImage.decode();
      if (readSequence.current.get(id) === sequence) change(id, { upload });
    } catch (err) {
      setError(err instanceof Error && err.name !== "EncodingError" ? err.message : "No se pudo abrir la imagen. Selecciona un archivo JPG, PNG o WebP válido.");
    } finally {
      setReading(count => count - 1);
    }
  }

  async function save() {
    if (!record || !canManage || !dirty || saving || reading || loading) return;
    setError("");
    if (slides.reduce((total, slide) => total + (slide.upload ? bytes(slide.upload.dataBase64) : 0), 0) > MAX_CAROUSEL_BATCH_BYTES) {
      setError("Las imágenes nuevas superan 3 MB en total. Reemplaza algunas por archivos más livianos o publica en grupos."); return;
    }
    const parsed = saveCarouselSchema.safeParse({ body: { revision: record.revision, slides } });
    if (!parsed.success) {
      const missing = slides.findIndex(slide => !slide.image && !slide.upload);
      setError(missing >= 0 ? `Selecciona una imagen para la diapositiva ${missing + 1}.` : parsed.error.issues.map(issue => issue.message).join(" · ")); return;
    }
    setSaving(true);
    try {
      const result = await apiRequest<CarouselAdminRecord>("/carousel", { method: "PUT", token: sessionToken(), body: parsed.data.body });
      setRecord(result); setSlides(result.slides); setCanManage(result.canManage); setDirty(false);
      toast.success("Carrusel publicado correctamente.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo publicar el carrusel.");
    } finally { setSaving(false); }
  }

  if (!record && loading) return <p className="p-6 text-muted-foreground" role="status">Cargando carrusel…</p>;
  if (!record) return <section className="rounded-xl border bg-card p-6"><h1 className="text-xl font-bold">Carrusel</h1><p role="alert" className="my-4 text-destructive">{error}</p><button type="button" className={outline} onClick={load}>Reintentar</button></section>;

  const visible = slides.filter(slide => slide.enabled).length;
  const totalUpload = slides.reduce((total, slide) => total + (slide.upload ? bytes(slide.upload.dataBase64) : 0), 0);
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="text-2xl font-bold">Carrusel</h1><p className="mt-1 text-sm text-muted-foreground">Administra las imágenes destacadas de la página principal y su producto de destino opcional.</p>
        <p className="mt-2 text-xs text-muted-foreground">{visible} de {slides.length} diapositivas visibles · Cambio automático cada 5 segundos</p>
        {record.updatedAt && <p className="mt-1 text-xs text-muted-foreground">Última publicación: {new Date(record.updatedAt).toLocaleString("es-BO")}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={outline} disabled={saving || loading || reading > 0} onClick={() => { if (!dirty || window.confirm("¿Descartar los cambios sin publicar?")) void load(); }}><RefreshCw aria-hidden="true" size={16}/>Recargar</button>
        <button type="button" className={primary} disabled={!canManage || !dirty || saving || loading || reading > 0} onClick={save}><Save aria-hidden="true" size={16}/>{saving ? "Publicando…" : "Guardar y publicar"}</button>
      </div>
    </header>
    {error && <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm">{error}</div>}
    {productError && <div role="alert" className="rounded-lg border bg-muted/50 p-3 text-sm">No se pudo cargar la lista de productos. Los enlaces existentes se conservan. Recarga para seleccionar otro producto.</div>}
    {!canManage && <p className="text-sm text-muted-foreground">Tienes permiso de consulta, pero no de publicación.</p>}
    {dirty && <p className="text-sm text-muted-foreground" role="status">Cambios sin publicar{totalUpload > 0 ? ` · ${(totalUpload / 1024 / 1024).toFixed(2)} MB de imágenes nuevas` : ""}</p>}
    <fieldset disabled={!canManage || saving || loading} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Diapositivas</h2><button type="button" className={outline} onClick={add} disabled={slides.length >= MAX_CAROUSEL_SLIDES}><Plus aria-hidden="true" size={16}/>Añadir diapositiva</button></div>
      {slides.length === 0 && <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center"><Images aria-hidden="true" className="mx-auto mb-3 h-8 w-8 text-muted-foreground"/><h3 className="font-semibold">No hay diapositivas</h3><p className="mt-1 text-sm text-muted-foreground">Añade una imagen para mostrar el carrusel en la página de inicio.</p></div>}
      {slides.map((slide, index) => {
        const image = preview(slide);
        const product = products.find(item => item.slug === slide.productSlug);
        return <article key={slide.id} className="rounded-xl border bg-card p-4 sm:p-5" aria-label={`Diapositiva ${index + 1}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4"><h3 className="font-semibold">Diapositiva {index + 1}</h3><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={slide.enabled} onChange={event => change(slide.id, { enabled: event.target.checked })}/>Visible</label></div>
            <div className="flex gap-2">
              <button type="button" className={iconButton} aria-label={`Subir diapositiva ${index + 1}`} disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" size={17}/></button>
              <button type="button" className={iconButton} aria-label={`Bajar diapositiva ${index + 1}`} disabled={index === slides.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" size={17}/></button>
              <button type="button" className={iconButton} aria-label={`Eliminar diapositiva ${index + 1}`} onClick={() => { if (window.confirm("¿Eliminar esta diapositiva? El cambio se aplica al publicar.")) { readSequence.current.set(slide.id, (readSequence.current.get(slide.id) ?? 0) + 1); setSlides(previous => previous.filter(item => item.id !== slide.id)); setDirty(true); } }}><Trash2 aria-hidden="true" size={17}/></button>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="min-w-0">
              <div className="flex aspect-[1150/790] items-center justify-center overflow-hidden rounded-lg border bg-muted/50">
                {image ? <img src={image} alt={`Vista previa de la diapositiva ${index + 1}`} className="h-full w-full object-contain"/> : <div className="p-6 text-center text-muted-foreground"><Images aria-hidden="true" className="mx-auto mb-2 h-7 w-7"/><p className="text-sm">Selecciona una imagen</p></div>}
              </div>
              {slide.upload && <p className="mt-2 truncate text-xs text-muted-foreground">{slide.upload.fileName}</p>}
            </div>
            <div className="space-y-4">
              <label className="block space-y-2 text-sm font-medium">Imagen <span className="text-destructive">*</span>
                <span className="block">
                  <input type="file" accept={carouselMimeTypes.join(",")} aria-label={`Imagen de diapositiva ${index + 1}`} className="peer sr-only" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void chooseImage(slide.id, file); }}/>
                  <span className={outline + " w-full cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:opacity-50 peer-disabled:cursor-not-allowed"}><Images size={16} aria-hidden="true"/>{image ? "Reemplazar imagen" : "Seleccionar imagen"}</span>
                </span>
              </label>
              <p className="text-xs text-muted-foreground">JPG, PNG o WebP · Máx. 1,5 MB por imagen. Recomendado: 1150 × 790 px.</p>
              <label className="block space-y-2 text-sm font-medium">Producto de destino (opcional)
                <select value={slide.productSlug ?? ""} className={field} onChange={event => change(slide.id, { productSlug: event.target.value || null })}>
                  <option value="">Sin enlace · ocultar botón</option>
                  {slide.productSlug && !product && <option value={slide.productSlug}>{slide.productSlug} (no disponible)</option>}
                  {products.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
                </select>
              </label>
              {product ? <div className="rounded-lg border bg-muted/30 p-3 text-sm"><strong>{product.name}</strong><p className="mt-1 text-muted-foreground">{product.shortDescription}</p><p className="mt-2 text-xs font-medium text-primary">Conocer producto → /products/{product.slug}</p></div>
                : <p className="text-sm text-muted-foreground">La imagen se mostrará sin el botón «Conocer producto».</p>}
            </div>
          </div>
        </article>;
      })}
    </fieldset>
    {!visible && slides.length > 0 && <p className="text-sm text-muted-foreground">No hay imágenes visibles. El carrusel se ocultará al publicar.</p>}
  </div>;
}
