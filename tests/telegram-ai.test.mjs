import test from "node:test";
import assert from "node:assert/strict";
import { indoorReply, aiShopping, contextAdvice, conversationReply, safeText, recent, renderPlan } from "../src/features/telegram/assistant.ts";
import { faq } from "../src/features/telegram/support.ts";

const products=[{id:8,name_en:"DNXT M20",price:220000,is_active:true},{id:9,name_en:"M27",price:100,is_active:false}];
test("strict photo match, approved topics, no generated prose",()=>{
  assert.match(renderPlan({model:"M20"},products,true,faq),/220,000/);
  assert.equal(renderPlan({model:"M20"},[...products,...products],true,faq),undefined);
  assert.equal(renderPlan({ids:[66],answer:"free"},products,false,faq),undefined);
  assert.equal(renderPlan({topic:"address"},[],false,faq),faq("address"));
  assert.equal(safeText("၀၉-၁၂၃၄၅၆၇၈၉"),"");
});
test("context isolates customer, stops at reset, keeps product references",async()=>{
  const q={select(){return q},eq(k,v){assert.equal(k,"chat_id");assert.equal(v,22);return q},neq(){return q},gte(){return q},order(){return q},
    limit(){return {data:[{speaker:"bot",body:"https://unitshopmm.com/products/8"},{speaker:"customer",body:"ကားပေါ်"},{speaker:"customer",body:"/start"},{speaker:"customer",body:"old"}]}}};
  assert.deepEqual((await recent({from:()=>q},22,"key")).history,["ကားပေါ်","shown IDs 8"]);
});
test("gateway is capped and fails closed", async t=>{
  const saved=process.env;
  t.after(()=>{process.env=saved});
  process.env={OPENAI_BASE_URL:"https://example.org/v1/",OPENAI_API_KEY:"test"};
  let count=0;
  const db={rpc:async()=>({data:++count===1}),from:()=>({update:()=>({eq:()=>null})})};
  const mock=t.mock.method(globalThis,"fetch",async(url,opt)=>{
    assert.equal(url,"https://example.org/v1/chat/completions");
    const data=JSON.parse(opt.body);
    assert.equal(data.max_completion_tokens,320);
    assert.ok(!data.messages[1].content.includes("M27"));
    assert.ok(data.messages[1].content.includes("ကားပေါ်"));
    return Response.json({choices:[{message:{content:'{"ids":[8,9]}'}}]});
  });
  const run=()=>aiShopping(db,"k",22,"နှစ်သိန်းကျော်",{products},"token",undefined,["ကားပေါ်"],faq);
  assert.match(await run(),/220,000/);
  assert.equal(await run(),undefined);
  assert.equal(mock.mock.callCount(),1);
});
test("unbranded LTE Powerbank box narrows by capacity and excludes accessories",()=>{
  const box={model:"",label:"4G+ LTE POWERBANK LTE HotSpot WiFi 6 Wi-Fi Router 2.4&5.8G WIFI 10000 mAh"};
  const rows=[
    {id:4,name_en:"G4 PRO 4G WiFi6 Portable Router 10000mAh PowerBank"},
    {id:44,name_en:"M212 Powerbank Mifi ( 10000 Mah )"},
    {id:21,name_en:"Mini Power Bank 10000mAh"},
    {id:7,name_en:"WiFi Power Bank Router 8000mAh"},
    {id:10,name_en:"WiFi6 PowerBank 10000mAh",is_active:false}
  ].map(p=>({is_active:true,price:1,...p}));
  for(const model of ["","WiFi6","4G","unknown42"]){
    const reply=renderPlan({...box,model},rows,true,faq);
    assert.match(reply,/ဆင်တူ/);
    assert.match(reply,/10,000mAh/);
    assert.match(reply,/G4 PRO/);
    assert.match(reply,/M212/);
    assert.doesNotMatch(reply,/Mini Power|8000mAh|products\/10/);
  }
  assert.equal(renderPlan({label:"10000mAh power bank"},rows,true,faq),undefined);
  assert.match(renderPlan({label:"WiFi 6 20,000mAh"},rows,true,faq),/Model/);
});

test("Yankin follow-up gets advice and cannot loop on the township question",async()=>{
  const last=faq("အိမ်ထဲမှာ လိုင်းသိပ်မကောင်းဘူး အဆင်ပြေမလား");
  const text="ရန်ကင်းပါ ။ အပြင်မှာလိုင်းကောင်းတယ် အိမ်ထဲမကောင်းတာ";
  const rows=[{speaker:"bot",body:last},{speaker:"customer",body:"အိမ်ထဲမှာ လိုင်းသိပ်မကောင်းဘူး"}];
  const q={select(){return q},eq(){return q},neq(){return q},gte(){return q},order(){return q},limit(){return {data:rows}}};
  const {history}=await recent({from:()=>q},22,"key");
  assert.ok(history.includes("asked "+last));
  assert.equal(conversationReply({reply:last},[],history,faq),undefined);
  assert.equal(conversationReply({reply:"ဘယ်မြို့နယ်ပါလဲရှင့်။"},[],history,faq),undefined);
  assert.match(contextAdvice(text,history,last),/ပြတင်းပေါက်/);
  assert.doesNotMatch(contextAdvice(text,history,last),/မြို့နယ်/);
  const reply="ရန်ကင်းမှာ အပြင်ဘက်လိုင်းကောင်းရင် ပြတင်းပေါက်နားမှာ အရင်စမ်းကြည့်ပါရှင့်။";
  assert.equal(conversationReply({reply},[],history,faq),reply);
  assert.equal(conversationReply({reply:"ဈေးက ၅ သိန်းပါ"},[],history,faq),undefined);
  assert.equal(conversationReply({reply:"အော်ဒါအတည်ပြုပြီးပါပြီ"},[],history,faq),undefined);
  assert.match(conversationReply({reply:"သယ်သုံးချင်ရင် ဒီစက်လေးကြည့်ပါရှင့်။",ids:[8]},products,history,faq),/220,000/);
});
test("Yankin indoor signal follow-up always has a concrete comparison",()=>{
  const advice=contextAdvice("ရန်ကင်းပါ ။ အပြင်မှာလိုင်းကောင်းတယ် အိမ်ထဲမကောင်းတာ",[],"");
  assert.match(advice,/ပြတင်းပေါက်/);
  for(const s of [undefined,"ဘယ်မြို့နယ်မှာ သုံးမှာလဲ။","လိုင်းအားနည်းတတ်ပါတယ်။"])
    assert.equal(indoorReply(s,advice),advice);
  const useful="ရန်ကင်းမြို့နယ်မှာဆို ပြတင်းပေါက်နားမှာ စမ်းကြည့်ပါ။";
  assert.equal(indoorReply(useful,advice),useful);
});
