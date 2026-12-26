"use client";

import Link from "next/link";
import { ContactButton } from "@/components/public/PublicContactProvider.jsx";
import { useEffect,useState } from "react";
import { listPublishedPosts } from "../services/post-service";
import type { Post } from "../types/post.types";
import { PostCover } from "./PostCover";

function publishedDate(post:Post){
  return new Date(post.publishedAt||post.createdAt).toLocaleDateString("es-BO",{day:"numeric",month:"short",year:"numeric"});
}

export function PublicBlog(){
  const [posts,setPosts]=useState<Post[]>([]);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    let active=true;setLoading(true);setFailed(false);
    listPublishedPosts().then(items=>{if(active)setPosts(items)}).catch(()=>{if(active)setFailed(true)}).finally(()=>{if(active)setLoading(false)});
    return()=>{active=false};
  },[attempt]);
  return <main id="main-content" className="dx-products dxp-blog">
    <section className="dxp-catalog-hero"><div className="dxp-shell">
      <span className="dxp-eyebrow">Recursos y conocimiento</span><h1>Blog DyxerSoft</h1><p className="dxp-lede">Ideas, guías y experiencias para mejorar la forma de trabajar de las empresas.</p>
      {loading?<div className="dxp-article-empty" role="status"><h2>Cargando artículos…</h2></div>:failed?<div className="dxp-article-empty" role="alert"><h2>No pudimos cargar el blog.</h2><p>Intenta nuevamente para consultar nuestras publicaciones.</p><button type="button" className="dxp-btn primary" onClick={()=>setAttempt(v=>v+1)}>Volver a intentar</button></div>:posts.length?
        <div className="dxp-projects dxp-blog-posts">{posts.map((post)=><article className="dxp-project" key={post.id}><Link href={`/blog/${encodeURIComponent(post.slug)}`} aria-label={`Leer artículo: ${post.title}`}><PostCover src={post.coverImageUrl} title={post.title} className="dxp-blog-cover"/><div className="dxp-blog-post-body"><small>{post.category?.name || "DyxerSoft"} · {publishedDate(post)}</small><h3>{post.title}</h3>{post.excerpt&&<p>{post.excerpt}</p>}<span className="dxp-text-link">Leer artículo</span></div></Link></article>)}</div>:
        <div className="dxp-article-empty"><h2>Estamos preparando nuevos contenidos.</h2><p>Mientras tanto, explora nuestras soluciones y conversa con nuestro equipo.</p><div className="dxp-actions"><Link className="dxp-btn primary" href="/products">Explorar productos</Link><ContactButton className="dxp-btn outline">Hablar con un especialista</ContactButton></div></div>}
    </div></section>
  </main>;
}
