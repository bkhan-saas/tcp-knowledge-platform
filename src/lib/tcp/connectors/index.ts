export interface Inquiry {
  externalId?: string; channel: 'chat'|'email'|'phone';
  subject?: string; body: string; customerRef?: string;
}
export interface ChannelConnector {
  kind: 'simulator'|'salesforce';
  testConnection(): Promise<{ ok: boolean; message: string }>;
  fetchNewInquiries(): Promise<Inquiry[]>;
  sendReply(externalId: string, answer: string): Promise<void>;
  escalate(externalId: string, draft: string, reason: string): Promise<void>;
}
import { SimulatorConnector } from './simulator';
import { SalesforceConnector } from './salesforce';
import { supabase } from '../../../supabase';
export async function getActiveConnector(): Promise<ChannelConnector> {
  const { data } = await supabase.from('connections').select('*').eq('is_active', true).single();
  if (data?.kind === 'salesforce') return new SalesforceConnector(data);
  return new SimulatorConnector();
}
