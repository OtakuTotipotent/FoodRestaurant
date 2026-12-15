import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FaCircleCheck, FaClock, FaRotateRight } from "react-icons/fa6";
import {
  getGuestOrder,
  getPaymentStatus,
  retryOrderPayment,
} from "../api/order";
import { clearCart } from "../store/cartSlice";
import LoadingSpinner from "../components/common/LoadingSpinner";

const CONTACT_KEY = "foodrest-checkout-phone";

const PaymentResult = () => {
  const [params] = useSearchParams();
  const orderNumber = params.get("order") || "";
  const tracker = params.get("tracker") || "";
  const cancelled = params.get("cancelled") === "1";
  const cashOrder =
    params.get("payment") === "cash" || params.get("paid") === "cod";
  const dispatch = useDispatch();
  const [phone, setPhone] = useState(
    () => sessionStorage.getItem(CONTACT_KEY) || "",
  );
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [checking, setChecking] = useState(Boolean(tracker));
  const [orderStatus, setOrderStatus] = useState("");
  const [refundStatus, setRefundStatus] = useState("none");
  const [checkoutUrl, setCheckoutUrl] = useState("");

  useEffect(() => {
    if (!tracker || cashOrder) return undefined;
    let active = true;
    let attempts = 0;
    const check = async () => {
      try {
        const response = await getPaymentStatus(tracker);
        if (!active) return true;
        setPaymentStatus(response.paymentStatus);
        setOrderStatus(response.orderStatus);
        setRefundStatus(response.refundStatus || "none");
        setCheckoutUrl(response.checkoutUrl || "");
        if (response.paymentStatus === "paid") {
          dispatch(clearCart());
          sessionStorage.removeItem(CONTACT_KEY);
          setChecking(false);
          return true;
        }
      } catch {
        if (active) setError("We could not verify the payment status yet.");
      }
      attempts += 1;
      if (attempts >= 12 && active) setChecking(false);
      return false;
    };
    check();
    const intervalId = window.setInterval(async () => {
      if (attempts >= 12) {
        window.clearInterval(intervalId);
        return;
      }
      const completed = await check();
      if (completed) window.clearInterval(intervalId);
    }, 3000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [tracker, cashOrder, dispatch]);

  useEffect(() => {
    if (cashOrder && orderNumber && phone) {
      getGuestOrder(orderNumber, phone)
        .then((response) => setOrderStatus(response.order.status))
        .catch(() => {});
      dispatch(clearCart());
      sessionStorage.removeItem(CONTACT_KEY);
    }
  }, [cashOrder, orderNumber, phone, dispatch]);

  const handleRetry = async (event) => {
    event.preventDefault();
    setError("");
    setRetrying(true);
    try {
      const response = await retryOrderPayment(orderNumber, phone);
      window.location.assign(response.checkoutUrl);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to restart payment.",
      );
    } finally {
      setRetrying(false);
    }
  };

  const onlinePaid = paymentStatus === "paid";
  const orderReceived = cashOrder || onlinePaid;
  const latePaidCancellation =
    onlinePaid && orderStatus === "Cancelled" && refundStatus === "pending";
  const heading = cashOrder
    ? "Order received"
    : latePaidCancellation
      ? "Payment received — refund required"
      : onlinePaid
        ? "Payment confirmed"
        : cancelled
          ? "Payment not completed"
          : "Confirming your payment";
  const description = cashOrder
    ? "Your order has been recorded. Payment is due when your order is delivered or collected. FoodRest will process it according to the selected fulfilment time."
    : latePaidCancellation
      ? "Safepay confirmed the payment after this order was cancelled. FoodRest must process the refund through the Safepay dashboard. Contact FoodRest for assistance."
      : onlinePaid
        ? "Your payment is confirmed and your order has been recorded. FoodRest will process it according to the selected fulfilment time."
        : cancelled
          ? "Your order is saved, but payment is still pending. You can try the payment again below."
          : "Safepay is processing the payment result. This page checks the verified payment status; the return redirect alone is not treated as proof of payment.";

  return (
    <section className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
      <div className="rounded-2xl border border-gray-200 bg-white p-7 text-center shadow-sm dark:border-white/10 dark:bg-gray-950 sm:p-10">
        {orderReceived ? (
          <FaCircleCheck className="mx-auto text-5xl text-green-600" />
        ) : (
          <FaClock className="mx-auto text-5xl text-amber-500" />
        )}
        <h1 className="mt-4 text-2xl font-bold text-green-600">{heading}</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">
          {description}
        </p>
        {orderNumber && (
          <p className="mt-5 rounded-lg bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-800 dark:bg-white/5 dark:text-gray-200">
            Order reference: {orderNumber}
          </p>
        )}
        {cashOrder && (
          <p className="mt-3 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Payment: Cash on delivery / pickup
          </p>
        )}
        {orderStatus && (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
            Order status: <span className="font-semibold">{orderStatus}</span>
          </p>
        )}
        {latePaidCancellation && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
          >
            Refund required. FoodRest will process this manually through
            Safepay.
          </p>
        )}
        {checking && (
          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-gray-500">
            <LoadingSpinner size="sm" />
            Waiting for payment confirmation…
          </div>
        )}
        {!orderReceived &&
          !checking &&
          !cashOrder &&
          orderNumber &&
          checkoutUrl && (
            <button
              type="button"
              onClick={() => window.location.assign(checkoutUrl)}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-green-700"
            >
              Continue secure payment <FaRotateRight />
            </button>
          )}
        {!orderReceived &&
          !checking &&
          !cashOrder &&
          orderNumber &&
          !checkoutUrl && (
            <form onSubmit={handleRetry} className="mt-6 grid gap-3 text-left">
              <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                Phone number used at checkout
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 dark:border-white/10 dark:bg-gray-900 dark:text-white"
                />
              </label>
              <button
                disabled={retrying || !phone.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-green-700 disabled:opacity-50"
              >
                {retrying ? <LoadingSpinner size="sm" /> : <FaRotateRight />}
                Retry payment
              </button>
            </form>
          )}
        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-600 dark:text-red-400"
          >
            {error}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/track-order"
            className="rounded-lg border border-green-600 px-4 py-2.5 text-sm font-semibold text-green-700 transition hover:opacity-75 dark:text-green-400"
          >
            Track order
          </Link>
          <Link
            to="/products"
            className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-green-700"
          >
            Browse menu
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PaymentResult;
