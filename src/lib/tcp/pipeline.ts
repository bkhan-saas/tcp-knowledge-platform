import { supabase } from '../../supabase';
import { getActiveConnector } from './connectors';
import { classify, embed, reason, validate } from './ai';
export async function handleInquiry(input:{
  externalId?:string; channel:'chat'|'email'|'phone'; subject?:string;
  body:string; customerRef?:string; }) {
  const connector = await getActiveConnector();
  const { data: inq } = await supabase.from('inquiries').insert({
    sf_case_id:input.externalId, channel:input.channel, subject:input.subject,
    body:input.body, customer_ref:input.customerRef, status:'routing' }).select().single();

  const route = await classify(input.body);
  const { data:p } = await supabase.from('products').select('id').eq('slug',route.productSlug).single();
  const { data:m } = route.moduleSlug ? await supabase.from('modules').select('id')
    .eq('product_id',p!.id).eq('slug',route.moduleSlug).single() : {data:null};
  await supabase.from('inquiries').update({ product_id:p?.id, module_id:m?.id,
    status:'retrieving' }).eq('id',inq!.id);

  const { data: agent } = await supabase.from('agent_settings').select('*')
    .eq('agent_key',route.agentKey).single();

  const qEmb = await embed(input.body);
  const { data: hits } = await supabase.rpc('match_chunks', {
    query_embedding:qEmb, p_product:p?.id, p_module:m?.id, match_count:6 });

  const draft = await reason(agent!.model, input.body, hits ?? []);
  await supabase.from('resolutions').insert({ inquiry_id:inq!.id, agent_id:agent!.agent_key,
    answer:draft.answer, confidence:draft.confidence, cited_chunk_ids:draft.citedChunkIds,
    model:agent!.model, auto_sent:false });

  const safe = await validate(draft.answer);
  const confident = draft.confidence >= agent!.confidence_threshold;
  const needsHuman = agent!.requires_approval || !confident || !safe.ok || (hits?.length ?? 0)===0;

  if (needsHuman) {
    const reasonCode = !confident ? 'low_confidence' : !safe.ok ? 'policy_flag' : 'no_kb_match';
    await supabase.from('escalations').insert({ inquiry_id:inq!.id,
      reason:reasonCode, confidence:draft.confidence });
    await supabase.from('inquiries').update({status:'escalated'}).eq('id',inq!.id);
    if (input.externalId) await connector.escalate(input.externalId, draft.answer, reasonCode);
    return { outcome:'escalated', draft };
  }
  await supabase.from('resolutions').update({auto_sent:true}).eq('inquiry_id',inq!.id);
  await supabase.from('inquiries').update({status:'resolved'}).eq('id',inq!.id);
  if (input.externalId) await connector.sendReply(input.externalId, draft.answer);
  return { outcome:'resolved', answer:draft.answer };
}
