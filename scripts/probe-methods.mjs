import { createCharge } from "../lib/cakto.js";

const offer = "ba5ka78";
const customer = {
  name: "John Doe",
  email: "john@example.com",
  phone: "5511999999999",
  fingerprint: "fp-test",
};

const methods = [
  "applepay",
  "googlepay",
  "picpay",
  "pagaleve",
  "openfinance_nubank",
  "smart_installment",
  "boleto",
];

for (const paymentMethod of methods) {
  const payload = {
    paymentMethod,
    customer,
    items: [{ offerId: offer, quantity: 1, offerType: "main" }],
  };
  try {
    const r = await createCharge(payload);
    console.log("===", paymentMethod, r.status, JSON.stringify(r.data).slice(0, 300));
  } catch (error) {
    console.log("===", paymentMethod, "THROW", error.message);
  }
}
