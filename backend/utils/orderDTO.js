class OrderDTO {
  constructor(order) {
    this._id = order._id;
    this.orderNumber = order.orderNumber || "";
    this.user = order.user?.fullname
      ? {
          _id: order.user._id,
          fullname: order.user.fullname,
          username: order.user.username,
          email: order.user.email,
        }
      : null;

    this.items = (order.items || []).map((item) => ({
      productId: item.product ? String(item.product._id || item.product) : "",
      title: item.title,
      category: item.category,
      size: item.size,
      image: item.image,
      quantity: item.quantity,
      price: item.price,
      lineTotal: item.lineTotal,
    }));

    const customer = order.delivery || {};
    this.delivery = {
      customerName: customer.customerName || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
      message: customer.message || "",
    };

    this.fulfillmentType = order.fulfillmentType || "delivery";
    this.scheduledFor = order.scheduledFor || null;
    this.payment = {
      method: order.payment?.method || "cash",
      status: order.payment?.status || "pending",
      provider: order.payment?.provider || "none",
      checkoutUrl: order.payment?.checkoutUrl || "",
      paidAt: order.payment?.paidAt || null,
      transactionRef: order.payment?.transactionRef || "",
      refundStatus: order.payment?.refundStatus || "none",
      expiresAt: order.payment?.expiresAt || null,
    };
    this.subtotal = order.subtotal ?? order.bill;
    this.deliveryFee = order.deliveryFee || 0;
    this.bill = order.bill;
    this.status = order.status;
    this.createdAt = order.createdAt;
    this.updatedAt = order.updatedAt;
    this.deliveredAt = order.deliveredAt || null;
    this.deliveredAtEstimated = order.deliveredAtEstimated || false;
    this.isGuestOrder = !order.user;
  }
}

module.exports = OrderDTO;
