// Deno edge function. Uses your embedding provider key from env (set in Supabase).
Deno.serve(async (req) => {
  const { text } = await req.json();
  const r = await fetch('https://api.openai.com/v1/embeddings', {
    method:'POST', headers:{ 'Content-Type':'application/json',
      Authorization:`Bearer ${Deno.env.get('EMBEDDING_API_KEY')}` },
    body: JSON.stringify({ model:'text-embedding-3-small', input:text }) });
  const j = await r.json();
  return Response.json({ embedding: j.data[0].embedding });
});
