import { createClient } from "@supabase/supabase-js";

// Keep personal details in the authenticated order screen.
export async function deliverOrderAlert(orderId = null) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_SUPPORT_CHAT_ID?.trim();
  if (!token || !chat) throw new Error("Staff Telegram is not configured");
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {persistSession:false, autoRefreshToken:false}
  });
  const {data,error} = await db.rpc("claim_order_alert", {p_id:orderId});
  if (error) throw new Error("Order alert queue unavailable");
  const order = data?.[0];
  if (!order) return false;
  const response = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
    method:"POST", headers:{"Content-Type":"application/json"}, signal:AbortSignal.timeout(5000),
    body:JSON.stringify({
      chat_id:chat, text:"🛍 UnitShop အော်ဒါအသစ် #" + order.order_id + "\n" +
        Number(order.total_amount).toLocaleString("en-US") + " MMK · " + order.payment_method,
      reply_markup:{inline_keyboard:[[{text:"အော်ဒါ ကြည့်ရန်",url:"https://unitshopmm.com/admin/orders"}]]}
    })
  });
  if (!response.ok || !(await response.json()).ok) throw new Error("Staff notification not accepted");
  const cleared = await db.from("order_alert_queue").delete().eq("order_id",order.order_id);
  if (cleared.error) throw new Error("Alert acknowledgement failed");
  return true;
}
