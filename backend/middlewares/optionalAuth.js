const JWTService = require("../services/JWT");
const User = require("../models/user");
const UserDTO = require("../utils/userDTO");

// Attach a valid customer session when present; continue as a guest otherwise.
const optionalAuth = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.accessToken;
    if (!accessToken) return next();

    const { _id } = JWTService.verifyAccessToken(accessToken);
    const user = await User.findById(_id);

    if (user && user.isActive !== false) {
      req.user = new UserDTO(user);
    }

    return next();
  } catch {
    // A stale optional session must not block guest checkout.
    return next();
  }
};

module.exports = optionalAuth;
