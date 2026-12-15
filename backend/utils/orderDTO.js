class OrderDTO {
  constructor(order) {
    this._id = order._id;

    this.user =
      order.user?.fullname
        ? {
          _id: order.user._id,
          fullname: order.user.fullname,
          username: order.user.username,
          email: order.user.email,
        }
        : String(order.user);

    this.items = order.items.map((item) => ({
      productId: String(item.product),
      title: item.title,
      category: item.category,
      size: item.size,
      image: item.image,
      quantity: item.quantity,
      price: item.price,
      lineTotal: item.lineTotal,
    }));

    const delivery = order.delivery || {};

    this.delivery = {
      customerName: delivery.customerName || "",
      phone: delivery.phone || "",
      address: delivery.address || "",
      message: delivery.message || "",
    };

    this.bill = order.bill;
    this.status = order.status;
    this.createdAt = order.createdAt;
    this.updatedAt = order.updatedAt;

    this.deliveredAt = order.deliveredAt || null;
    this.deliveredAtEstimated = order.deliveredAtEstimated || false;
  }
}

module.exports = OrderDTO;