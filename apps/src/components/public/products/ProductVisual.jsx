import { productIdentity } from '@/lib/products/identity';
import { demonstrationCaptions, presentationFor } from '@/lib/products/presentation';
import { MonitorPlay } from 'lucide-react';

export function identityVars(product) {
  const v = productIdentity(product.slug, product.logoUrl);
  return { '--p-dark': v.hero, '--p-main': v.primary, '--p-accent': v.secondary };
}

export function ProductLogo({ product, eager = false }) {
  const { logo } = productIdentity(product.slug, product.logoUrl);
  return <span className={`dxp-logo dxp-logo-${product.slug}`}>
    {logo ? <img src={logo} alt={product.name} width={205} height={62} loading={eager ? 'eager' : 'lazy'} decoding="async"/> : <strong>{product.name}</strong>}
    {product.slug === 'pigim' && logo && !product.logoUrl && <span aria-hidden="true">PIGIM</span>}
  </span>;
}

export function ProductStatus({ status }) {
  const type = status === 'Disponible' ? 'available' : /beta/i.test(status) ? 'beta' : 'soon';
  return <span className={`dxp-status ${type}`}>{status}</span>;
}

export function demoPreset(demo) {
  return demo?.posterUrl?.match(/^\/demos\/([a-z0-9-]+)-poster\.webp$/)?.[1];
}

export function ProductVisual({ product, demonstration = product.demonstration, eager = false, caption = false }) {
  const demo = demonstration?.demos?.find(item => item.posterUrl);
  const data = demonstrationCaptions[demoPreset(demo)] || null;
  const flow = presentationFor(product).flow;
  const features = presentationFor(product).features;
  return <div className="dxp-visual">
    {demo ? <div className="dxp-shot"><img src={demo.posterUrl} alt={data?.alt || `Vista de ${product.name}`} width={1150} height={790} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async"/></div> :
      <div className="dxp-concept" aria-label={`Esquema conceptual de ${product.name}, no es una captura`}>
        <div className="dxp-concept-head"><b>{product.name}</b><span>Vista conceptual</span></div>
        <div className="dxp-concept-body">
          <div className="dxp-concept-nav">{(flow.length ? flow : ['Conoce el producto']).slice(0,5).map(step=><span key={step}>{step}</span>)}</div>
          <div className="dxp-concept-main">{features.slice(0,3).map(([title])=><div key={title}><i/>{title}</div>)}<div className="dxp-concept-empty"><MonitorPlay size={20} aria-hidden="true"/> {demonstration?.demos?.some(item=>item.gifUrl) ? 'Recorrido disponible en Demostración' : 'Solicita una demostración personalizada'}</div></div>
        </div>
      </div>}
    {caption && <p className="dxp-visual-meta">{data?.caption || (demo ? demo.title : 'Visualización ilustrativa de funcionalidades, no captura del producto')}</p>}
  </div>;
}
