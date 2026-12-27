import type { Product } from "../catalog/data";

export const shop = "https://www.unitshopmm.com";


const hours = "ဆိုင်ဖွင့်ချိန် မနက် ၉ နာရီခွဲကနေ ညနေ ၅ နာရီခွဲအထိပါရှင့်။";
const address = "G.I.G Company Limited၊ အမှတ် 7A၊ အောင်ဇေယျ ၈ လမ်း၊ သုဝဏ္ဏဈေးအနီး၊ သင်္ဃန်းကျွန်း၊ ရန်ကုန်ပါရှင့်။\n" + hours + "\nဖုန်း 09780078055\nhttps://www.google.com/maps?q=16.8287080,96.2102567";
const warranty = "ငွေပြန်အမ်းခြင်း မရှိပါရှင့်။ အာမခံကာလအတွင်း အသုံးပြုသူကြောင့် မဟုတ်တဲ့ စက်ချို့ယွင်းမှုဆိုရင် အရင်ပြင်ပေးပါတယ်။ ပြင်မရမှ လဲပေးပါတယ်ရှင့်။";
const atom = "ATOM Unlimited — 220,000 ကျပ် (၂ လစာပါ)\nသက်တမ်းတိုးခ 15 Mbps — 38,000 ကျပ်၊ 30 Mbps — 45,000 ကျပ်";
const mytel = "Mytel Unlimited — 450,000 ကျပ် (၁ လစာပါ)\nသက်တမ်းတိုးခ 25,000 ကျပ်";
const rules: [RegExp, string][] = [
  [/ဘယ်လိုအလုပ်လုပ်|wifiစက်ဆိုတာ/, "SIM ကတ်ကနေ ဖုန်းအင်တာနက်လိုင်းယူပြီး WiFi အဖြစ် ပြန်လွှင့်ပေးတဲ့စက်ပါရှင့်။"],
  [/fiber|fibre|ဖိုင်ဘာ|ကြိုးမလို|ကြိုးမတပ်/, "SIM သုံးတဲ့ MiFi နဲ့ Router တွေက Fiber ကြိုးဆွဲစရာ မလိုပါဘူးရှင့်။ ဒေတာပါတဲ့ SIM နဲ့ ဖုန်းလိုင်းမိဖို့တော့ လိုပါတယ်။"],
  [/dataရှိ.*မရ|ဒေတာရှိ.*မရ|ဘေရှိ.*မရ|apn/, "SIM လိုင်းမိမမိနဲ့ ဒေတာသက်တမ်းကို အရင်စစ်ပေးပါရှင့်။ ဆက်မရရင် SIM နဲ့ စက်ကိုက်ညီမှု၊ APN အင်တာနက်ဆက်တင်ကိုပါ စစ်ရပါမယ်။ ဘယ် SIM သုံးထားလဲရှင့်။"],
  [/ချိတ်.*မရ|wifiမမိ|ဝိုင်ဖိုင်မမိ|internetမရ|အင်တာနက်မရ/, "WiFi နာမည်မပေါ်ရင် စက်နားကပ်ပြီး ပြန်ရှာကြည့်ပါရှင့်။ WiFi ချိတ်ပြီး အင်တာနက်မရရင် SIM လိုင်းနဲ့ ဒေတာသက်တမ်းကို စစ်ပေးပါ။ ဘယ်လိုဖြစ်နေလဲရှင့်။"],
  [/ထ(?:ည့်|ည့်)ရုံ|စိုက်ရုံ/, "စက်နဲ့ကိုက်တဲ့ SIM နဲ့ ဒေတာအစီအစဉ်ရှိရင် ကတ်ထည့်ပြီး ဆက်တင်ချိန်သုံးနိုင်ပါတယ်ရှင့်။"],
  [/ဘယ်(sim|ဆင်း|ကတ်|ကဒ်|operator)|ဘာ(sim|ဆင်း|ကတ်|ကဒ်).*သုံး|ကတ်စုံ|ကဒ်စုံ/, "စက်က လက်ခံတဲ့ လှိုင်းနှုန်းနဲ့ ကိုက်တဲ့ SIM ကို သုံးရပါတယ်။ သုံးမယ့်နေရာမှာ ဘယ်ဖုန်းလိုင်းက အကောင်းဆုံးမိလဲရှင့်။"],
  [/location(un)?lock|နေရာ(ပြောင်း|ရွှေ့)|ရွှေ့.*(ရလား|မရ|သုံး)|နေရာကန့်သတ်/, "UnitShop က Router အားလုံး Location Unlock ပါရှင့်။ တိုင်ပါတာနဲ့ နေရာကန့်သတ်တာ မဆိုင်ပါဘူး။ SIM ရဲ့ သတ်မှတ်ချက်အတိုင်း လိုင်းမိတဲ့ဒေသတွေမှာ ရွှေ့သုံးနိုင်ပါတယ်။"],
  [/(တိုင်|antenna).*(များ|ပိုကောင်း|လိုင်းကောင်း|ဆွဲအား)/, "တိုင်များတိုင်း လိုင်းပိုကောင်းတာ မဟုတ်ပါဘူးရှင့်။ တိုင်ဒီဇိုင်း၊ စက်က လက်ခံနိုင်တဲ့ ကွန်ရက်နဲ့ အဲဒီနေရာက လိုင်းအားပေါ်လည်း မူတည်ပါတယ်။"],
  [/speedtest|စပိ.*တက်စ်|20mbps.*အမြဲ/, "Speed Test ရလဒ်က စမ်းတဲ့အချိန်နဲ့ နေရာမှာရတဲ့နှုန်းပါ။ တခြားအချိန်မှာလည်း တူတူရမယ်လို့ အာမမခံနိုင်ပါရှင့်။"],
  [/wifi6|ဝိုင်ဖိုင်6/, "WiFi 6 က စက်နဲ့ ဖုန်းကြား ချိတ်ဆက်တဲ့ နည်းပညာပါ။ ထောက်ပံ့တဲ့ဖုန်းတွေ အများကြီးချိတ်တဲ့အခါ ပိုထိရောက်နိုင်ပါတယ်။ SIM လိုင်းအမြန်နှုန်းကိုတော့ အာမမခံပါဘူးရှင့်။"],
  [/4g.*5g.*(ရွေး|ဝယ်|ဘာကွာ|သင့်)/, "သုံးမယ့်နေရာမှာ 5G ရမရ၊ သုံးစွဲမှုပမာဏနဲ့ ဘတ်ဂျက်ပေါ်မူတည်ပါတယ်။ ဘယ်မြို့နယ်မှာ သုံးမှာလဲရှင့်။"],
  [/5g.*(အမြဲ|ရလား|ရမှာ|မိ|ပေါ်)/, "5G ရဖို့ စက်၊ SIM အစီအစဉ်နဲ့ သုံးမယ့်နေရာက ဖုန်းလိုင်း သုံးခုလုံး 5G ကို ထောက်ပံ့ဖို့လိုပါတယ်ရှင့်။"],
  [/အခန်း|အိမ်တိုင်း|တစ်အိမ်လုံး|တအိမ်လုံး/, "အိမ်အကျယ်၊ နံရံအထူနဲ့ စက်ထားတဲ့နေရာပေါ် မူတည်တာကြောင့် အခန်းတိုင်း တူတူမိမယ်လို့ အာမမခံနိုင်ပါရှင့်။"],
  [/ဘယ်(နေရာ|နား|မှာ).*ထား|ထားရင်ကောင်း/, "ဖုန်းလိုင်းကောင်းပြီး အတားအဆီးနည်းတဲ့ နေရာမှာထားပါ။ အိမ်အလယ်ပိုင်းက မြင့်တဲ့နေရာလေးမှာ စမ်းကြည့်ပါရှင့်။"],
  [/10လုံး.*(speed|မြန်|အပြည့်|အပြည့်)|10လုံး.*တစ်ချိန်/, "၁၀ လုံးချိတ်နိုင်တာပါရှင့်။ တစ်ပြိုင်တည်းသုံးရင် အင်တာနက်လိုင်းကို မျှသုံးရလို့ တစ်လုံးချင်းစီ အမြန်နှုန်းအပြည့် ရချင်မှရပါမယ်။"],
  [/speed|mbps|အမြန်နှုန်း|ဘယ်လောက်မြန်/, "စက်မှာရေးထားတာက အမြင့်ဆုံးရနိုင်တဲ့နှုန်းပါ။ တကယ်ရမယ့်နှုန်းက SIM၊ နေရာ၊ လိုင်းအားနဲ့ လူသုံးများတဲ့အချိန်ပေါ် မူတည်လို့ အတိအကျ အာမမခံနိုင်ပါရှင့်။"],
  [/လိုင်း.*(ကောင်း|မိ|ရလား|အား|သေချာ)|ဆွဲအား|coverage|signal/, "စက်တစ်လုံးတည်းနဲ့ နေရာတိုင်း လိုင်းကောင်းမယ်လို့ အာမမခံနိုင်ပါရှင့်။ SIM လိုင်းမိအားနဲ့ လူသုံးများချိန်ပေါ်လည်း မူတည်ပါတယ်။ ဘယ်မြို့နယ်မှာ သုံးမှာလဲရှင့်။"],
  [/mifi.*router.*(ကွာ|ရွေး)|router.*mifi.*(ကွာ|ရွေး)/, "MiFi က ဘက်ထရီပါလေ့ရှိပြီး သယ်သုံးဖို့လွယ်ပါတယ်။ အိမ်၊ ရုံး၊ ဆိုင်မှာ ထားသုံးဖို့ဆို Router က ပိုသင့်တော်ပါတယ်ရှင့်။"],
  [/သယ်သွား.*ရလား|ကား(ထဲ|ပေါ်).*သုံး.*ရလား|ခရီး.*သုံး.*ရလား/, "Portable MiFi ကို ကားပေါ်နဲ့ ခရီးသွားရင်း သယ်သုံးနိုင်ပါတယ်။ သွားတဲ့နေရာမှာ SIM လိုင်းမိဖို့တော့ လိုပါတယ်ရှင့်။"],
  [/10000.*(ရွေး|ကောင်း|ဝယ်သင့်|အားခံ)/, "ကြာကြာသယ်သုံးချင်ရင် 10,000mAh က သင့်တော်ပါတယ်။ တချို့မော်ဒယ်တွေမှာ ဖုန်းအားပြန်သွင်းပေးတဲ့ Power Bank လည်း ပါပါတယ်ရှင့်။"],
  [/battery|ဘက်ထရီ|ဘတ္ထရီ|အား.*ခံ|ဘယ်နှ.*နာရီ|အသုံးခံ/, "အားခံချိန်က မော်ဒယ်၊ ဘက်ထရီပမာဏ၊ လိုင်းအားနဲ့ ချိတ်သုံးတဲ့အရေအတွက်ပေါ် မူတည်ပါတယ်။ ဘယ်မော်ဒယ်လေးလဲရှင့်။"],
  [/ဘယ်နှ.*(ယောက်|လုံး|စက်)|ဘယ်လောက်ချိတ်|device.*limit/, "တစ်ပြိုင်တည်း ချိတ်လို့ရတဲ့အရေအတွက်က မော်ဒယ်အလိုက် ကွာပါတယ်။ ဖုန်းနဲ့ တခြားစက် စုစုပေါင်း ဘယ်နှလုံး ချိတ်ချင်လဲရှင့်။"],
  [/(package|ဒေတာ|data|ပက်ကေ့).*(ရွေး|ဘယ်လောက်သုံး|သင့်)/, "ဗီဒီယိုကြည့်တာ၊ CCTV နဲ့ Laptop ချိတ်တာပေါ်မူတည်ပြီး ဒေတာလိုအပ်ချက် ကွာပါတယ်။ တစ်လမှာ လူဘယ်နှယောက် သုံးမလဲရှင့်။"],
];

function mobility(q:string, previous:string) {
  const moving = /နေရာ(စုံ|စံု|တိုင်း|မရွေး|အနှံ့|မဆို)|ဘယ်နေရာ.*(မဆို|ဖြစ်ဖြစ်|သုံး)|ဘယ်သွားသွား|ဘယ်မြို့.*(မဆို|သုံး)|မြို့(စုံ|ပြောင်း|နယ်ပြောင်း)|တစ်?မြို့ကနေတစ်?မြို့|နယ်(သွား|ယူသွား)|နိုင်ငံအနှံ့|တစ်?နိုင်ငံလုံး|သွားလေရာ|အိမ်ပြောင်း|တစ်?နေရာတည်းပဲ|ယူသွား.*(ရလား|ရမလား|သုံး)|သယ်သွား.*(ရလား|ရမလား)|location(un)?lock|နေရာ(ပြောင်း|ရွှေ့|ကန့်သတ်|ကန့်သတ်)|ရွှေ့.*(ရလား|မရ|သုံး)/.test(q);
  if(!moving || /ပို့|deli|ဘယ်မှာထား|ဈေး|စျေး|ပြည်ပ|နိုင်ငံခြား/.test(q)) return;
  if(/လိုင်း.*(မိ|ကောင်း|ရလား|ရမလား)|signal|coverage|speed|ဆွဲအား/.test(q))
    return "နေရာရွှေ့သုံးလို့ရပေမယ့် နေရာတိုင်း လိုင်းမိမယ်လို့ အာမမခံနိုင်ပါရှင့်။ သုံးမယ့်မြို့နယ်နဲ့ SIM အမျိုးအစားလေး ပြောပေးပါနော်။";
  if(/ကတ်|ကဒ်|sim|mytel|မိုင်တယ်/.test(q) || /Mytel Minibus/.test(previous) && !/router|mifi|စက်/.test(q))
    return "စက်ကို ရွှေ့သုံးလို့ရပေမယ့် ကတ်အလိုက် နေရာကန့်သတ်ချက် ရှိနိုင်ပါတယ်ရှင့်။ ဘယ်ကတ်နဲ့ ဘယ်မြို့နယ်မှာ သုံးမှာလဲရှင့်။";
  const portable=/mifi|အိတ်ဆောင်/.test(q) || (!/router/.test(q) && /mifi/i.test(previous));
  return (portable ? "MiFi ကို ခရီးသွားရင် သယ်သုံးလို့ရပါတယ်ရှင့်။" :
    "ယူသွားပြီး နေရာရွှေ့သုံးလို့ရပါတယ်ရှင့်။ UnitShop က Router တွေက Location Unlock ပါ။") +
    (/တိုင်|antenna/.test(q)?" တိုင်ပါတာနဲ့ နေရာကန့်သတ်တာ မဆိုင်ပါဘူး။":"") +
    " သွားမယ့်နေရာမှာ ကိုယ်သုံးတဲ့ SIM လိုင်းမိဖို့နဲ့ ကတ်က အဲဒီနေရာမှာ သုံးခွင့်ရှိဖို့ လိုပါတယ်။";
}

export function faq(input: string, previous = ""): string | undefined {
  const text = input.trim().toLowerCase();

  const q = text.replace(/[၀-၉]/g,d=>String(d.charCodeAt(0)-4160)).replace(/[\s,။?၊!\u200c\u200b-]/g,"");
  if (/ပို့ခ|delifee|deliveryfee/.test(q)) return offerHelp(input,"ပို့ခကို ဆိုင်နဲ့ စစ်ပေးနိုင်ပါတယ်ရှင့်။ ဘယ်မြို့နယ်ကို ပို့ရမလဲရှင့်။");
  if (/refund|exchange|ပြန်လဲ|ပြန်လှယ်|ပြန်အမ်း|ငွေပြန်|ပိုက်ဆံပြန်|မကြိုက်|warranty|အာမခံ|ပြင်ပေး/.test(q) && !/လိုင်း|speed|အားခံ/.test(q)) return warranty;
  if (/လိပ်စာ|လိပ်စါ|ဆိုင်.*(ဘယ်နား|ဘယ်မှာ|ဘယ်နေရာ|လာယူ|လာဝယ်)|အခုလာမလို့|မြေပုံ|ဖုန်းနံပါတ်|ဆက်သွယ်|address|map|^location$|shoplocation|phone(number)?$/.test(q)) return address;
  if (/ဖွင့်ချိန်|ဖွင့်ချိန်|ပိတ်ချိန်|ဆိုင်.*(ဖွ|ပိတ်|နာရီ)|openinghours|shophours/.test(q)) return hours;
  const cod = /cod|ရောက်မှ.*(ငွေ|ချေ|ရှင်း)|ရောက်ငွေချေ/.test(q);
  if (/deli|ပို့ပေး|ပို့ရင်|ဘယ်နှ.*ရက်|ဘယ်လောက်ကြာ|ပို့ဆောင်/.test(q) && !/ပို့ခ|delifee|deliveryfee|package|သက်တမ်း|အာမခံ/.test(q))
    return (cod ? "အိမ်ရောက်ငွေချေ ရပါတယ်ရှင့်။\n" : "") + "ရန်ကုန်မြို့တွင်း ၂–၃ ရက်၊ နယ်ဘက် ၂–၄ ရက်ခန့် ကြာပါတယ်ရှင့်။";
  if (cod && !/mmqr/.test(q)) return "အိမ်ရောက်ငွေချေ ရပါတယ်ရှင့်။ Website မှာ မှာတဲ့အခါ COD ကို ရွေးပေးပါ။";
  const travel=mobility(q,previous);
  if(travel) return travel;
  if (/unlimited|အန်လီမိတက်|အကန့်အသတ်မဲ့|အကန့်အသတ်မဲ့/.test(q) || (previous.includes("Unlimited —") && /သက်တမ်း|ဘယ်နှgb|ကန့်သတ်|10gb/.test(q))) {
    if (/ကန့်သတ်ချက်|ကန့်သတ်ချက်|10gb|ဘယ်နှgb|ဘယ်လောက်gb|ကုန်ရင်|တစ်နေ့|နေ့စဉ်|ဆိုတာ/.test(q))
      return "နေ့စဉ် 10 GB အစီအစဉ်မှာ 10 GB ပြည့်ရင် 2 Mbps နဲ့ ဆက်သုံးနိုင်ပါတယ်။ ကိုယ်ရွေးထားတဲ့ကတ်မှာ ဒီစည်းကမ်း အကျုံးဝင်မဝင် ဆိုင်နဲ့ စစ်ပေးပါရှင့်။";
    const a = /atom|အက်တမ်/.test(q), m = /mytel|မိုင်တယ်|မိုင်တဲ/.test(q);
    return "ကတ်သီးသန့်ဈေးပါရှင့်။\n" + (a === m ? atom + "\n\n" + mytel : a ? atom : mytel);
  }
  if (/(8000|m27)/.test(q) && /အား|ခံ|battery|နာရီ|ဘက်ထရီ/.test(q)) return "8,000mAh က ပုံမှန် ၁၀ နာရီဝန်းကျင် အသုံးခံပါတယ်ရှင့်။ လိုင်းအား၊ ချိတ်ထားတဲ့ဖုန်းအရေအတွက်နဲ့ အသုံးပြုမှုအလိုက် ကွာနိုင်ပါတယ်။";
  if (/စက်.*ရွေးပေး|ဘာ(ဝယ်|ရွေး|သုံး).*ကောင်း|ဘာဝယ်သင့်/.test(q)) return useQuestion;
  for (const [pattern,answer] of rules) if (pattern.test(q)) return answer;
  if (/ကတ်|ကဒ်|ဆင်းမ်|simcard|simonly|^sim$|simပဲ|wifiကဒ|cards?|flexinet|minibus|supernet|စက်ရှိပြီးသား|sim(ပဲ|သီး|ဈေး|စျေး|လိုချင်)/.test(q)
      && !/(?:ကတ်|ကဒ်)(မလို|မဟုတ်|မပါ|စိုက်|ထည့်|ထည့်)|simrouter|စက်သီး|စက်ပဲ|သက်တမ်း|ငွေဖြည့်|ငွေဖြည့်|package|visa|credit|debit/.test(q)) {
    const cards = [
      {match:/atom|အက်တမ်|flexinet/,line:"ATOM Flexinet — 40,000 ကျပ်"},
      {match:/mytel|မိုင်တဲ|မိုင်တယ်|minibus/,line:"Mytel Minibus — 40,000 ကျပ်"},
      {match:/u9|ယူနိုင်း|supernet/,line:"U9 Supernet Lite — 50,000 ကျပ်"}
    ];
    const selected = cards.filter(c=>c.match.test(q));
    return "WiFi ကတ်သီးသန့်ဈေးပါရှင့်။\n" + (selected.length ? selected : cards).map(c=>c.line).join("\n") +
      (selected.length===1 && selected[0]===cards[1] ? "\nမြို့နယ်အလိုက် စစ်ဖို့လိုပါတယ်။ ဘယ်မြို့နယ်မှာ သုံးမှာလဲရှင့်။" : "\nUnlimited ကတ်ဈေးလည်း မေးနိုင်ပါတယ်ရှင့်။");
  }
  if (/^(\/start(?: .*)?|\/help|hi|hello|မင်္ဂလာပါ)$/.test(text))
    return "မင်္ဂလာပါဗျ။ ဈေးနှုန်းနဲ့ ပစ္စည်းအကြောင်း သိချင်ရင် မော်ဒယ်နာမည် ဒါမှမဟုတ် «တိုင်ပါတာရှိလား»၊ «သယ်သုံးဖို့ WiFi ပြပေးပါ» လို့ မေးလို့ရပါတယ်။ COD၊ MMQR နဲ့ Promotion အကြောင်းလည်း မေးနိုင်ပါတယ်။ ဆိုင်ကို တိုက်ရိုက်မေးချင်ရင် /staff နောက်မှာ မေးခွန်းရေးပေးပါ။";
  // Only answer general policy questions. Personal payment or order issues need staff.
  if (/^(cod|mmqr|ငွေပေးချေမှု|payment methods)[ ?။]*$/i.test(text) || /^(cod|mmqr)\s*(ရလား|ရပါသလား|ရလားဗျ)[?။ ]*$/.test(text))
    return "Website မှာ COD နဲ့ MMQR ရပါတယ်။ MMQR နဲ့ပေးချေရင် screenshot တင်ပေးပါ။ ဆိုင်က ငွေဝင်စစ်ဆေးပြီး အတည်ပြုပေးပါတယ်။";
  if (/^(promotion|promotions|ပရိုမိုးရှင်း)[ ?။]*$/.test(text))
    return "လက်ရှိ Promotion တွေကို Website ပင်မစာမျက်နှာမှာ ကြည့်နိုင်ပါတယ်။ သက်ဆိုင်တဲ့ လျှော့ဈေးကို ဆိုင်က နောက်ဆုံးဘောက်ချာမှာ တွက်ပေးပါတယ်။\n" + shop;
}

export function productAnswer(input: string, products: Product[]): string | undefined {
  const text = input.normalize("NFKC").toLowerCase();
  if (/refund|warranty|repair|signal|coverage|speed|delivery|order|ငွေလွှဲ|အာမခံ|ပြုပြင်|လိုင်း|ရွာ|ပို့ခ|ပြန်လဲ|အော်ဒါ|လျှော့/.test(text)) return;
  const tokens = text.match(/[a-z0-9]+/g) ?? [];
  const models = tokens.filter(token => /[a-z]/.test(token) && /[0-9]/.test(token));
  const matches = products.filter(product => {
    if (!product.is_active || !(product.price > 0)) return false;
    const names = [product.name_en, product.name_mm].filter((s): s is string => !!s?.trim());
    return names.some(name => {
      const normalized = name.normalize("NFKC").toLowerCase().trim();
      const words: string[] = normalized.match(/[a-z0-9]+/g) ?? [];
      return normalized === text.trim() || (models.length > 0 && models.every(model => words.includes(model)));
    });
  });
  if (!matches.length) return;
  return matches.slice(0, 4).map(product => [
    product.name_mm || product.name_en,
    new Intl.NumberFormat("en-US").format(product.price) + " ကျပ်",
    (product.description_mm || product.description_en || "").slice(0, 400),
    shop + "/products/" + product.id,
  ].filter(Boolean).join("\n")).join("\n\n").slice(0, 3900);
}

type Use = "portable" | "home";
const portableWords = /portable|mifi|pocket|သယ်|အိတ်ဆောင်|ခရီး|အပြင်|ကားပေါ်|car\s/;
const homeWords = /အိမ်|အထိုင်|တစ်နေရာ|တနေရာ|home/;
const antennaWords = /antenna|တိုင်|အင်တင်နာ|အင်တဲနာ/;
const bankWords = /power\s*bank|ပါဝါဘဏ်|ပါဝါဘန့်|ဖုန်း.*အား.*သွင်း/;
const useQuestion = "အိမ်မှာ တစ်နေရာတည်းထားသုံးဖို့လားဗျ၊ အပြင်သွားရင် သယ်သုံးဖို့လား?";
const staffOffer = "ဆိုင်က စစ်ပေးစေချင်ရင် ဒီစာကို Reply နှိပ်ပြီး «ဆိုင်ကိုမေးပေးပါ» လို့ ပို့ပေးပါဗျ။";

export function offerHelp(input: string, message: string) {
  return message + "\n\n" + staffOffer + "\nမေးထားတာ — " + input.slice(0, 450);
}

export function handoff(input: string, previous: string) {
  if (input.startsWith("ဆိုင်ကိုမေးပေးပါ — ")) return input.slice("ဆိုင်ကိုမေးပေးပါ — ".length);
  if (/^\/staff(?:\s|$)/i.test(input)) return input.replace(/^\/staff\s*/i, "") || "ဝန်ထမ်းနဲ့ ပြောချင်ပါတယ်။";
  if (/^(?:ဆိုင်ကိုမေးပေးပါ|ဝန်ထမ်းနဲ့ပြောချင်ပါတယ်)[။ ]*$/.test(input.replace(/\s/g,"")))
    return previous.split("\nမေးထားတာ — ")[1] || input;
  if (/ငွေပြန်အမ်းပေး|ငွေပြန်တောင်း|ငွေလွှဲထား|ငွေဝင်ပြီလား|အော်ဒါ.*(ဘယ်ရောက်|စစ်ပေး|ဖျက်)|refund.*(order|လုပ်ပေး|တောင်း|status)|my order/i.test(input)) return input;
}

export function shoppingAnswer(input: string, catalog: {products: Product[]; categories: {id:number; name_en:string}[]}, previous = "") {
  const text = input.normalize("NFKC").toLowerCase();
  if (/စက်သီးသန[့််]*|စက်ချည်း|စက်ပဲ|device only/.test(text)) {
    const links = [...previous.matchAll(/https:\/\/www\.unitshopmm\.com\/products\/(\d+)/g)];
    const prior = links.length === 1 ? catalog.products.find(p => p.is_active && p.price > 0 && p.id === Number(links[0][1])) : undefined;
    const listing = productAnswer(input, catalog.products) || (prior && productAnswer(prior.name_en, [prior]));
    if (listing) return offerHelp(input + " " + (prior?.name_en || ""), "Website မှာ ဖော်ပြထားတဲ့ဈေးပါဗျ။ SIM ပါဝင်မှုကို ဆိုင်က အတည်ပြုပေးနိုင်ပါတယ်။\n" + listing);
    return "ဘယ်စက်လေးရဲ့ စက်သီးသန့်ဈေးကို ကြည့်ချင်လဲဗျ။ စက်ပုံလေးပို့ပေးလည်း ရပါတယ်။";
  }
  if (/အာမခံ|ပြန်လဲ|ပြုပြင်|refund|warranty|အော်ဒါ|ပို့ခ|delivery/.test(text)) return;
  if (/(လိုင်း|signal|coverage).*(သေချာ|အာမခံ|အမြန်နှုန်း)|ရွာ.*လိုင်း/.test(text))
    return offerHelp(input, "လိုင်းရနှုန်းက SIM နဲ့ သုံးမယ့်နေရာပေါ် မူတည်ပါတယ်ဗျ။");
  const digits = text.replace(/[၀-၉]/g, digit => String(digit.charCodeAt(0) - 0x1040)).replace(/,/g, "");
  const lakh = digits.match(/(တစ်|တ|နှစ်|သုံး|လေး|ငါး|\d+(?:\.\d+)?)\s*သိန်း/);
  const lakhValues: Record<string,number> = {တစ်:1,တ:1,နှစ်:2,သုံး:3,လေး:4,ငါး:5};
  const budget = lakh ? (lakhValues[lakh[1]] || Number(lakh[1])) * 100000 : Number(digits.match(/(?:under|budget)\s*(\d{4,})/)?.[1] || digits.match(/(\d{4,})\s*(?:ကျပ်|ks|mmk|အောက်|မကျော်|လောက်ပဲ)/)?.[1]);
  const hasBudget = /အောက်|ဘတ်ဂျက်|budget|under|မကျော်|လောက်ပဲ/.test(text);
  if (hasBudget && !budget)
    return offerHelp(input, "ဘတ်ဂျက်နဲ့ ကိုက်တဲ့ မော်ဒယ်ကို ဆိုင်က စစ်ပေးနိုင်ပါတယ်ဗျ။");
  let use: Use | undefined;
  if (portableWords.test(text)) use = "portable";
  else if (homeWords.test(text)) use = "home";

  if (!use && /router|ရောက်တာ|ရောက်တာစက်|ရောက်တာစျေး/.test(text) && /ဈေး|စျေး|စျေ|စျေးနှုန်း|price|ဘယ်လောက်/.test(text) && !/[a-z]+[0-9]/i.test(text)) use = "home";
  const antenna = antennaWords.test(text);
  const bank = bankWords.test(text);
  if (!use && (antenna || bank)) {
    if (previous.startsWith("သယ်သုံးဖို့")) use = "portable";
    if (previous.startsWith("အိမ်သုံးအတွက်")) use = "home";
  }
  const models = (text.match(/[a-z0-9]+/g) || []).filter(word => /[a-z]/.test(word) && /[0-9]/.test(word));
  if (!use && !antenna && !bank && !models.length && /လိုင်း|လိုင်းရ|လှိုင်း|signal|coverage|wifi|ဝိုင်ဖိုင်|ဝိုင်ဖိုင်း|စက်.*ပြပေး/.test(text)) return useQuestion;
  if (!use && !antenna && !bank) return;
  const category = new Map(catalog.categories.map(c => [c.id, c.name_en.trim().toLowerCase()]));
  const products = catalog.products.filter(p => {
    const words: string[] = p.name_en.toLowerCase().match(/[a-z0-9]+/g) || [];
    if (!models.every(model => words.includes(model))) return false;
    const group = category.get(p.category_id);
    if (hasBudget && (p.price > budget || (p.price === budget && /အောက်|under/.test(text)))) return false;
    if (!(p.price > 0) || !p.is_active || !["mifi", "routers"].includes(group || "")) return false;
    const info = [p.name_en,p.name_mm,p.description_en,p.description_mm].join("\n").toLowerCase();
    const portable = group === "mifi" || /pocket wi-?fi|portable router/.test(p.name_en.toLowerCase());
    if ((use === "portable" && !portable) || (use === "home" && portable)) return false;
    if (antenna && (!antennaWords.test(info) || /(?:no|without|internal) (?:external )?antennas?|antenna (?:port|connector)|တိုင်မပါ/.test(info))) return false;
    if (bank && (!bankWords.test(info) || /(?:no|without) power\s*bank|ပါဝါဘဏ်မပါ/.test(info))) return false;
    return true;
  }).sort((a,b) => a.price-b.price || a.id-b.id);
  if (!products.length) return offerHelp(input, "အဲဒီအချက်တွေနဲ့ ကိုက်ညီတဲ့စက်ကို လက်ရှိ Website စာရင်းထဲမှာ အတည်မပြုနိုင်သေးပါဘူးဗျ။");
  const lead = use === "portable" ? "သယ်သုံးဖို့ " : use === "home" ? "အိမ်သုံးအတွက် " : "";
  const feature = [antenna && "တိုင်ပါတဲ့", bank && "Powerbank ပါတဲ့"].filter(Boolean).join("၊ ");
  return lead + feature + " WiFi စက်တွေထဲက ဈေးသက်သာတဲ့ဘက်က စပြီး ပြပေးထားပါတယ်ဗျ။\n\n" +
    products.slice(0,3).map(p => p.name_en + " — " + p.price.toLocaleString("en-US") + " ကျပ်\n" + shop + "/products/" + p.id).join("\n\n");
}


// A device plus a SIM is a two-item quote. Resolve it before the card FAQ.
const compact = (s:string) => s.toLowerCase().replace(/[၀-၉]/g,d=>String(d.charCodeAt(0)-4160)).replace(/[\s၊။,?+\u200b-]/g,"");
const cardWords = /ကတ်|ကဒ်|ကပ်|ဆင်းမ်|ဆင်းကတ်|sim|card|flexinet|မိုင်တယ်ကဒ|minibus|supernet/;
const deviceWords = /စက်|mifi|router|robot|ရိုဘော့|ရိုဘုတ်|မိုင်ဖိုင်|[a-z]+\d{2,}/;
const pairWords = /တွဲ|တစ်ခါတည်း|တခါတည်း|ပေါင်း|အပါ|အတွဲ|နှစ်ခုလုံး|နှစ်မျိုးလုံး|စုံလိုက်|အစုံ|bundle|combo/;
const single = /သီးသန|မဟုတ်|မလို|ရှိပြီး|ကတ်ပဲ|ကဒ်ပဲ|စက်ပဲ|ကတ်ချည်း|စက်ချည်း|only|ကတ်မပါ|ကဒ်မပါ/;
const carriers = [
  {name:"ATOM Flexinet",match:/atom|အက်တမ်|အက်တောမ်|flexinet/,sku:/flexinet/},
  {name:"Mytel Minibus",match:/mytel|မိုင်တယ်|မိုင်တဲ|minibus/,sku:/minibus/},
  {name:"U9 Supernet Lite",match:/u9|ယူနိုင်း|supernet/,sku:/supernetlite/}
];

function asksPair(q:string) {
  return !single.test(q) && ((cardWords.test(q) && (pairWords.test(q) ||
    (deviceWords.test(q) && /နဲ့|နှင့်|ယူ|ဝယ်|ဘယ်လောက်|ဈေး|စျေး|ပါလား|ပါပြီး|and/.test(q)))) ||
    (deviceWords.test(q) && /တွဲ|အစုံ|bundle|combo/.test(q)));
}

export function bundleQuery(input:string,history:string[],previous:string) {
  const q=compact(input);
  if(mobility(q,previous)) return;
  if(single.test(q) || /unlimited|အန်လီ|အကန့်အသတ်မဲ့|သက်တမ်း|ပြန်လဲ|အာမခံ|ပို့ခ|လိပ်စာ|ငွေ|cod|mmqr|ထည့်|ထည့်|စိုက်|ဘယ်လို|မရဘူး|ပြင်ပေး|refund/.test(q)) return;
  const prior:string[]=[];
  for (const h of history.slice().reverse()) {
    if(h.startsWith("shown IDs ") || h.startsWith("asked ")) continue;
    const old=compact(h);
    if(single.test(old) || /unlimited|အာမခံ|ပို့ခ|လိပ်စာ|ငွေ/.test(old)) break;
    prior.push(old);
  }
  const explicit=asksPair(q) || (input.includes("+") && deviceWords.test(q) && cardWords.test(q));
  const continuation=prior.some(asksPair) || /စက်နဲ့ကတ်|တွဲဈေး/.test(previous);
  const follow=carriers.some(c=>c.match.test(q)) || deviceWords.test(q) || /ဘယ်လောက်|ဈေး|စျေး|စုစုပေါင်း|ပထမ|ဒုတိယ/.test(q);
  if(!explicit && (cardWords.test(q) && !deviceWords.test(q) && /ဈေး|စျေး|ဘယ်လောက်/.test(q))) return;
  if(!explicit && !(continuation && follow)) return;
  return {q,prior,previous};
}

export function bundleAnswer(request:NonNullable<ReturnType<typeof bundleQuery>>, catalog:{products:Product[];categories:{id:number;name_en:string}[]}) {
  const {q,prior,previous}=request;
  const group=(p:Product)=>catalog.categories.find(c=>c.id===p.category_id)?.name_en.trim().toLowerCase();
  const active=catalog.products.filter(p=>p.is_active && Number(p.price)>0);
  const devices=active.filter(p=>["mifi","routers"].includes(group(p)||""));
  const byModel=(s:string)=>devices.filter(p=>{
    const name=compact(p.name_en);
    if(name.includes("robot")) return /robot|ရိုဘော့|ရိုဘုတ်/.test(s);
    if(name.includes("minipro")) return /minipro/.test(s);
    const codes=p.name_en.toLowerCase().match(/\b[a-z]+\d+[a-z]*\b/g)||[];
    return codes.some(code=>new RegExp("(?<![a-z0-9])"+code+"(?![0-9])").test(s.replace(/mifi|router|dnxt/g,""))) ||
      (s.includes("3000mah") && name==="mifi3000mah");
  });
  let models=byModel(q);
  const named=/[a-z]+\d{2,}|robot|ရိုဘော့|ရိုဘုတ်|mini(pro)?|\d+mah/.test(q.replace(/u9|wifi6/g,""));
  if(!models.length && !named) {
    const links=[...previous.matchAll(/unitshopmm\.com\/products\/(\d+)/g)].map(m=>Number(m[1]));
    const shown=links.map(id=>devices.find(p=>p.id===id)).filter(p=>p!==undefined);
    if(shown.length===1 || /ပထမ|ဒုတိယ/.test(q)) models=shown.slice(/ဒုတိယ/.test(q)?1:0,/ဒုတိယ/.test(q)?2:1);
    else if(!shown.length && previous.includes("ဘယ်ကတ်နဲ့ တွဲ")) models=byModel(compact(previous));
    else if(!shown.length) for(const h of prior) {
      models=byModel(h);
      if(models.length) break;
    }
  }
  let selected=carriers.filter(c=>c.match.test(q));
  if(!selected.length && previous.includes("ကတ်ကို ဘယ်စက်လေး")) selected=carriers.filter(c=>c.match.test(compact(previous)));
  if(!selected.length) for(const h of prior) {
    selected=carriers.filter(c=>c.match.test(h));
    if(selected.length) break;
  }
  if(/(?:[2-9]|နှစ်|သုံး|လေး)(?:လုံး|ကတ်|ကဒ်)/.test(q)) return "စက်နဲ့ကတ် တွဲဈေးတွက်ဖို့ စက်တစ်လုံးနဲ့ ကတ်တစ်ကတ်စီ ယူမှာလားရှင့်။";
  if(models.length!==1) return (selected.length===1?selected[0].name+" ကတ်ကို ":"စက်နဲ့ကတ် တွဲဝယ်လို့ရပါတယ်ရှင့်။ ")+
    "ဘယ်စက်လေးနဲ့ တွဲချင်ပါသလဲရှင့်။ "+devices.filter(p=>/robot|m212/i.test(p.name_en)).map(p=>/robot/i.test(p.name_en)?"Robot MiFi":"M212").join(" / ");
  const device=models[0];
  const title=/robot/i.test(device.name_en)?"Robot MiFi":/\bM212\b/i.test(device.name_en)?"M212 MiFi":device.name_en;
  if(selected.length!==1) return title+" ကို ဘယ်ကတ်နဲ့ တွဲချင်ပါသလဲရှင့်။ ATOM၊ Mytel၊ U9 ထဲက ကိုယ့်နေရာမှာ လိုင်းကောင်းတာလေး ပြောပေးပါနော်။";
  const carrier=selected[0];
  const cards=active.filter(p=>group(p)==="wifi cards" && carrier.sku.test(compact(p.name_en)) && !/unlimited/i.test(p.name_en));
  if(cards.length!==1 || /exclusive|bundle|included sim|sim included/i.test(device.description_en||""))
    return offerHelp(q,"ဒီစက်နဲ့ကတ် တွဲသုံးနိုင်မနိုင်နဲ့ ဈေးကို ဆိုင်က စစ်ပေးနိုင်ပါတယ်ရှင့်။");
  const card=cards[0];
  const price=(n:number)=>Number(n).toLocaleString("en-US")+" ကျပ်";
  const starter=carrier===carriers[0] && /136\s*gb/i.test(card.description_en||"") && /30[- ]day/i.test(card.description_en||"");
  return title+" နဲ့ "+carrier.name+" ကတ် တွဲဈေး စုစုပေါင်း "+price(Number(device.price)+Number(card.price))+" ပါရှင့်။\n"+
    title+" — "+price(device.price)+"\n"+carrier.name+" — "+price(card.price)+
    (starter?"\nကတ်မှာ 136GB ပါပြီး ရက် ၃၀ သုံးလို့ရပါတယ်။":"")+
    (carrier===carriers[1]?"\nMytel ကတ်အတွက် သုံးမယ့်မြို့နယ်ကို အရင်စစ်ပေးရပါတယ်။":"")+
    "\nhttps://unitshopmm.com/products/"+device.id+"\nhttps://unitshopmm.com/products/"+card.id;
}
