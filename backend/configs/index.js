require("dotenv").config();

const PORT = Number(process.env.PORT || 5000);

const MONGODB_CONNECTION_STRING = process.env.MONGODB_CONNECTION_STRING;

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const BACKEND_URL = process.env.BACKEND_URL || `http://localhost:${PORT}`;

const SAFEPAY_SECRET_KEY = process.env.SAFEPAY_SECRET_KEY || "";

const SAFEPAY_API_KEY = process.env.SAFEPAY_API_KEY || "";

const SAFEPAY_WEBHOOK_SECRET = process.env.SAFEPAY_WEBHOOK_SECRET || "";

const SAFEPAY_ENVIRONMENT = process.env.SAFEPAY_ENVIRONMENT === "production" ? "production" : "sandbox";

const SAFEPAY_HOST = SAFEPAY_ENVIRONMENT === "production"
  ? "https://api.getsafepay.com"
  : "https://sandbox.api.getsafepay.com";

const ONLINE_PAYMENTS_CONFIGURED = Boolean(SAFEPAY_SECRET_KEY && SAFEPAY_API_KEY && SAFEPAY_WEBHOOK_SECRET);

module.exports = {
  PORT,
  MONGODB_CONNECTION_STRING,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
  FRONTEND_URL,
  BACKEND_URL,
  SAFEPAY_SECRET_KEY,
  SAFEPAY_API_KEY,
  SAFEPAY_WEBHOOK_SECRET,
  SAFEPAY_ENVIRONMENT,
  SAFEPAY_HOST,
  ONLINE_PAYMENTS_CONFIGURED,
};
