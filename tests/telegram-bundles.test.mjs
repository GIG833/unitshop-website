import test from "node:test";
import assert from "node:assert/strict";
import { bundleQuery, bundleAnswer, faq } from "../src/features/telegram/support.ts";

const catalog = {categories:[{id:1,name_en:"MiFi"},{id:3,name_en:"\tWiFi Cards"}],
  products:[
    [43,"4000 MAH ROBOT MIFI","155000",1],
    [44,"M212 Powerbank Mifi ( 10000 Mah )","225000",1],
    [30,"ATOM POWER FLEXINET WIFI SIM","40000",3,"Starter Pack: 136GB data (30-day validity)"],
    [31,"U9 Supernet Lite Data SIM",50000,3],
    [32,"Mytel Minibus Wifi Sim",40000,3],
  ].map(([id,name_en,price,category_id,description_en])=>({id,name_en,price,category_id,description_en,is_active:true}))};
const ask=(s,h=[],prev="",data=catalog)=>bundleAnswer(bundleQuery(s,h,prev),data);
const first="ဝိုင်ဖိုင်ကတ် နဲ့ တွဲဝယ်ရမလားမေးတာပါ";
const second="စက် နဲ့ ကတ်နဲ့ဆိုရင်ရော နေတဲ့နေရာက atom Internet လိုင်းရတယ်";
const third="ဘယ်လောက်ကျမလည်းဗျ ခုနက Robot Mifi တလုံး နဲ့ Atom WiFi ကတ်ယူမယ်";
test("three-turn Burmese device and SIM request",()=>{
  assert.match(ask(first),/တွဲဝယ်/);
  assert.match(ask(second,[first]),/ATOM Flexinet/);
  const quote=ask(third,[first,second]);
  assert.match(quote,/195,000/);
  assert.match(quote,/136GB/);
  assert.match(ask("M212 ဆိုရင်ရော",[second,third],quote),/265,000/);
  assert.match(ask("U9 ဆိုရင်ရော",[third],quote),/205,000/);
  assert.match(ask("Robot MiFi",[second]),/195,000/);
});
test("one displayed device, then operator, uses current prices",()=>{
  const prev="https://unitshopmm.com/products/43";
  assert.match(ask(first,[],prev),/ဘယ်ကတ်/);
  assert.match(ask("ATOM",[first],ask(first,[],prev)),/195,000/);
  assert.match(ask(second,[first],prev),/195,000/);
  const changed=structuredClone(catalog);
  changed.products[0].price=160000;
  assert.match(ask(third,[],"",changed),/200,000/);
  changed.products[0].is_active=false;
  assert.doesNotMatch(ask(third,[],"",changed),/200,000|195,000/);
});
test("do not carry old selection into unrelated, ambiguous or standalone requests",()=>{
  for(const s of ["စက်မဟုတ်ဘူး ကတ်လိုချင်တာပါ","ကတ်ပဲလိုတာ","စက်သီးသန့်","Unlimited ကတ်","ဆိုင်လိပ်စာ","အာမခံဘယ်လိုပေးလဲ","ငွေလွှဲထားပါတယ်","COD ရလား"])
    assert.equal(bundleQuery(s,[third],""),undefined,s);
  assert.match(faq("စက်မဟုတ်ဘူး ကတ်လိုချင်တာပါ"),/40,000/);
  assert.doesNotMatch(ask("M999 နဲ့ ATOM ကတ်ယူမယ်",[third]),/195,000/);
  assert.match(ask("Robot MiFi + WiFi Card"),/ဘယ်ကတ်/);
});
test("natural mobility questions after a bundle never repeat prices",()=>{
  for(const s of ["နေရာစုံယူသွားလို့ရလား","နေရာစံု ယူသွားလို့ရလား","ဘယ်သွားသွားရလား","မြို့ပြောင်းသုံးလို့ရမလား","ရွာကိုယူသွားလို့ရလား","စက်က နေရာမရွေး သုံးရလား"]){
    assert.equal(bundleQuery(s,[third],"Robot MiFi တွဲဈေး"),undefined);
    assert.match(faq(s,"Robot MiFi တွဲဈေး"),/ခရီး/);
    assert.match(faq(s),/Location Unlock/);
  }
  assert.match(faq("နေရာတိုင်း လိုင်းမိလား"),/အာမမခံ/);
  assert.match(faq("Mytel ကတ် မြို့ပြောင်းသုံးလို့ရလား"),/ကန့်သတ်/);
  assert.match(faq("နေရာစုံပို့ပေးလား"),/ရက်/);
});
