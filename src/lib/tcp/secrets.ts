export async function saveSalesforceCredentials(creds:{
  clientId:string; clientSecret:string; username:string;
  password:string; instanceUrl:string; apiVersion?:string; }) {
  const res = await fetch('/functions/v1/save-connection', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ kind:'salesforce', creds }) });
  return res.json();
}
export async function getSecret(_ref:string):Promise<any> {
  throw new Error('getSecret runs server-side only'); }
