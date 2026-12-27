import type { SupabaseClient } from "@supabase/supabase-js";

export function safeText(s:string) {
  if (/ငွေလွှဲ|ငွေဝင်|အော်ဒါ|လိပ်စာ|ငွေချေ|မှတ်ပုံတင်|ဘဏ်|password|otp|payment|order|refund|kpay|mmqr|https?:|@|(?:[0-9၀-၉][ .-]*){7}/i.test(s)) return "";
  return s.slice(0,240);
}

export async function recent(db:SupabaseClient|null,id:number,key:string) {
  const history:string[]=[];
  let last="";
  if (db) {
    const {data}=await db.from("telegram_support_events").select("speaker,body")
      .eq("chat_id",id).neq("event_key",key).gte("created_at",new Date(Date.now()-900000).toISOString())
      .order("created_at",{ascending:false}).limit(6);
    for (const row of data || []) {
      if (row.speaker==="staff" || /^\/(start|help|staff)|ဆိုင်ဆီ ပို့ပေးထား|^မင်္ဂလာပါဗျ/.test(row.body)) break;
      if (row.speaker==="bot") {
        if (!last) last=row.body;
        const ids=Array.from(String(row.body).matchAll(/unitshopmm\.com\/products\/(\d+)/g),m=>m[1]);
        if(ids.length) history.unshift("shown IDs "+ids.join(","));
        else if(safeText(row.body)) history.unshift("asked "+safeText(row.body));
      } else {
        const clean=safeText(row.body);
        if (!clean) break;
        history.unshift(clean);
      }
    }
  }
  return {last,history};
}

export function contextAdvice(text:string,history:string[],previous:string) {
  const q=text.replace(/\s/g,"");
  const network=/လိုင်း|ဖုန်းလှိုင်း|ဖုန်းလိုင်|ဆွဲအား|signal|အင်တာနက်|internet/i;
  if(!network.test(q) && !network.test(previous)) return;
  const indoor=/အိမ်ထဲ|အခန်းထဲ|အိမ်တွင်း|အထဲ|indoor/i.test(q);
  const cellular=/ဖုန်းလိုင်း|ဆင်းကတ်လိုင်း|simလိုင်း|ဖုန်းလှိုင်း|ဖုန်းလိုင်|ဖုန်လိုင်း|mobiledata|cellular|^လိုင်း/i;
  if (!indoor && cellular.test(q) && /မှသုံး|မှရ|မမိ|မရ|မရှိ|မပေါ်|မမီ|မလာ|မဲ့|မဲ|မသုံး|ပြတ်|မလို|မပါ/.test(q))
    return "SIM ကတ်ထည့်သုံးတဲ့ WiFi စက်က ဖုန်းလိုင်းလိုပါတယ်ရှင့်။ စက်ထားမယ့်နေရာမှာ အဲဒီ SIM လိုင်း လုံးဝမမိရင် အင်တာနက်သုံးလို့ မရပါဘူး။ တခြားလိုင်းမိရင် အဲဒီလိုင်းရဲ့ SIM ကတ်နဲ့ စမ်းကြည့်ပါနော်။";
  const outside=/အပြင်|အိမ်ပြင်|လမ်းပေါ်|outdoor/i.test(q);
  const carrier=/atom|အက်တမ်|mytel|မိုင်တယ်|u9|mpt|အမ်ပီတီ/i;
  const known=carrier.test([...history.filter(h=>!h.startsWith("asked ")),q].join(" "));
  if(indoor && outside && /မကောင်း|အားနည်း|မရ|မမိ|မိဘူး|ကျ|နှေး/.test(q))
    return "အပြင်မှာ လိုင်းကောင်းပြီး အိမ်ထဲမှာပဲ အားနည်းရင် နံရံတွေကြောင့် ဖြစ်နိုင်ပါတယ်ရှင့်။ စက်မဝယ်ခင် အဲဒီ SIM နဲ့ပဲ ပြတင်းပေါက်နားနဲ့ အခန်းထဲမှာ စမ်းနှိုင်းကြည့်ပါနော်။ "+
      (known?"ပြတင်းပေါက်နားမှာ လိုင်းပိုကောင်းလာလားရှင့်။":"အခု ဘယ်ဖုန်းလိုင်း သုံးနေလဲရှင့်။");
  if(/^[က-၏]+$/.test(q) && q.length < 36 && !/ဈေး|စျေး|လိပ်စာ|ဝယ်|ကတ်|အာမခံ|price|address/i.test(q) && previous.includes("ဘယ်မြို့နယ်") && !/မြို့နယ်.*လဲ/.test(q))
    return known?"အဲဒီ SIM နဲ့ အိမ်အပြင်မှာရော လိုင်းအားနည်းနေသလားရှင့်။":"အဲဒီနေရာမှာ ဘယ်ဖုန်းလိုင်းနဲ့ စမ်းထားပါသလဲရှင့်။";
}

