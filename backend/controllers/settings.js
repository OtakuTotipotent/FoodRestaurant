const Joi = require("joi");
const { getRestaurantSettings } = require("../services/restaurantSettings");
const { ONLINE_PAYMENTS_CONFIGURED } = require("../configs/index");

const optionalUrl = Joi.string()
  .trim()
  .uri({ scheme: ["http", "https"] })
  .allow("")
  .default("");
const settingsSchema = Joi.object({
  restaurantName: Joi.string().trim().min(2).max(80).required(),
  phone: Joi.string().trim().max(30).allow("").required(),
  whatsapp: Joi.string().trim().max(30).allow("").required(),
  email: Joi.string().trim().email().allow("").required(),
  address: Joi.string().trim().max(300).allow("").required(),
  openingHours: Joi.string().trim().max(300).allow("").required(),
  deliveryFee: Joi.number().min(0).max(100000).required(),
  allowDelivery: Joi.boolean().required(),
  allowPickup: Joi.boolean().required(),
  allowCashPayment: Joi.boolean().required(),
  allowOnlinePayment: Joi.boolean().required(),
  socialLinks: Joi.object({
    facebook: optionalUrl,
    instagram: optionalUrl,
    tiktok: optionalUrl,
    x: optionalUrl,
  }).required(),
});

const settingsController = {
  async get(req, res, next) {
    try {
      const settings = await getRestaurantSettings();
      return res.status(200).json({
        settings,
        onlinePaymentsConfigured: ONLINE_PAYMENTS_CONFIGURED,
      });
    } catch (error) {
      return next(error);
    }
  },

  async update(req, res, next) {
    try {
      const { error, value } = settingsSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      if (error) return next(error);

      const settings = await getRestaurantSettings();
      Object.assign(settings, value, { updatedBy: req.user._id });
      await settings.save();

      return res.status(200).json({
        message: "Restaurant settings updated successfully.",
        settings,
        onlinePaymentsConfigured: ONLINE_PAYMENTS_CONFIGURED,
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = settingsController;
