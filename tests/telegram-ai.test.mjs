import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contextAdvice, recent, safeText } from "../src/features/telegram/assistant.ts";
import { faq } from "../src/features/telegram/support.ts";
test("no text, image or deployment probe calls to an AI provider",()=>{
  for(const path of ["features/telegram/assistant.ts","app/api/telegram/webhook/route.ts"])
    assert.doesNotMatch(readFileSync(new URL("../src/"+path,import.meta.url),"utf8"),/aiShopping|OPENAI_|chat\/completions|reserve_telegram_trial|dialogue-check/);
  assert.equal(safeText("၀၉-၁၂၃၄၅၆၇၈၉"),"");
});
test("cellular coverage is required, no sales links",()=>{
  for(const q of ["ဖုန်းလိုင်းမမိသုံးလို့ရတာလား","ဖုန်းလိုင်းမရှိရင်ရလား","လိုင်းမမိရင်ရလား"]){
    const a=contextAdvice(q,[],"");
    assert.match(a,/မရပါဘူး/);
    assert.doesNotMatch(a,/https|ကျပ်|ID/);
  }
  assert.equal(contextAdvice("Router ဈေးပြပါ",[],"လိုင်း ဘယ်မြို့နယ်မှာလဲ"),undefined);
});
test("context isolates customer, stops at reset, keeps product references",async()=>{
  const q={select(){return q},eq(k,v){assert.equal(k,"chat_id");assert.equal(v,22);return q},neq(){return q},gte(){return q},order(){return q},
    limit(){return {data:[{speaker:"bot",body:"https://unitshopmm.com/products/8"},{speaker:"customer",body:"ကားပေါ်"},{speaker:"customer",body:"/start"},{speaker:"customer",body:"old"}]}}};
  assert.deepEqual((await recent({from:()=>q},22,"key")).history,["ကားပေါ်","shown IDs 8"]);
});
test("Yankin follow-up gets advice and cannot loop on the township question",async()=>{
  const last=faq("အိမ်ထဲမှာ လိုင်းသိပ်မကောင်းဘူး အဆင်ပြေမလား");
  const text="ရန်ကင်းပါ ။ အပြင်မှာလိုင်းကောင်းတယ် အိမ်ထဲမကောင်းတာ";
  const rows=[{speaker:"bot",body:last},{speaker:"customer",body:"အိမ်ထဲမှာ လိုင်းသိပ်မကောင်းဘူး"}];
  const q={select(){return q},eq(){return q},neq(){return q},gte(){return q},order(){return q},limit(){return {data:rows}}};
  const {history}=await recent({from:()=>q},22,"key");
  assert.ok(history.includes("asked "+last));
  assert.match(contextAdvice(text,history,last),/ပြတင်းပေါက်/);
  assert.doesNotMatch(contextAdvice(text,history,last),/မြို့နယ်/);
});
