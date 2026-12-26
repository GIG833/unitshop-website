// Netlify deploy event only. Never expose a public webhook setup route.
const target = "https://unitshopmm.com/api/telegram/webhook";
const legacy = "https://www.unitshopmm.com/api/telegram/webhook";

export default {
  async deploySucceeded({ deploy }) {
    if (deploy.context !== "production" || deploy.branch !== "main" ||
        deploy.siteId !== "716a35f3-0bfe-4cd1-ab23-7a6103a3c244") return;
    try {
      const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
      const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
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
        const res = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
          method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
        });
        if (!res.ok) throw new Error("Telegram request failed");
        const data = await res.json();
        if (!data.ok) throw new Error("Telegram rejected request");
        return data.result;
      }
      const bot = await call("getMe");
      if (bot.username?.toLowerCase() !== "unitshopmmbot") return;
      const { url } = await call("getWebhookInfo");
      if (url !== legacy && url !== "") return;
      await call("setWebhook", { url: target, secret_token: secret, drop_pending_updates: false });
      console.log("UnitShop Telegram webhook updated");
    } catch {
      // Fetch errors may contain credentials in the URL.
      console.warn("Telegram webhook registration failed");
    }
  }
};
