"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type Thread = { chat_id: number; display_name: string | null; last_seen: string };
type Entry = { event_key: string; speaker: string; body: string; created_at: string };
type Question = { question_key: string; question: string; frequency: number };
type Totals = Record<keyof typeof labels, number>;
const labels = { customers: "Customer", questions: "မေးခွန်း", answered: "Bot ဖြေပြီး", handed_off: "ဆိုင်သို့ လွှဲပြီး", unanswered: "အဖြေလိုဆဲ" };
const speakers: Record<string,string> = {customer:"Customer", bot:"UnitShop Bot", staff:"ဆိုင်ဝန်ထမ်း"};
const formatTime = (date: string) => new Date(date).toLocaleString("en-GB",{timeZone:"Asia/Yangon",dateStyle:"short",timeStyle:"short"});
const size = 30;
const button = "rounded-lg border bg-white px-3 py-2 text-sm disabled:opacity-40";
function Pager({page, change, more}: {page:number; change:(n:number)=>void; more:boolean}) {
  if (!page && !more) return null;
  return <div className="mt-3 flex gap-2"><button className={button} disabled={!page} onClick={()=>change(page-1)}>ရှေ့စာမျက်နှာ</button><button className={button} disabled={!more} onClick={()=>change(page+1)}>နောက်စာမျက်နှာ</button></div>;
}
export default function TelegramSupport() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [revision, refresh] = useState(0);
  const [error, setError] = useState("");
  const [stats,setStats] = useState<Totals | null>(null);
  const [threads,setThreads] = useState<Thread[]>([]);
  const [questions,setQuestions] = useState<Question[]>([]);
  const [entries,setEntries] = useState<Entry[]>([]);
  const [id,select] = useState<number|null>(null);
  const [tp,threadPage] = useState(0);
  const [qp,questionPage] = useState(0);
  const [ep,entryPage] = useState(0);
  const [editing,edit] = useState<Question|null>(null);
  const [answer,write] = useState("");
  const [notice,notify] = useState("");
  const [saving,saveBusy] = useState(false);
  const [busy,setBusy] = useState(false);
  useEffect(()=>{
    let active=true;
    void supabase.rpc("is_admin").then(({data,error})=>{
      if(!active) return;
      if(error || data!==true) router.replace("/admin/login");
      else setReady(true);
    });
    const timer=setInterval(()=>refresh(v=>v+1),30000);
    return ()=>{active=false;clearInterval(timer)};
  },[router]);
  useEffect(()=>{
    if(!ready) return;
    let active=true;
    async function load(){
      setBusy(true);
      const [summary,chats,missing,history]=await Promise.all([
        supabase.from("telegram_support_today").select("*").single(),
        supabase.from("telegram_support_threads").select("*").order("last_seen",{ascending:false}).order("chat_id").range(tp*size,(tp+1)*size),
        supabase.from("telegram_support_unanswered").select("*").order("frequency",{ascending:false}).order("question_key").range(qp*size,(qp+1)*size),
        id===null ? Promise.resolve({data:[],error:null}) : supabase.from("telegram_support_events").select("event_key,speaker,body,created_at").eq("chat_id",id).order("created_at",{ascending:false}).order("event_key",{ascending:false}).range(ep*size,(ep+1)*size),
      ]);
      if(!active) return;
      setBusy(false);
      if(summary.error || chats.error || missing.error || history.error){setError("မှတ်တမ်း ဖတ်မရသေးပါ။ ပြန်ဖွင့်ရန် နှိပ်ပါ။");return}
      setError("");setStats(summary.data as Totals);setThreads(chats.data || []);setQuestions(missing.data || []);setEntries(history.data || []);
    }
    void load().catch(()=>{if(active){setBusy(false);setError("မှတ်တမ်း ဖတ်မရသေးပါ။")}});
    return ()=>{active=false};
  },[ready,revision,tp,qp,ep,id]);
  async function save(){
    if(!editing || !answer.trim() || saving) return;
    saveBusy(true);
    try {
      const {error}=await supabase.from("telegram_support_answers").upsert({question_key:editing.question_key,answer:answer.trim()});
      if(error) throw error;
      edit(null);write("");notify("အဖြေ သိမ်းပြီးပါပြီ။");refresh(v=>v+1);
    } catch {notify("သိမ်းမရသေးပါ။ ပြန်ကြိုးစားပါ။")} finally {saveBusy(false)}
  }
  if(!ready) return <main className="p-6">Admin အကောင့် စစ်ဆေးနေပါသည်…</main>;
  return <main className="mx-auto max-w-5xl space-y-5 p-4 text-slate-900">
    <Link href="/admin" className="text-blue-700">← Website Management</Link>
    <header className="flex items-center justify-between"><h1 className="text-2xl font-bold">Telegram Support</h1><button className={button} onClick={()=>refresh(v=>v+1)}>ပြန်ဖွင့်ရန်</button></header>
    {error ? <p role="alert">{error}</p> : <>
    <h2 className="font-bold">ယနေ့ စာရင်း · မြန်မာစံတော်ချိန်</h2>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{(Object.keys(labels) as (keyof Totals)[]).map(k=><div key={k} className="rounded-xl bg-blue-50 p-3"><strong className="block text-xl">{stats?.[k] ?? "…"}</strong>{labels[k]}</div>)}</div>
    <section className="rounded-xl border p-4"><h2 className="font-bold">Customer စကားပြောမှတ်တမ်းများ</h2>
    {!threads.length && <p>{busy?"ဖတ်နေပါသည်…":"မှတ်တမ်း မရှိသေးပါ။"}</p>}
    {threads.slice(0,size).map(t=><button key={t.chat_id} className="block w-full border-b py-3 text-left" aria-pressed={id===t.chat_id} onClick={()=>{if(id!==t.chat_id || ep!==0){select(t.chat_id);entryPage(0);setEntries([])}}}>{t.display_name || t.chat_id} · {formatTime(t.last_seen)}</button>)}
    <Pager page={tp} change={threadPage} more={threads.length>size}/></section>
    {id!==null && <section className="rounded-xl border p-4"><h2 className="font-bold">စကားပြောမှတ်တမ်း · {threads.find(t=>t.chat_id===id)?.display_name || id}</h2>
    {entries.slice(0,size).reverse().map(e=><article key={e.event_key} className="my-2 rounded-lg bg-slate-50 p-3"><small>{speakers[e.speaker]} · {formatTime(e.created_at)}</small><p className="whitespace-pre-wrap break-words">{e.body}</p></article>)}
    <Pager page={ep} change={entryPage} more={entries.length>size}/></section>}
    <section className="rounded-xl border p-4"><h2 className="font-bold">Bot မဖြေနိုင်သေးသော မေးခွန်းများ</h2>
    {!busy && !questions.length && <p>အဖြေထည့်ရန် မေးခွန်း မရှိသေးပါ။</p>}
    {questions.slice(0,size).map(q=><div key={q.question_key} className="border-b py-3"><p className="break-words">{q.question} · {q.frequency} ကြိမ်</p><button className={button} onClick={()=>{edit(q);write("");notify("")}}>အဖြေထည့်ရန်</button></div>)}
    <Pager page={qp} change={questionPage} more={questions.length>size}/>
    {editing && <form className="mt-4 space-y-3" onSubmit={e=>{e.preventDefault();void save()}}><label className="block">“{editing.question}” အတွက် အဖြေ<textarea className="block w-full rounded border p-2" value={answer} maxLength={4000} required onChange={e=>write(e.target.value)}/></label><button className={button} disabled={saving || !answer.trim()}>သိမ်းရန်</button></form>}
    <p role="status">{notice}</p></section></>}
  </main>;
}
