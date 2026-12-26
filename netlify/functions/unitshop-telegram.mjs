// Netlify deploy event only. Never expose a public webhook setup route.
const target = "https://unitshopmm.com/api/telegram/webhook";
const legacy = "https://www.unitshopmm.com/api/telegram/webhook";

export default {
  async deploySucceeded({ deploy }) {
    if (deploy.context !== "production" || deploy.branch !== "main" ||
        deploy.siteId !== "716a35f3-0bfe-4cd1-ab23-7a6103a3c244") return;
    // Fixed labels only. The probe never carries a Telegram update or customer data.
    let stage = "probe";
    let failure = "network";
    async function report(label) {
      await fetch(target + "?health=" + label, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(5000),
        headers: {"Content-Type":"application/json","User-Agent":"UnitShop-Health/" + label,
          "X-Telegram-Bot-Api-Secret-Token":process.env.TELEGRAM_WEBHOOK_SECRET?.trim()},
        body:"{}"
      }).catch(()=>undefined);
    }
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
      const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
      const staff = process.env.TELEGRAM_SUPPORT_CHAT_ID;
      // An empty update never sends a message. Require the live endpoint to
      // accept the same shared secret before changing Telegram routing.
      const probe = await fetch(target, {
        method: "POST", redirect: "manual", signal: AbortSignal.timeout(8000),
        headers: { "Content-Type": "application/json",
          ...(secret ? {"X-Telegram-Bot-Api-Secret-Token":secret} : {}) },
        body: "{}"
      });
      if (!token || !secret || !staff || probe.status !== 200) {
        console.warn("Telegram webhook not ready", probe.status);
        return;
      }
      async function call(method, body = {}) {
        stage = method;
        failure = "network";
        const res = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
          method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
        });
        failure = String(res.status);
        if (!res.ok) throw new Error("Telegram request failed");
        const data = await res.json();
        if (!data.ok) throw new Error("Telegram rejected request");
        return data.result;
      }
      const bot = await call("getMe");
      if (bot.username?.toLowerCase() !== "unitshopmmbot") return await report("wrong-bot");
      const info = await call("getWebhookInfo");
      if (![legacy, target, ""].includes(info.url)) return await report("other-endpoint");
      const updates = info.allowed_updates || [];
      const missing = updates.length > 0 && !updates.includes("message");
      const healthy = info.url === target && !missing && !info.pending_update_count && !info.last_error_message;
      if (!healthy) {
        await call("setWebhook", {
          url: target, secret_token: secret, drop_pending_updates: false,
          allowed_updates: missing ? [...updates, "message"] : updates
        });
      }
      const live = await call("getWebhookInfo");
      if (live.url !== target) return await report("url-mismatch");
      const error = live.last_error_message || "";
      const issue = /SSL|certificate/i.test(error) ? "tls" : /timed out/i.test(error) ? "timeout"
        : error.match(/\b[345]\d\d\b/)?.[0] || (error ? "delivery" : "none");
      await report([healthy ? "active" : "registered",live.pending_update_count ? "pending" : "clear",issue].join("-"));
    } catch {
      await report(stage + "-" + failure);
    }
  }
};
