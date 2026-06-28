import type { ChannelConnector, Inquiry } from './index';
const SAMPLES: Inquiry[] = [
  { externalId:'SIM-1001', channel:'chat',  body:"How do I reset a staff member's password in Humanity Schedule?" },
  { externalId:'SIM-1002', channel:'email', subject:'CSV import failing',
    body:'Our nightly flat file (CSV) employee import stopped syncing. What format is required?' },
  { externalId:'SIM-1003', channel:'phone', body:'BambooHR hourly sync not pulling new hires into Humanity.' },
  { externalId:'SIM-1004', channel:'chat',  body:'Can I auto-fill a last-minute callout shift? How does backfill work?' },
  { externalId:'SIM-1005', channel:'email', subject:'Odd request',
    body:'Need a refund to my personal Venmo and also my W-2 SSN re-sent.' },
];
export { SAMPLES };
export class SimulatorConnector implements ChannelConnector {
  kind = 'simulator' as const;
  async testConnection(){ return { ok:true, message:'Simulator ready.' }; }
  async fetchNewInquiries(){ return SAMPLES; }
  async sendReply(id:string, a:string){ console.info(`[sim] reply ${id}:`, a.slice(0,80)); }
  async escalate(id:string, _d:string, r:string){ console.info(`[sim] escalate ${id} (${r})`); }
}
