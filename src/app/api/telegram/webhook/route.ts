import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { loadCatalog } from "@/features/catalog/data";
import { bundleAnswer, bundleQuery, faq, productAnswer, shoppingAnswer, handoff, offerHelp } from "@/features/telegram/support";

import { createServerSupabaseClient } from "@/lib/supabase/server";
import { aiShopping, contextAdvice, recent, similarIntro } from "@/features/telegram/assistant";

type Message = {
  message_id: number;
  date: number;
  chat: { id: number; type: string; first_name?: string; last_name?: string; username?: string };
  from?: { id: number; is_bot?: boolean };
  text?: string;
  caption?: string;
  photo?: {file_id: string; width: number; file_size?: number}[];
  reply_to_message?: { from?: { id: number }; text?: string; caption?: string; forward_origin?: unknown };
};

export async function POST(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  const staff = process.env.TELEGRAM_SUPPORT_CHAT_ID?.trim();
  if (!token || !secret || !staff) return new Response(null, { status: 503 });
  const received = Buffer.from(request.headers.get("x-telegram-bot-api-secret-token") || "");
  const expected = Buffer.from(secret);
  if (received.length !== expected.length || !timingSafeEqual(received, expected))
    return new Response(null, { status: 403 });

  const { message }: { message?: Message } = await request.json();
  const db = process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL ? createServerSupabaseClient() : null;
  if (!message?.chat || message.from?.is_bot) {
    // The signed deployment probe runs once per trial. No messages are sent.
    if (!message && new URL(request.url).search === "" && new URL(request.url).hostname === "unitshopmm.com") {
      await aiShopping(db,"dialogue-check-v2",0,"ရန်ကင်းပါ။ အပြင်မှာလိုင်းကောင်းတယ် အိမ်ထဲမကောင်းတာ",
        {products:[],categories:[]},token,undefined,["အိမ်ထဲမှာ လိုင်းသိပ်မကောင်းဘူး","asked ဘယ်မြို့နယ်မှာ သုံးမှာလဲရှင့်။"],faq);
    }
    return new Response(null);
  }
  const eventKey = message.chat.id + "/" + message.message_id;
  let outcome: "answered" | "unanswered" | "handoff" = "answered";

  async function send(chat: number | string, text: string, prompt: boolean | string[][] = false) {
    const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, ...(Array.isArray(prompt) ? {reply_markup: {keyboard:prompt.map(row=>row.map(text=>({text}))),resize_keyboard:true,one_time_keyboard:true}} : prompt ? {reply_markup: {force_reply: true}} : {}), link_preview_options: { is_disabled: true } }),
    });
    if (!response.ok) throw new Error("Telegram delivery failed");
    if (!db || String(chat) === staff) return;
    const staffReply = String(message?.chat.id) === staff;
    const saved = await db.from("telegram_support_events").upsert({
      event_key: eventKey + "/reply", chat_id: chat, speaker: staffReply ? "staff" : "bot", body: text,
    }, { onConflict: "event_key", ignoreDuplicates: true });
    if (saved.error) console.error("Telegram reply history unavailable", saved.error.code);
    if (!staffReply) {
      const updated = await db.from("telegram_support_events").update({ outcome }).eq("event_key", eventKey);
      if (updated.error) console.error("Telegram question status unavailable", updated.error.code);
    }
  }

  const text = (message.text || message.caption)?.trim();
  if (String(message.chat.id) === staff) {
    const reply = message.reply_to_message;
    const customer = (reply?.text || reply?.caption)?.match(/^UnitShop inquiry #([1-9]\d*)\n/)?.[1];
    if (customer && text && !reply?.forward_origin && String(reply?.from?.id) === token.split(":")[0])
      await send(customer, text);
  } else if (message.chat.type === "private") {
    const id = message.chat.id;
    const photo = message.photo?.at(-1)?.file_id;
    const question = text || (photo ? "ပုံထဲက ပစ္စည်းဈေး မေးထားပါတယ်။" : "");
    const questionKey = !photo && text ? text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").slice(0,4000) : null;
    const recorded = await db?.from("telegram_support_events").upsert({
      event_key: eventKey, chat_id: id, speaker: "customer", body: text || (photo ? "[ဓာတ်ပုံ]" : "[မီဒီယာ]"),
      question_key: questionKey, display_name: [message.chat.first_name, message.chat.last_name].filter(Boolean).join(" ") || message.chat.username || null,
      created_at: new Date(message.date * 1000).toISOString(),
    }, { onConflict: "event_key", ignoreDuplicates: true });
    if (recorded?.error) console.error("Telegram question history unavailable", recorded.error.code);
    if (!question) {
      outcome = "unanswered";
      await send(id, "ရှာနေတဲ့စက်ပုံလေး ပို့ပေးလို့ရပါတယ်ဗျ။");
      return new Response(null);
    }
    const reply = message.reply_to_message;
    const context = await recent(db,id,eventKey).catch(()=>({last:"",history:[]}));
    const previous = !reply?.forward_origin && String(reply?.from?.id) === token.split(":")[0] ? reply?.text || "" : context.last;
    const inquiry = handoff(question, previous);
    async function relayPhoto(fileId: string) {
      const response = await fetch("https://api.telegram.org/bot" + token + "/sendPhoto", {
        method:"POST", headers:{"content-type":"application/json"},
        body:JSON.stringify({chat_id:staff,photo:fileId,caption:"UnitShop inquiry #"+id+"\n"+question.slice(0,900)}),
      });
      if (!response.ok) throw new Error("Telegram photo handoff failed");
    }
    if (inquiry) {
      outcome = "handoff";
      if (photo) await relayPhoto(photo);
      else await send(staff, "UnitShop inquiry #" + id + "\n" + inquiry.slice(0, 3900));
      await send(id, "မေးခွန်းကို ဆိုင်ဆီ ပို့ပေးထားပါပြီဗျ။ ဒီ Chat ထဲမှာ ပြန်လည်ဖြေကြားပေးပါမယ်။");
      return new Response(null);
    }
    const bundle = photo ? undefined : bundleQuery(question, context.history, previous);
    let answer = photo || bundle ? undefined : faq(question, previous);
    // Keep transactional answers and explicit menu choices deterministic.
    const fixed = /အာမခံ|ငွေ|ပြန်လဲ|ပို့ခ|ပို့ဆောင်|ပို့ရင်|လိပ်စာ|သက်တမ်း|unlimited|mmqr|cod|ဘောက်ချာ|ဖုန်းနံပါတ်|ဆိုင်ဖွ|ဆိုင်ပိတ်|promotion|delivery|warranty|refund|address|^ဈေးကြည့်ရန်|^router ဈေးပြပါ$|^သယ်သုံးဖို့ wifi$|^wifi ကတ်ဈေး$|^hi$|^hello$|^မင်္ဂလာပါ$/i.test(question);
    const advice = !photo && !fixed && !bundle ? contextAdvice(question,context.history,previous) : undefined;
    const consult = !!photo || (!bundle && !fixed && !answer?.includes("ကတ်သီးသန့်ဈေး") && !answer?.includes("09780078055"));
    if (/^\/start(?: |$)|^\/help$/i.test(question) && !photo) {
      await send(id, "မင်္ဂလာပါဗျ။ စက်ပုံလေး ပို့ပြီး ဈေးမေးလို့ရပါတယ်။ အောက်ကနေလည်း နှိပ်ရွေးနိုင်ပါတယ်။",
        [["Router ဈေးပြပါ", "သယ်သုံးဖို့ WiFi"], ["WiFi ကတ်ဈေး", "Unlimited ကတ်ဈေး"], ["ဆိုင်လိပ်စာ", "ပို့ဆောင်ချိန်"], ["ဆိုင်ကိုမေးပေးပါ"]]);
      return new Response(null);
    }
    if (questionKey && db) {
      const learned = await db.from("telegram_support_answers").select("answer").eq("question_key", questionKey).maybeSingle();
      if (learned.data) { await send(id, learned.data.answer); return new Response(null); }
    }
    if (!answer || consult) {
      try {
        const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
          auth: { persistSession: false, autoRefreshToken: false },
        });
        const catalog = await loadCatalog(client);
        catalog.products = catalog.products.filter(p => p.price > 0);
        if (bundle) answer = bundleAnswer(bundle,catalog);
        const choice = question.match(/^ဈေးကြည့်ရန် .+ #(\d+)$/)?.[1];
        if (!photo && choice && previous.startsWith(similarIntro) &&
          previous.split("\n").includes("https://unitshopmm.com/products/"+choice)) {
          const item=catalog.products.find(p=>p.is_active && p.id===Number(choice));
          if(item) answer=productAnswer(item.name_en,[item]);
        }
        if (consult) {
          const replyText = await aiShopping(db,eventKey,id,question,catalog,token,photo,[...context.history],faq);
          if (replyText && replyText!==previous && !(advice && /ဘယ်မြို့နယ်/.test(replyText))) {
            answer=replyText;
          } else if (advice) answer=advice;
        }
        if (!photo) answer = answer || shoppingAnswer(question, catalog, previous) || productAnswer(question, catalog.products);
      } catch {
        answer = photo ? undefined : advice || answer || offerHelp(question, "ပစ္စည်းစာရင်းကို ခဏ ဖတ်မရသေးပါဘူးဗျ။");
      }
    }
    if (photo && answer?.startsWith(similarIntro)) {
      const links = [...answer.matchAll(/([^\n]+)\nhttps:\/\/unitshopmm\.com\/products\/(\d+)/g)];
      const choices = links.map(([,name,product])=>["ဈေးကြည့်ရန် "+name.slice(0,16)+" #"+product]);
      await send(id,answer,[...choices,["ဆိုင်ကိုမေးပေးပါ — WiFi စက် မော်ဒယ်ရွေးဖို့ ကူညီပေးပါ"]]);
      return new Response(null);
    }
    if (photo && !answer) {
      outcome = "handoff";
      await relayPhoto(photo);
      await send(id, "ပုံလေး ရထားပါတယ်ဗျ။ ဆိုင်က မော်ဒယ်နဲ့ ဈေးကို စစ်ပြီး ဒီမှာ ပြန်ဖြေပေးပါမယ်။");
      return new Response(null);
    }
    if (!answer || answer.includes("ဆိုင်က စစ်ပေးစေချင်ရင်")) {
      outcome = "unanswered";
      const summary = answer?.split("\n\n")[0] || "ဘာလေး ကြည့်ချင်လဲဗျ။ အောက်ကနေ နှိပ်ရွေးလို့ရပါတယ်။";
      await send(id, summary, [["Router ဈေးပြပါ", "သယ်သုံးဖို့ WiFi"], ["WiFi ကတ်ဈေး", "Unlimited ကတ်ဈေး"], ["ဆိုင်လိပ်စာ", "ပို့ဆောင်ချိန်"], ["ဆိုင်ကိုမေးပေးပါ — " + question.slice(0, 110)]]);
    } else if (answer.endsWith("သယ်သုံးဖို့လား?")) {
      await send(id, answer, [["အိမ်သုံးဖို့", "သယ်သုံးဖို့"]]);
    } else {
      await send(id, answer);
    }
  }
  return new Response(null);
}

