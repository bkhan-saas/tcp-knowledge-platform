Deno.serve(async (req) => {
  const { model, q, ctx } = await req.json();
  const prompt = `You are a TCP support agent. Answer ONLY from the context. If the context
does not contain the answer, reply with confidence 0.\nContext:\n${ctx}\n\nQuestion: ${q}\n
Respond as JSON: {"answer": string, "confidence": number 0..1, "citedChunkIds": []}`;
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method:'POST', headers:{ 'Content-Type':'application/json',
      Authorization:`Bearer ${Deno.env.get('LLM_API_KEY')}` },
    body: JSON.stringify({ model: model || 'gpt-4o',
      response_format:{type:'json_object'},
      messages:[{role:'user', content:prompt}] }) });
  const j = await r.json();
  return Response.json(JSON.parse(j.choices[0].message.content));
});
