const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");
const { PORT, FRONTEND_URL } = require("./configs/index");
const connectDB = require("./utils/database");
const authRouter = require("./routes/auth");
const productRouter = require("./routes/product");
const orderRouter = require("./routes/order");
const adminRouter = require("./routes/admin");
const siteRouter = require("./routes/site");
const orderController = require("./controllers/order");
const errorHandler = require("./middlewares/errorHandler");
const { startOrderExpiryWorker } = require("./services/orderExpiry");

const app = express();
const corsOptions = {
  credentials: true,
  origin: (origin, callback) => {
    const allowedOrigins = [FRONTEND_URL, "http://localhost:5173"].filter(
      Boolean,
    );
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
};

app.use(cookieParser());
app.use(cors(corsOptions));

// Safepay requires the original request bytes for HMAC signature verification.
app.post(
  "/webhooks/safepay",
  express.raw({ type: "application/json" }),
  orderController.safepayWebhook,
);

app.use(express.json({ limit: "1mb" }));
app.use("/public", express.static(path.join(__dirname, "public")));

app.get("/", (req, res) =>
  res.status(200).json({ message: "Welcome to FoodRest", status: "online" }),
);
app.use("/auth", authRouter);
app.use("/products", productRouter);
app.use("/orders", orderRouter);
app.use("/site", siteRouter);
app.use("/admin", adminRouter);

app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    startOrderExpiryWorker();
    app.listen(PORT, () =>
      console.log(`FoodRest server online at http://localhost:${PORT}`),
    );
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

if (require.main === module) startServer();
module.exports = app;
