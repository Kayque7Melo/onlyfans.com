// IDs públicos das ofertas dedicadas por forma de pagamento e duração.
export const hostedOffers = {
  "BRL": {
    "applepay": {
      "1": "36x7dir",
      "3": "36hunq7",
      "6": "g9hntdh"
    },
    "googlepay": {
      "1": "38mwsee",
      "3": "t4ayt2m",
      "6": "zz3bmsq"
    }
  },
  "USD": {
    "applepay": {
      "1": "3f9e3n2",
      "3": "d3orf6t",
      "6": "9b3msgc"
    },
    "googlepay": {
      "1": "srsvcrz",
      "3": "35ebnz8",
      "6": "39q32ub"
    },
    "paypal_wallet": {
      "1": "3ah3gik",
      "3": "3cs5dkp",
      "6": "jvxgdqd"
    },
    "oxxo": {
      "1": "pd4srp7",
      "3": "3fqzny4",
      "6": "ryyodqc"
    },
    "spei": {
      "1": "39nyibt",
      "3": "9eookqg",
      "6": "hruedfp"
    },
    "mercadopago_wallet": {
      "1": "szivv6x",
      "3": "vnodgh2",
      "6": "d5yjkru"
    },
    "debit_card": {
      "1": "q4oo48t",
      "3": "ovdgomc",
      "6": "9t7n93o"
    },
    "credit_card": {
      "1": "6a8kf2m",
      "3": "tkfescy",
      "6": "udrff6v"
    }
  }
};

const international = ["applepay", "googlepay", "paypal_wallet", "credit_card"];
const markets = {
  BR: { local: "BRL", methods: ["applepay", "googlepay"] },
  PT: { local: "EUR", methods: international },
  ES: { local: "EUR", methods: international },
  MX: { local: "MXN", methods: [...international, "debit_card", "mercadopago_wallet", "oxxo", "spei"] },
};

export const marketFor = country => Object.hasOwn(markets, country)
  ? markets[country]
  : { local: "USD", methods: ["international"] };
