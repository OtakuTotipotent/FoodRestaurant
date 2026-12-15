const {
  SAFEPAY_SECRET_KEY,
  SAFEPAY_API_KEY,
  SAFEPAY_WEBHOOK_SECRET,
  SAFEPAY_ENVIRONMENT,
  SAFEPAY_HOST,
  FRONTEND_URL,
} = require("../configs/index");

const isSafepayConfigured = () =>
  Boolean(SAFEPAY_SECRET_KEY && SAFEPAY_API_KEY && SAFEPAY_WEBHOOK_SECRET);

const getClient = () => {
  if (!isSafepayConfigured()) {
    const error = new Error(
      "Online payments are not configured. Add the Safepay keys to the backend environment.",
    );
    error.status = 503;
    throw error;
  }

  let Safepay;
  try {
    Safepay = require("@sfpy/node-core");
  } catch {
    const error = new Error(
      "Safepay SDK is missing. Run npm install in the backend directory.",
    );
    error.status = 503;
    throw error;
  }

  return Safepay(SAFEPAY_SECRET_KEY, {
    authType: "secret",
    host: SAFEPAY_HOST,
  });
};

const createCheckout = async (order) => {
  const safepay = getClient();
  const sessionResponse = await safepay.payments.session.setup({
    merchant_api_key: SAFEPAY_API_KEY,
    intent: "CYBERSOURCE",
    mode: "payment",
    entry_mode: "raw",
    currency: "PKR",
    amount: Math.round(order.bill * 100),
    include_fees: false,
    metadata: { order_id: order.orderNumber },
  });

  const tracker = sessionResponse?.data?.tracker?.token;
  if (!tracker) throw new Error("Safepay did not return a payment tracker.");

  const authResponse = await safepay.auth.passport.create();
  const authenticationToken = authResponse?.data?.token || authResponse?.data;
  if (!authenticationToken)
    throw new Error("Safepay did not return an authentication token.");

  const redirectUrl = `${FRONTEND_URL}/payment/result?order=${encodeURIComponent(order.orderNumber)}`;
  const checkout = safepay.checkouts.payment.create({
    tracker,
    tbt: authenticationToken,
    environment: SAFEPAY_ENVIRONMENT,
    source: "hosted",
    redirect_url: redirectUrl,
    cancel_url: `${redirectUrl}&cancelled=1`,
  });

  const checkoutUrl = typeof checkout === "string" ? checkout : checkout?.url;
  if (!checkoutUrl) throw new Error("Safepay did not generate a checkout URL.");

  return { tracker, checkoutUrl };
};

const fetchPayment = async (tracker) => {
  const safepay = getClient();
  return safepay.reporter.payments.fetch(tracker);
};

module.exports = {
  createCheckout,
  fetchPayment,
  getClient,
  isSafepayConfigured,
};
