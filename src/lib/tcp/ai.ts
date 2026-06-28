export async function embed(text:string):Promise<number[]> {
  const r = await fetch('/functions/v1/embed',{method:'POST',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({text})});
  return (await r.json()).embedding;
}
export async function classify(body:string){
  const t = body.toLowerCase();
  const module = /csv|import|bamboo|integration/.test(t) ? 'integrations'
    : /shift|backfill|schedul/.test(t) ? 'scheduling'
    : /password|login|staff/.test(t) ? 'configuration' : null;
  return { productSlug:'humanity-schedule', moduleSlug:module, agentKey:'support' };
}
export async function reason(model:string, q:string, hits:any[]){
  if(!hits.length) return { answer:'', confidence:0, citedChunkIds:[] };
  const ctx = hits.map((h:any,i:number)=>`[${i+1}] ${h.content}`).join('\n');
  const r = await fetch('/functions/v1/reason',{method:'POST',
    headers:{'Content-Type':'application/json'}, body:JSON.stringify({model,q,ctx})});
  return r.json();
}
export async function validate(answer:string){
  const flagged = /ssn|social security|venmo|wire|gift card|password is/i.test(answer);
  return { ok: !flagged };
}
