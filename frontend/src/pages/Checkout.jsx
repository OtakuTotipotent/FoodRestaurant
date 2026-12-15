import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createOrder } from "../api/order";
import { clearCart } from "../store/cartSlice";
import ProductImage from "../components/common/ProductImage";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { formatPrice } from "../utils/productPricing";
import { getApiErrorMessage } from "../utils/apiError";
import PrimaryButton from "../components/common/PrimaryButton";

const CONTACT_KEY = "foodrest-checkout-phone";
const fieldClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-white/10 dark:bg-gray-900 dark:text-white";
const phonePattern = /^\+?[0-9\s().-]{7,20}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((state) => state.cart.items);
  const fullname = useSelector((state) => state.user.fullname);
  const email = useSelector((state) => state.user.email);
  const { settings, isLoading: settingsLoading } = useSiteSettings();
  const [form, setForm] = useState({
    customerName: fullname || "",
    phone: "",
    email: email || "",
    address: "",
    message: "",
  });
  const [fulfillmentType, setFulfillmentType] = useState("delivery");
  const [scheduleMode, setScheduleMode] = useState("now");
  const [scheduledFor, setScheduledFor] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fulfillmentOptions = useMemo(
    () => [
      ...(settings.allowDelivery ? ["delivery"] : []),
      ...(settings.allowPickup ? ["pickup"] : []),
    ],
    [settings.allowDelivery, settings.allowPickup],
  );
  const paymentOptions = useMemo(
    () => [
      ...(settings.allowCashPayment ? ["cash"] : []),
      ...(settings.onlinePaymentsAvailable ? ["online"] : []),
    ],
    [settings.allowCashPayment, settings.onlinePaymentsAvailable],
  );

  useEffect(() => {
    if (!fulfillmentOptions.includes(fulfillmentType))
      setFulfillmentType(fulfillmentOptions[0] || "");
    if (!paymentOptions.includes(paymentMethod))
      setPaymentMethod(paymentOptions[0] || "");
  }, [fulfillmentOptions, paymentOptions, fulfillmentType, paymentMethod]);

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [items],
  );
  const deliveryFee =
    fulfillmentType === "delivery" ? Number(settings.deliveryFee || 0) : 0;
  const total = subtotal + deliveryFee;
  const minSchedule = new Date(Date.now() + 30 * 60 * 1000);
  const maxSchedule = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const toLocalInput = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

  const setField = (name, value) =>
    setForm((current) => ({ ...current, [name]: value }));
  const validate = () => {
    if (!form.customerName.trim() || form.customerName.trim().length < 2)
      return "Enter your name (at least 2 characters).";
    if (!phonePattern.test(form.phone.trim()))
      return "Enter a valid phone number.";
    if (form.email && !emailPattern.test(form.email.trim()))
      return "Enter a valid email address.";
    if (!fulfillmentType)
      return "Ordering is currently unavailable. Please contact FoodRest.";
    if (!paymentMethod)
      return "No payment method is currently available. Please contact FoodRest.";
    if (fulfillmentType === "delivery" && form.address.trim().length < 5)
      return "Enter your complete delivery address.";
    if (scheduleMode === "scheduled") {
      const date = new Date(scheduledFor);
      if (
        !scheduledFor ||
        Number.isNaN(date.getTime()) ||
        date.getTime() < Date.now() + 30 * 60 * 1000
      )
        return "Choose a time at least 30 minutes from now.";
      if (date.getTime() > Date.now() + 14 * 24 * 60 * 60 * 1000)
        return "Scheduled orders must be within the next 14 days.";
    }
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setIsSubmitting(true);
    const cleanedPhone = form.phone.trim();
    sessionStorage.setItem(CONTACT_KEY, cleanedPhone);
    const payload = {
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      delivery: {
        customerName: form.customerName.trim(),
        phone: cleanedPhone,
        email: form.email.trim(),
        address: fulfillmentType === "delivery" ? form.address.trim() : "",
        message: form.message.trim(),
      },
      fulfillmentType,
      scheduledFor:
        scheduleMode === "scheduled"
          ? new Date(scheduledFor).toISOString()
          : null,
      paymentMethod,
    };

    try {
      const response = await createOrder(payload);
      const orderNumber = response.order.orderNumber;
      if (response.checkoutUrl) {
        window.location.assign(response.checkoutUrl);
        return;
      }
      dispatch(clearCart());
      navigate(
        `/payment/result?order=${encodeURIComponent(orderNumber)}&payment=cash`,
        { replace: true, state: { message: response.message } },
      );
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "Unable to place your order. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0)
    return (
      <section className="mx-auto my-14 max-w-2xl px-5 text-center">
        <h1 className="text-2xl font-bold text-green-600">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Add some dishes before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="mt-5 inline-flex rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.03] hover:bg-green-700"
        >
          Browse menu
        </Link>
      </section>
    );

  return (
    <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-12">
      <div className="mb-7">
        <p className="text-sm font-semibold text-green-600">Secure checkout</p>
        <h1 className="mt-1 text-3xl font-bold text-green-600">
          Complete your order
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          You can checkout as a guest. Creating an account is optional.
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-6 lg:grid-cols-[1fr_380px]"
      >
        <div className="grid gap-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 sm:p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Contact details
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                Full name
                <input
                  required
                  minLength={2}
                  maxLength={60}
                  value={form.customerName}
                  onChange={(e) => setField("customerName", e.target.value)}
                  placeholder="Your name"
                  className={fieldClass}
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                Phone number
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField("phone", e.target.value)}
                  placeholder="+92 315 4070154"
                  className={fieldClass}
                />
              </label>
              <label className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 sm:col-span-2">
                Email address{" "}
                <span className="font-normal text-gray-400">(optional)</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  placeholder="you@example.com"
                  className={fieldClass}
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 sm:p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Fulfilment
            </h2>
            {fulfillmentOptions.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {fulfillmentOptions.includes("delivery") && (
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("delivery")}
                    aria-pressed={fulfillmentType === "delivery"}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${fulfillmentType === "delivery" ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400" : "border-gray-200 text-gray-600 hover:opacity-75 dark:border-white/10 dark:text-gray-300"}`}
                  >
                    Home delivery
                  </button>
                )}
                {fulfillmentOptions.includes("pickup") && (
                  <button
                    type="button"
                    onClick={() => setFulfillmentType("pickup")}
                    aria-pressed={fulfillmentType === "pickup"}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${fulfillmentType === "pickup" ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400" : "border-gray-200 text-gray-600 hover:opacity-75 dark:border-white/10 dark:text-gray-300"}`}
                  >
                    Takeaway / pickup
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-amber-700 dark:text-amber-400">
                FoodRest is not currently accepting orders. Please contact the
                restaurant.
              </p>
            )}
            {fulfillmentType === "delivery" && (
              <label className="mt-4 grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                Delivery address
                <textarea
                  required
                  minLength={5}
                  maxLength={300}
                  rows={3}
                  value={form.address}
                  onChange={(e) => setField("address", e.target.value)}
                  placeholder="House number, street, area and city"
                  className={`${fieldClass} resize-y`}
                />
              </label>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setScheduleMode("now")}
                aria-pressed={scheduleMode === "now"}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${scheduleMode === "now" ? "bg-green-600 text-white" : "border border-green-600 text-green-700 hover:opacity-75 dark:text-green-400"}`}
              >
                As soon as possible
              </button>
              <button
                type="button"
                onClick={() => setScheduleMode("scheduled")}
                aria-pressed={scheduleMode === "scheduled"}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${scheduleMode === "scheduled" ? "bg-green-600 text-white" : "border border-green-600 text-green-700 hover:opacity-75 dark:text-green-400"}`}
              >
                Schedule order
              </button>
            </div>
            {scheduleMode === "scheduled" && (
              <label className="mt-4 grid max-w-sm gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
                Preferred date and time
                <input
                  required
                  type="datetime-local"
                  min={toLocalInput(minSchedule)}
                  max={toLocalInput(maxSchedule)}
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className={fieldClass}
                />
              </label>
            )}
            <label className="mt-4 grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
              Order instructions{" "}
              <span className="font-normal text-gray-400">(optional)</span>
              <textarea
                rows={2}
                maxLength={500}
                value={form.message}
                onChange={(e) => setField("message", e.target.value)}
                placeholder="Any special instructions?"
                className={`${fieldClass} resize-y`}
              />
            </label>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 sm:p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Payment method
            </h2>
            {paymentOptions.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {paymentOptions.includes("cash") && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    aria-pressed={paymentMethod === "cash"}
                    className={`rounded-xl border p-4 text-left transition ${paymentMethod === "cash" ? "border-green-600 bg-green-50 dark:bg-green-950/30" : "border-gray-200 hover:opacity-75 dark:border-white/10"}`}
                  >
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                      {fulfillmentType === "pickup"
                        ? "Cash on pickup"
                        : "Cash on delivery"}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Pay when you receive your order.
                    </span>
                  </button>
                )}
                {paymentOptions.includes("online") && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("online")}
                    aria-pressed={paymentMethod === "online"}
                    className={`rounded-xl border p-4 text-left transition ${paymentMethod === "online" ? "border-green-600 bg-green-50 dark:bg-green-950/30" : "border-gray-200 hover:opacity-75 dark:border-white/10"}`}
                  >
                    <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                      Pay online
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      Secure hosted checkout via Safepay.
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-3 text-sm text-amber-700 dark:text-amber-400">
                No payment method is currently available. Please contact
                FoodRest.
              </p>
            )}
            {!settings.onlinePaymentsAvailable &&
              settings.allowOnlinePayment && (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  Online payment will be available once FoodRest configures its
                  Safepay credentials.
                </p>
              )}
          </section>
        </div>

        <aside className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-950 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Order summary
          </h2>
          <div className="mt-4 grid gap-4">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center gap-3">
                <ProductImage
                  src={item.image}
                  alt={item.title}
                  className="h-14 w-14 shrink-0 rounded-lg"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-3 border-t border-gray-200 pt-4 text-sm dark:border-white/10">
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Delivery fee</span>
              <span>{formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold dark:border-white/10">
              <span className="text-gray-900 dark:text-white">Total</span>
              <span className="text-green-600">{formatPrice(total)}</span>
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
            >
              {error}
            </p>
          )}
          <PrimaryButton
            type="submit"
            block
            disabled={
              isSubmitting ||
              settingsLoading ||
              fulfillmentOptions.length === 0 ||
              paymentOptions.length === 0
            }
            loading={isSubmitting}
            className="mt-5"
          >
            {isSubmitting
              ? "Placing order…"
              : paymentMethod === "online"
                ? "Continue to payment"
                : "Place order"}
          </PrimaryButton>
          <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
            By placing your order, you agree to the order details above.
          </p>
          <Link
            to="/cart"
            className="mt-4 block text-center text-sm font-semibold text-green-700 hover:underline dark:text-green-400"
          >
            Return to cart
          </Link>
        </aside>
      </form>
    </section>
  );
};

export default Checkout;
