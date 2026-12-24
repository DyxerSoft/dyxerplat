'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getMeasurementService, readMeasurementAttribution } from '@/lib/measurement';
import { submitPublicLead } from '@/lib/publicLeadSubmission';

const LEADS_ENDPOINT = `${process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1'}/leads/public`;

const formSchema = z.object({
  nombre: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  asunto: z.string().min(2, 'El asunto debe tener al menos 2 caracteres'),
  empresa: z.string().min(1, 'La empresa es requerida'),
  cargo: z.string().optional(),
  correo: z.string().email('Correo electrónico inválido'),
  telefono: z.string().min(1, 'El teléfono es requerido'),
  servicio: z.string().min(1, 'Selecciona un servicio'),
  mensaje: z.string().min(10, 'El mensaje debe tener al menos 10 caracteres'),
});

const serviceOptions = [
  ['dyxercrm', 'DyxerCRM'],
  ['dyxersales', 'DyxerSales'],
  ['dyxerfinance', 'DyxerFinance'],
  ['dyxerflow', 'DyxerFlow'],
  ['dyxeranalytics', 'DyxerAnalytics'],
  ['pigim', 'PIGIM'],
  ['bespa', 'Bespa'],
  ['dyxersignature', 'DyxerSignature'],
  ['bespaerp', 'Bespa ERP'],
  ['desarrollo-saas', 'Desarrollo SaaS'],
  ['software-personalizado', 'Software personalizado'],
  ['ingenieria-datos-bi', 'Ingeniería de datos / BI'],
  ['automatizacion-ia', 'Automatización / IA'],
  ['consultoria-tecnologica', 'Consultoría tecnológica'],
  ['otro', 'Otro'],
];

const serviceLabels = Object.fromEntries(serviceOptions);

function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInFlight = useRef(false);
  const requestedProduct = useRef(null);
  const [managedProducts, setManagedProducts] = useState([]);
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { servicio: "" },
  });

  const dynamicServiceLabels = { ...serviceLabels, ...Object.fromEntries(managedProducts.map((product) => [product.slug, product.name])) };
  const inputClass = 'border-border bg-background/55 text-foreground placeholder:text-muted-foreground';

  useEffect(() => {
    fetch('/api/v1/products/public').then((response) => response.json()).then((payload) => {
      if (payload?.success && Array.isArray(payload.data)) setManagedProducts(payload.data);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const slugFromUrl = new URLSearchParams(window.location.search).get('producto');
      const preferredService = slugFromUrl || sessionStorage.getItem('dyxersoft_contact_servicio');
      const preferredSubject = sessionStorage.getItem('dyxersoft_contact_asunto');
      if(preferredSubject){setValue('asunto',preferredSubject,{shouldValidate:true});sessionStorage.removeItem('dyxersoft_contact_asunto');}
      if (preferredService && /^[a-z0-9-]+$/.test(preferredService)) {
        requestedProduct.current = preferredService;
        setValue('servicio', preferredService, { shouldValidate: false });
        sessionStorage.removeItem('dyxersoft_contact_servicio');
      }
    } catch {
      // Ignore storage errors.
    }
  }, [setValue]);

  useEffect(()=>{if(requestedProduct.current&&managedProducts.some(p=>p.slug===requestedProduct.current)){setValue('servicio',requestedProduct.current,{shouldValidate:false});requestedProduct.current=null}},[managedProducts,setValue]);

  const onSubmit = async (data) => {
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setIsSubmitting(true);
    try {
      const attribution = readMeasurementAttribution(window);
      await submitPublicLead({
        endpoint: LEADS_ENDPOINT,
        body: {
          fullName: data.nombre,
          subject: data.asunto,
          companyName: data.empresa,
          position: data.cargo || null,
          email: data.correo,
          phone: data.telefono,
          serviceInterest: dynamicServiceLabels[data.servicio] || data.servicio,
          message: data.mensaje,
          ...(attribution ? { attribution } : {}),
        },
        onConfirmed: () => getMeasurementService()?.trackLeadCreated(),
      });
      toast.success('Tu mensaje fue enviado correctamente. Te contactaremos pronto.');
      reset();
    } catch (error) {
      toast.error(error?.message || 'No se pudo enviar el formulario. Por favor intenta nuevamente.');
    } finally {
      submissionInFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="nombre" className="text-foreground">Nombre *</Label>
          <Input id="nombre" {...register('nombre')} placeholder="Tu nombre completo" className={inputClass} />
          {errors.nombre && <p className="text-sm text-destructive">{errors.nombre.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="asunto" className="text-foreground">Asunto *</Label>
          <Input id="asunto" {...register('asunto')} placeholder="Motivo de tu consulta" className={inputClass} />
          {errors.asunto && <p className="text-sm text-destructive">{errors.asunto.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="empresa" className="text-foreground">Empresa *</Label>
          <Input id="empresa" {...register('empresa')} placeholder="Nombre de tu empresa" className={inputClass} />
          {errors.empresa && <p className="text-sm text-destructive">{errors.empresa.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="cargo" className="text-foreground">Cargo</Label>
          <Input id="cargo" {...register('cargo')} placeholder="Tu cargo en la empresa" className={inputClass} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="correo" className="text-foreground">Correo electrónico *</Label>
          <Input id="correo" type="email" {...register('correo')} placeholder="tu@email.com" className={inputClass} />
          {errors.correo && <p className="text-sm text-destructive">{errors.correo.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="telefono" className="text-foreground">Teléfono / WhatsApp *</Label>
          <Input id="telefono" {...register('telefono')} placeholder="62069477" className={inputClass} />
          {errors.telefono && <p className="text-sm text-destructive">{errors.telefono.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="servicio" className="text-foreground">Producto o servicio de interés *</Label>
          <select id="servicio" {...register('servicio', { onChange: () => { requestedProduct.current=null; } })} className={`h-11 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring ${inputClass}`}>
            <option value="">Selecciona una opción</option>
            {serviceOptions.map(([value, label]) => <option key={value} value={value}>{dynamicServiceLabels[value] || label}</option>)}
            {managedProducts.filter((product) => !serviceOptions.some(([value]) => value === product.slug)).map((product) => <option key={product.id} value={product.slug}>{product.name}</option>)}
          </select>
          {errors.servicio && <p className="text-sm text-destructive">{errors.servicio.message}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="mensaje" className="text-foreground">Mensaje *</Label>
        <Textarea id="mensaje" {...register('mensaje')} placeholder="Cuéntanos qué proceso quieres mejorar, conectar o automatizar..." rows={5} className={`${inputClass} resize-none`} />
        {errors.mensaje && <p className="text-sm text-destructive">{errors.mensaje.message}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting} className="w-full bg-primary text-primary-foreground transition-all duration-200 hover:bg-primary/90 active:scale-[0.98] md:w-auto">
        {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Enviando...</> : 'Enviar mensaje'}
      </Button>
    </form>
  );
}

export default ContactForm;
