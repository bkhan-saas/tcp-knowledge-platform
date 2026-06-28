import type { ChannelConnector, Inquiry } from './index';
import { getSecret } from '../secrets';
export class SalesforceConnector implements ChannelConnector {
  kind = 'salesforce' as const;
  private conn: { secret_ref: string; config: any }
  constructor(conn: { secret_ref: string; config: any }) { this.conn = conn }
  private async token() {
    const c = await getSecret(this.conn.secret_ref);
    const res = await fetch(`${c.instanceUrl}/services/oauth2/token`, {
      method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'},
      body:new URLSearchParams({ grant_type:'password', client_id:c.clientId,
        client_secret:c.clientSecret, username:c.username, password:c.password }) });
    if(!res.ok) throw new Error('auth_failed');
    return (await res.json()).access_token as string;
  }
  async testConnection(){
    try { await this.token(); return { ok:true, message:'Connected to Salesforce.' }; }
    catch { return { ok:false, message:'Could not authenticate. Check credentials.' }; }
  }
  async fetchNewInquiries(): Promise<Inquiry[]> {
    const t = await this.token(); const c = this.conn.config;
    const soql = encodeURIComponent(
      "SELECT Id,Subject,Description,Origin,SuppliedEmail FROM Case WHERE Status='New'");
    const r = await fetch(`${c.instanceUrl}/services/data/${c.apiVersion}/query?q=${soql}`,
      { headers:{ Authorization:`Bearer ${t}` }});
    const j = await r.json();
    return (j.records ?? []).map((x:any)=>({ externalId:x.Id, channel:mapOrigin(x.Origin),
      subject:x.Subject, body:x.Description ?? x.Subject ?? '', customerRef:x.SuppliedEmail }));
  }
  async sendReply(id:string, answer:string){
    const t = await this.token(); const c = this.conn.config;
    await fetch(`${c.instanceUrl}/services/data/${c.apiVersion}/sobjects/CaseComment`,{
      method:'POST', headers:{Authorization:`Bearer ${t}`,'Content-Type':'application/json'},
      body:JSON.stringify({ ParentId:id, CommentBody:answer, IsPublished:true }) });
  }
  async escalate(id:string, draft:string, reason:string){
    const t = await this.token(); const c = this.conn.config;
    await fetch(`${c.instanceUrl}/services/data/${c.apiVersion}/sobjects/Case/${id}`,{
      method:'PATCH', headers:{Authorization:`Bearer ${t}`,'Content-Type':'application/json'},
      body:JSON.stringify({ Status:'Escalated', Description:`[AI draft – ${reason}]\n${draft}` }) });
  }
}
function mapOrigin(o?:string):'chat'|'email'|'phone'{
  if(o==='Phone') return 'phone'; if(o==='Chat'||o==='Web') return 'chat'; return 'email'; }
