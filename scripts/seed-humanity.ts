import { ingestArticle } from '../src/lib/tcp/ingest';
const URLS: [string,string,string][] = [
  ['/s/article/Humanity-Schedule-Flat-File-CSV-Integration-Guide','integrations','csv-import'],
  ['/s/article/Humanity-Schedule-Backfill-Guide','scheduling','backfill'],
  ['/s/article/ShiftPlanning-Settings','scheduling','shiftplanning'],
  ['/s/article/Reset-Password-For-Your-Staff','configuration','staff'],
  ['/s/article/BambooHR-Integration-FAQ','integrations','bamboohr'],
];
function extractBody(html:string){ return html.replace(/<[^>]+>/g,' ')
  .replace(/\s+/g,' ').trim().slice(0,8000); }
(async () => {
  for (const [path, moduleSlug] of URLS) {
    const html = await fetch('https://community.tcpsoftware.com'+path).then(r=>r.text());
    await ingestArticle({ productSlug:'humanity-schedule', moduleSlug,
      title: path.split('/').pop()!.replace(/-/g,' '), body: extractBody(html),
      sourceUrl:'https://community.tcpsoftware.com'+path,
      contentType:'how_to', audience:'both' });
    console.log('ingested', path);
  }
})();
