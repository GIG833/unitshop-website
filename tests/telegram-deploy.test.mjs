import test from "node:test";
import assert from "node:assert/strict";
import hook from "../netlify/functions/unitshop-telegram.mjs";
const url = "https://unitshopmm.com/api/telegram/webhook";
const old = url.replace("://","://www.");
for (const [name, context, endpoint, status, user, change] of [
  ["preview","deploy-preview",old,200,"UnitShopMMBot",false],
  ["old URL","production",old,200,"UnitShopMMBot",true],
  ["new token","production","",200,"UnitShopMMBot",true],
  ["missing messages","production",url,200,"UnitShopMMBot",true],
  ["delivery error","production",url,200,"UnitShopMMBot",true],
  ["already active","production",url,200,"UnitShopMMBot",false],
  ["different bot","production",old,200,"other",false],
  ["different URL","production","https://example.org",200,"UnitShopMMBot",false],
  ["missing configuration","production",old,503,"UnitShopMMBot",false],
  ["redirect","production",old,308,"UnitShopMMBot",false]
]) test("Telegram deploy " + name, async t => {
  const saved = process.env;
  t.after(()=>{ process.env = saved; });
  process.env = {...saved, TELEGRAM_BOT_TOKEN:"fake",TELEGRAM_WEBHOOK_SECRET:"test",TELEGRAM_SUPPORT_CHAT_ID:"-1"};
  const calls=[];
  t.mock.method(globalThis,"fetch",async (u,options)=>{
    calls.push([u, JSON.parse(options.body)]);
    if(u.startsWith(url)) return new Response(null,{status});
    const result=u.endsWith("getMe") ? {username:user} : {url:endpoint,allowed_updates:name==="missing messages"?["callback_query"]:[],last_error_message:name==="delivery error"?"403 Forbidden":""};
    return Response.json({ok:true,result});
  });
  await hook.deploySucceeded({deploy:{context,branch:"main",siteId:"716a35f3-0bfe-4cd1-ab23-7a6103a3c244"}});
  if(context!=="production") assert.equal(calls.length,0);
  assert.deepEqual(calls.filter(([u])=>u.endsWith("/setWebhook")).map(([,b])=>b),
    change?[{url,secret_token:"test",drop_pending_updates:false,allowed_updates:name==="missing messages"?["callback_query","message"]:[]}]:[]);
});
