insert into products (slug, name, external_id, help_url) values
 ('timeclock-plus','TimeClock Plus','0TODo000000L3GOOA0','https://community.tcpsoftware.com/s/topic/0TODo000000L3GOOA0/timeclock-plus'),
 ('humanity-schedule','Humanity Schedule','0TODo000000L3GPOA0','https://community.tcpsoftware.com/s/topic/0TODo000000L3GPOA0/humanity-schedule'),
 ('aladtec','Aladtec','0TODo000000LA1POAW','https://community.tcpsoftware.com/s/topic/0TODo000000LA1POAW/aladtec'),
 ('instasub','InstaSub','0TO4y0000004wTWGAY','https://community.tcpsoftware.com/s/topic/0TO4y0000004wTWGAY/instasub'),
 ('scheduleanywhere','ScheduleAnywhere','0TODo000000L3StOAK','https://community.tcpsoftware.com/s/topic/0TODo000000L3StOAK/scheduleanywhere'),
 ('whentowork','WhenToWork','0TOPU000006JCy94AG','https://community.tcpsoftware.com/s/topic/0TOPU000006JCy94AG/whentowork');

insert into modules (product_id, slug, name, external_id, sort_order)
select id, m.slug, m.name, m.ext, m.ord from products,
 (values
  ('get-started','Get Started With Humanity','0TODo000000L3GnOAK',1),
  ('configuration','Configuration','0TODo000000L3GoOAK',2),
  ('scheduling','Scheduling','0TODo000000L3GpOAK',3),
  ('mobile','Mobile','0TODo000000L3GqOAK',4),
  ('reports-dashboards','Reports & Dashboards','0TODo000000L3GrOAK',5),
  ('billing-invoices','Billing & Invoices','0TODo000000L3GsOAK',6),
  ('clock-time','Clock In/Out & Employee Time','0TODo000000L3GtOAK',7),
  ('faqs-troubleshooting','FAQ''s & Troubleshooting','0TODo000000L3GuOAK',8),
  ('integrations','Integrations','0TODo000000L3GvOAK',9)
 ) as m(slug,name,ext,ord)
where products.slug = 'humanity-schedule';

insert into connections (kind, display_name, state, is_active) values
 ('simulator','Demo Simulator','connected', true),
 ('salesforce','Salesforce','disconnected', false);

insert into agent_settings (agent_key, display_name, model, confidence_threshold, requires_approval) values
 ('support','Support Agent','claude-sonnet-4-5',0.75,false),
 ('billing','Billing Agent','gpt-4o',0.85,true);
