import { createClient } from 'jsr:@supabase/supabase-js@2';
Deno.serve(async (req) => {
  const { kind, creds } = await req.json();
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const ref = `sf_${crypto.randomUUID()}`;
  await admin.rpc('vault_set', { name: ref, secret: JSON.stringify(creds) });
  const config = { instanceUrl: creds.instanceUrl, apiVersion: creds.apiVersion || 'v60.0' };
  await admin.from('connections').update({ secret_ref: ref, config, state:'connected',
    is_active:true }).eq('kind', kind);
  await admin.from('connections').update({ is_active:false }).eq('kind','simulator');
  return Response.json({ state:'connected', message:'Salesforce connected and active.' });
});
