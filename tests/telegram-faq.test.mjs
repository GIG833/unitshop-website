import test from 'node:test';
import assert from 'node:assert/strict';
import {faq, shoppingAnswer, handoff, productAnswer} from '../src/features/telegram/support.ts';
const cases = [
['WiFi စက်က ဘယ်လိုအလုပ်လုပ်တာလဲ','SIM'],
['Fiber မတပ်ဘဲရလား','ကြိုး'],
['SIM Card ထည့်ရုံနဲ့ သုံးလို့ရလား','ဆက်တင်'],
['ဘယ် SIM Card သုံးလို့ရလဲ','လှိုင်း'],
['WiFi စက်ဝယ်ရင် လိုင်းကောင်းသွားမှာလား','အာမမခံ'],
['Speed ဘယ်လောက်ရမလဲ','အမြင့်ဆုံး'],
['Speed Test 20 Mbps','စမ်း'],
['Antenna များလေ လိုင်းပိုကောင်းလေလား','ဒီဇိုင်း'],
['Antenna ပါတဲ့ Router တိုင်း Location Lock မဟုတ်ဘူးလား','Unlock'],
['Location Unlock ဆိုတာဘာလဲ','ရွှေ့'],
['MiFi နဲ့ Router ဘာကွာလဲ','ဘက်ထရီ'],
['Portable MiFi ကို အပြင်သွားရင် သယ်သွားလို့ရလား','ခရီး'],
['Battery ဘယ်လောက်ခံလဲ','မော်ဒယ်'],
['၈၀၀၀ အားဘယ်လောက်ခံလဲ','၁၀ နာရီ'],
['10000mAh ကို ဘာလို့ရွေးသင့်လဲ','Power Bank'],
['WiFi တစ်လုံးကို လူဘယ်နှယောက်သုံးလို့ရလဲ','မော်ဒယ်'],
['Device 10 လုံး Support ဆို တစ်ချိန်တည်း 10 လုံး အမြဲတမ်း Speed အပြည့်ရမလား','မျှသုံး'],
['WiFi 6 ဆိုတာ Speed ပိုမြန်တာပဲလား','နည်းပညာ'],
['4G/5G Router ဆို 5G အမြဲရမှာလား','5G'],
['4G Router နဲ့ 4G/5G Router ဘာရွေးသင့်လဲ','ဘတ်ဂျက်'],
['Router ဝယ်ရင် အိမ်တိုင်း WiFi အခန်းတိုင်းမိလား','နံရံ'],
['Router ကို ဘယ်နေရာမှာထားရင်ကောင်းလဲ','မြင့်'],
['SIM ထဲမှာ Data ရှိပေမယ့် Internet မရဘူး','APN'],
['WiFi ချိတ်ထားပေမယ့် Internet မရတာနဲ့ WiFi မမိတာ တူလား','နာမည်'],
['Data Package တွေကို ဘယ်လိုရွေးပေးရမလဲ','ဗီဒီယို'],
['Unlimited ရလား','450,000'],
['ဒီစက်က ဘယ်နေရာမဆို လိုင်းကောင်းလား','မြို့နယ်'],
['ဒီစက်က ဘယ်လောက် Speed ရလဲ','အမြင့်ဆုံး'],
['ဝယ်ပြီးမှ မကြိုက်ရင် ပြန်လဲလို့ရလား','ပြင်မရမှ'],
['WiFi စက်ရွေးပေးပါ','သယ်သုံး'],
['ဆိုင်ကဘယ်နားမှာလဲ','၈ လမ်း'],['ဆိုင်ဖွင့်ချိန်','၅ နာရီခွဲ'],['နယ်ပို့ရင် ဘယ်နှရက်','၂–၄'],['ရန်ကုန် deli','၂–၃'],['refund ရလား','ငွေပြန်အမ်းခြင်း မရှိ'],['စက်မဟုတ်ဘူး ကတ် လိုချင်တာပါ','Flexinet'],['ကဒ်ပဲဝယ်မယ်','Minibus'],['SIM only','Supernet'],['ATOM Unlimited','220,000'],['Mytel unlimited သက်တမ်းတိုး','25,000'],['Unlimited ဆိုတာ','2 Mbps'],['အိမ်ရောက်ငွေချေရလား','COD'],['MMQR ရလား','screenshot'],['M27 အားခံလား','၁၀ နာရီ'],['အာမခံပါလား','ချို့ယွင်း']
];
for(const [q,expected] of cases) test(q,()=>{ assert.equal(handoff(q,''),undefined); assert.ok(faq(q)?.includes(expected),faq(q)||q) });
test('reply and staff',()=>{assert.match(faq('10GB ကုန်ရင်',faq('Unlimited ရလား')),/2 Mbps/); assert.ok(handoff('refund လုပ်ပေးပါ','')); assert.ok(handoff('/staff hi','')); assert.equal(faq('ကတ်မလိုဘူး စက်ပဲ'),undefined)});
const products = [0,120000,190000,210000].map((price,id)=>({id,price,is_active:id!==1,category_id:1,name_en:'M'+id}));
const catalog = {products,categories:[{id:1,name_en:'MiFi'}]};
test('live prices',()=>{assert.equal(productAnswer('M0',products),undefined); assert.equal(productAnswer('M1',products),undefined); assert.match(productAnswer('M2',products),/190,000/);assert.match(shoppingAnswer('သယ်သုံးဖို့ ၂ သိန်းအောက်',catalog),/M2/);assert.doesNotMatch(shoppingAnswer('သယ်သုံးဖို့ ၂ သိန်းအောက်',catalog),/M0|M1|M3/)});
