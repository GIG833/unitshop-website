import test from "node:test";
import assert from "node:assert/strict";
import { aiShopping, safeText, recent, renderPlan } from "../src/features/telegram/assistant.ts";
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
    assert.equal(data.max_completion_tokens,120);
    assert.ok(!data.messages[1].content.includes("M27"));
    assert.ok(data.messages[1].content.includes("ကားပေါ်"));
    return Response.json({choices:[{message:{content:'{"ids":[8,9]}'}}]});
  });
  const run=()=>aiShopping(db,"k",22,"နှစ်သိန်းကျော်",{products},"token",undefined,["ကားပေါ်"],faq);
  assert.match(await run(),/220,000/);
  assert.equal(await run(),undefined);
  assert.equal(mock.mock.callCount(),1);
});
