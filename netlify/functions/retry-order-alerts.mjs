import { deliverOrderAlert } from "../../src/features/order-alerts/deliver.mjs";

export const config = { schedule: "*/10 * * * *" };
export default async function retryOrderAlerts() {
  const deadline = Date.now() + 18000;
  while (Date.now() < deadline && await deliverOrderAlert()) {
    // Drain due alerts until the queue is empty or the run approaches its limit.
  }
}
