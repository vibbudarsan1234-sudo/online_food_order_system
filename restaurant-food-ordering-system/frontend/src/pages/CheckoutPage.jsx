import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Banknote, CreditCard, Lock, MapPin, ShieldCheck } from "lucide-react";
import { fetchAddresses, placeOrder, previewOrderTotals } from "../api/orders";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { extractApiError, formatCurrency } from "../utils/format";

function generateIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, clearCart } = useCart();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("new");
  const [paymentMethod, setPaymentMethod] = useState("cash_on_delivery");
  const [saveAddress, setSaveAddress] = useState(true);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState("");
  const [submitError, setSubmitError] = useState("");

  // Test mode card inputs kept strictly in ephemeral local state and never sent to backend
  const [testCardNumber, setTestCardNumber] = useState("4242 4242 4242 4242");
  const [testCardExpiry, setTestCardExpiry] = useState("12/28");
  const [testCardCvc, setTestCardCvc] = useState("424");

  const idempotencyKeyRef = useRef(generateIdempotencyKey());
  const submittingLockRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      customer_name: user?.name || "",
      customer_email: user?.email || "",
      customer_phone: user?.phone || "",
      label: "Home",
      street_address: "",
      apartment: "",
      city: "",
      state: "",
      postal_code: "",
      delivery_instructions: "",
      delivery_notes: "",
    },
  });

  useEffect(() => {
    if (user) {
      setValue("customer_name", user.name || "");
      setValue("customer_email", user.email || "");
      setValue("customer_phone", user.phone || "");
    }
  }, [user, setValue]);

  useEffect(() => {
    fetchAddresses()
      .then((list) => {
        setSavedAddresses(list);
        const defaultAddr = list.find((a) => a.is_default) || list[0];
        if (defaultAddr) {
          setSelectedAddressId(String(defaultAddr.id));
        }
      })
      .catch(() => {});
  }, []);

  const orderItemsPayload = useMemo(
    () =>
      items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
        customizations:
          item.customizations && Object.keys(item.customizations).length > 0
            ? item.customizations
            : null,
        special_instructions: item.specialInstructions || null,
      })),
    [items]
  );

  useEffect(() => {
    if (orderItemsPayload.length === 0) return;
    let cancelled = false;
    setPreviewError("");
    previewOrderTotals(orderItemsPayload)
      .then((data) => {
        if (!cancelled) setPreview(data);
      })
      .catch((err) => {
        if (!cancelled) setPreviewError(extractApiError(err, "Could not verify cart pricing."));
      });

    return () => {
      cancelled = true;
    };
  }, [orderItemsPayload]);

  const activeTotals = preview || {
    subtotal: summary.subtotal,
    delivery_fee: summary.deliveryFee,
    tax_rate: summary.taxRate,
    tax_amount: summary.taxAmount,
    total_amount: summary.totalAmount,
    unavailable_product_ids: [],
  };

  const hasUnavailable =
    summary.hasUnavailable || (activeTotals.unavailable_product_ids?.length || 0) > 0;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-charcoal">Your Cart is Empty</h1>
        <p className="mt-2 text-sm text-slateink">
          Add dishes from our menu before proceeding to checkout.
        </p>
        <Link to="/menu" className="btn-primary mt-6">
          Browse Menu
        </Link>
      </div>
    );
  }

  const onSubmit = async (values) => {
    if (submittingLockRef.current) return;
    setSubmitError("");

    if (hasUnavailable) {
      setSubmitError("Please return to your cart and remove unavailable dishes before ordering.");
      return;
    }

    let paymentReference = null;
    if (paymentMethod === "test_card") {
      const digits = testCardNumber.replace(/\s+/g, "");
      if (!/^\d{13,19}$/.test(digits) || !/^\d{2}\/\d{2}$/.test(testCardExpiry) || !/^\d{3,4}$/.test(testCardCvc)) {
        setSubmitError("Please enter valid Test Mode card details (e.g. 4242 4242 4242 4242).");
        return;
      }
      const last4 = digits.slice(-4);
      paymentReference = `TEST-CARD-${last4}-${Date.now().toString().slice(-6)}`;
    }

    const payload = {
      idempotency_key: idempotencyKeyRef.current,
      items: orderItemsPayload,
      customer_name: values.customer_name,
      customer_email: values.customer_email,
      customer_phone: values.customer_phone,
      delivery_notes: values.delivery_notes || null,
      payment_method: paymentMethod,
      payment_reference: paymentReference,
    };

    if (selectedAddressId !== "new") {
      payload.address_id = Number(selectedAddressId);
    } else {
      payload.save_address = saveAddress;
      payload.delivery_address = {
        label: values.label || "Home",
        recipient_name: values.customer_name,
        phone: values.customer_phone,
        street_address: values.street_address,
        apartment: values.apartment || null,
        city: values.city,
        state: values.state || null,
        postal_code: values.postal_code,
        delivery_instructions: values.delivery_instructions || null,
      };
    }

    submittingLockRef.current = true;
    try {
      const createdOrder = await placeOrder(payload);
      clearCart();
      navigate(`/order-confirmation/${createdOrder.order_number}`, {
        state: { order: createdOrder },
        replace: true,
      });
    } catch (err) {
      setSubmitError(extractApiError(err, "Unable to place order. Please review your details."));
      submittingLockRef.current = false;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-beige-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">
          Secure Checkout
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-charcoal">
          Delivery &amp; Payment
        </h1>
      </div>

      {(submitError || previewError || hasUnavailable) && (
        <div className="mt-6 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p>{submitError || previewError || "One or more items in your cart are currently unavailable."}</p>
            {hasUnavailable && (
              <Link to="/cart" className="mt-1 inline-block font-semibold underline">
                Return to Cart to update items
              </Link>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-8 lg:grid-cols-12" noValidate>
        <div className="space-y-6 lg:col-span-7">
          {/* Customer Contact */}
          <section className="surface-card p-6">
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              1. Contact Information
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-charcoal">Full Name</label>
                <input
                  type="text"
                  {...register("customer_name", { required: "Recipient name is required." })}
                  className="input-field mt-1"
                />
                {errors.customer_name && (
                  <p className="mt-1 text-xs text-red-700">{errors.customer_name.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal">Email</label>
                <input
                  type="email"
                  {...register("customer_email", { required: "Email is required." })}
                  className="input-field mt-1"
                />
                {errors.customer_email && (
                  <p className="mt-1 text-xs text-red-700">{errors.customer_email.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal">Phone Number</label>
                <input
                  type="tel"
                  {...register("customer_phone", { required: "Phone number is required." })}
                  className="input-field mt-1"
                />
                {errors.customer_phone && (
                  <p className="mt-1 text-xs text-red-700">{errors.customer_phone.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* Delivery Address */}
          <section className="surface-card p-6">
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              2. Delivery Address
            </h2>

            {savedAddresses.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {savedAddresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border p-3.5 transition-colors ${
                      selectedAddressId === String(addr.id)
                        ? "border-terracotta bg-terracotta-tint"
                        : "border-beige-200 bg-white hover:bg-beige-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="saved_address"
                      checked={selectedAddressId === String(addr.id)}
                      onChange={() => setSelectedAddressId(String(addr.id))}
                      className="mt-1 text-terracotta focus:ring-terracotta"
                    />
                    <div className="text-sm">
                      <span className="font-semibold text-charcoal">{addr.label}</span>
                      <p className="text-slateink">
                        {addr.street_address}
                        {addr.apartment ? `, ${addr.apartment}` : ""}, {addr.city}{" "}
                        {addr.state || ""} {addr.postal_code}
                      </p>
                      {addr.delivery_instructions && (
                        <p className="mt-0.5 text-xs text-slateink">
                          Note: {addr.delivery_instructions}
                        </p>
                      )}
                    </div>
                  </label>
                ))}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-md border p-3.5 text-sm font-medium ${
                    selectedAddressId === "new"
                      ? "border-terracotta bg-terracotta-tint text-charcoal"
                      : "border-beige-200 bg-white text-slateink hover:bg-beige-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="saved_address"
                    checked={selectedAddressId === "new"}
                    onChange={() => setSelectedAddressId("new")}
                    className="text-terracotta focus:ring-terracotta"
                  />
                  <MapPin className="h-4 w-4 text-terracotta" />
                  <span>Deliver to a new address</span>
                </label>
              </div>
            )}

            {selectedAddressId === "new" && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-charcoal">
                    Address Label
                  </label>
                  <input
                    type="text"
                    {...register("label")}
                    className="input-field mt-1"
                    placeholder="Home / Office"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal">
                    Apartment / Suite (Optional)
                  </label>
                  <input
                    type="text"
                    {...register("apartment")}
                    className="input-field mt-1"
                    placeholder="Apt 304"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-charcoal">
                    Street Address
                  </label>
                  <input
                    type="text"
                    {...register("street_address", {
                      required:
                        selectedAddressId === "new" ? "Street address is required." : false,
                    })}
                    className="input-field mt-1"
                    placeholder="418 Barton Springs Rd"
                  />
                  {errors.street_address && (
                    <p className="mt-1 text-xs text-red-700">{errors.street_address.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal">City</label>
                  <input
                    type="text"
                    {...register("city", {
                      required: selectedAddressId === "new" ? "City is required." : false,
                    })}
                    className="input-field mt-1"
                    placeholder="Austin"
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-red-700">{errors.city.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal">State</label>
                    <input
                      type="text"
                      {...register("state")}
                      className="input-field mt-1"
                      placeholder="TX"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      {...register("postal_code", {
                        required:
                          selectedAddressId === "new" ? "Postal code is required." : false,
                      })}
                      className="input-field mt-1"
                      placeholder="78704"
                    />
                    {errors.postal_code && (
                      <p className="mt-1 text-xs text-red-700">{errors.postal_code.message}</p>
                    )}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-charcoal">
                    Address Instructions (Gate code, lobby drop-off)
                  </label>
                  <input
                    type="text"
                    {...register("delivery_instructions")}
                    className="input-field mt-1"
                    placeholder="Gate code #1234, call upon arrival"
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slateink sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="h-4 w-4 rounded border-beige-300 text-terracotta focus:ring-terracotta"
                  />
                  <span>Save this address to my account for future orders</span>
                </label>
              </div>
            )}

            <div className="mt-4">
              <label className="block text-xs font-semibold text-charcoal">
                Order &amp; Kitchen Delivery Notes (Optional)
              </label>
              <textarea
                rows={2}
                {...register("delivery_notes")}
                className="input-field mt-1"
                placeholder="No cutlery needed, ring doorbell once..."
              />
            </div>
          </section>

          {/* Payment Method */}
          <section className="surface-card p-6">
            <h2 className="font-serif text-xl font-semibold text-charcoal">
              3. Payment Method
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("cash_on_delivery")}
                className={`flex items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                  paymentMethod === "cash_on_delivery"
                    ? "border-terracotta bg-terracotta-tint"
                    : "border-beige-200 bg-white hover:bg-beige-50"
                }`}
              >
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                <div>
                  <span className="block text-sm font-semibold text-charcoal">
                    Cash on Delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-slateink">
                    Pay in cash when your order arrives at your door.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("test_card")}
                className={`flex items-start gap-3 rounded-md border p-4 text-left transition-colors ${
                  paymentMethod === "test_card"
                    ? "border-terracotta bg-terracotta-tint"
                    : "border-beige-200 bg-white hover:bg-beige-50"
                }`}
              >
                <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                <div>
                  <span className="block text-sm font-semibold text-charcoal">
                    Card Payment (Test Mode)
                  </span>
                  <span className="mt-0.5 block text-xs text-slateink">
                    Simulated gateway test card. Card numbers are never stored.
                  </span>
                </div>
              </button>
            </div>

            {paymentMethod === "test_card" && (
              <div className="mt-4 rounded-md border border-beige-200 bg-beige-50 p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-medium text-slateink">
                  <ShieldCheck className="h-4 w-4 text-terracotta" />
                  <span>
                    Test Mode Sandbox — Do not enter a real card. Only a synthetic reference ID is
                    recorded.
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold text-charcoal">
                      Test Card Number
                    </label>
                    <input
                      type="text"
                      value={testCardNumber}
                      onChange={(e) => setTestCardNumber(e.target.value)}
                      className="input-field mt-1"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-charcoal">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={testCardExpiry}
                      onChange={(e) => setTestCardExpiry(e.target.value)}
                      className="input-field mt-1"
                      placeholder="12/28"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-charcoal">CVC</label>
                    <input
                      type="text"
                      value={testCardCvc}
                      onChange={(e) => setTestCardCvc(e.target.value)}
                      className="input-field mt-1"
                      placeholder="424"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-5">
          <div className="surface-card sticky top-24 bg-beige-50 p-6">
            <h2 className="font-serif text-xl font-semibold text-charcoal">Order Summary</h2>

            <ul className="mt-4 divide-y divide-beige-200">
              {items.map((item) => (
                <li key={item.cartKey} className="flex justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-charcoal">
                      {item.quantity} &times; {item.name}
                    </p>
                    {item.customizations && Object.keys(item.customizations).length > 0 && (
                      <p className="text-xs text-slateink">
                        {Object.values(item.customizations).join(", ")}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-charcoal">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-beige-200 pt-4 text-sm">
              <div className="flex justify-between text-slateink">
                <dt>Subtotal</dt>
                <dd className="font-medium text-charcoal">
                  {formatCurrency(activeTotals.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-slateink">
                <dt>Delivery Fee</dt>
                <dd className="font-medium text-charcoal">
                  {Number(activeTotals.delivery_fee) === 0
                    ? "Free"
                    : formatCurrency(activeTotals.delivery_fee)}
                </dd>
              </div>
              <div className="flex justify-between text-slateink">
                <dt>Tax ({Number(activeTotals.tax_rate)}%)</dt>
                <dd className="font-medium text-charcoal">
                  {formatCurrency(activeTotals.tax_amount)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-beige-200 pt-3 text-base font-bold text-charcoal">
                <dt>Total Payable</dt>
                <dd>{formatCurrency(activeTotals.total_amount)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={isSubmitting || hasUnavailable}
              className="btn-primary mt-6 w-full py-3"
            >
              <Lock className="h-4 w-4" />
              {isSubmitting
                ? "Confirming Order..."
                : `Place Order · ${formatCurrency(activeTotals.total_amount)}`}
            </button>
            <p className="mt-3 text-center text-xs text-slateink">
              Totals are verified directly with the kitchen server before order creation.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
