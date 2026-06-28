import { supabase } from '../../supabase';
import { embed } from './ai';
function chunkText(t:string, size=800, overlap=120){
  const out:string[]=[]; for(let i=0;i<t.length;i+=size-overlap) out.push(t.slice(i,i+size));
  return out;
}
async function resolveTaxonomy(r:any){
  const { data:p } = await supabase.from('products').select('id').eq('slug',r.productSlug).single();
  const { data:m } = r.moduleSlug ? await supabase.from('modules').select('id,name')
    .eq('product_id',p!.id).eq('slug',r.moduleSlug).single() : {data:null};
  return { productId:p!.id, moduleId:m?.id ?? null, featureId:null, subId:null,
    display:`${r.productSlug} › ${r.moduleSlug ?? ''}` };
}
export async function ingestArticle(raw:any){
  const path = await resolveTaxonomy(raw);
  const { data: art } = await supabase.from('articles').insert({
    product_id:path.productId, module_id:path.moduleId,
    title:raw.title, body:raw.body, summary:raw.body.slice(0,280),
    content_type:raw.contentType, audience:raw.audience,
    source_url:raw.sourceUrl, version:'v1', freshness:1.0 }).select().single();
  const chunks = chunkText(raw.body);
  for (let i=0;i<chunks.length;i++){
    const embedding = await embed(chunks[i]);
    await supabase.from('article_chunks').insert({
      article_id:art!.id, product_id:path.productId, module_id:path.moduleId,
      chunk_index:i, content:chunks[i], taxonomy_path:path.display, embedding });
  }
  await supabase.from('audit_log').insert({action:'ingest',entity:'article',
    entity_id:art!.id, meta:{title:raw.title}});
  return art;
}
