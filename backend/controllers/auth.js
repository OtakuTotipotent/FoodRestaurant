const Joi = require("joi");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const UserDTO = require("../utils/userDTO");
const JWTService = require("../services/JWT");
const RefreshToken = require("../models/token");

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,25}$/;

const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", authCookieOptions);
  res.clearCookie("refreshToken", authCookieOptions);
};

const authController = {
  // Signup
  async signup(req, res, next) {
    try {
      // Validate input
      const userSignupSchema = Joi.object({
        username: Joi.string().trim().lowercase().min(3).max(30).required(),
        fullname: Joi.string().trim().max(30).required(),
        email: Joi.string().trim().email().lowercase().required(),
        password: Joi.string().pattern(passwordPattern).required(),
        confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
        role: Joi.forbidden(),
      });

      const { error, value } = userSignupSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) return next(error);

      const { username, fullname, email, password } = value;

      // Check existing account
      const existingUser = await User.findOne({
        $or: [{ email }, { username }],
      });

      if (existingUser) {
        if (existingUser.username === username) {
          return res.status(409).json({
            message: "Username already exists.",
          });
        }
        return res.status(409).json({
          message: "Email already exists.",
        });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const user = await User.create({
        username,
        fullname,
        email,
        password: hashedPassword,
      });

      // Generate Token
      const accessToken = JWTService.signAccessToken({ _id: user._id }, "30m");
      const refreshToken = JWTService.signRefreshToken(
        {
          _id: user._id,
        },
        "60m",
      );

      await JWTService.storeRefreshToken(refreshToken, user._id);

      res.cookie("accessToken", accessToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 30,
      });

      res.cookie("refreshToken", refreshToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 60,
      });

      // Send safe response
      const userDto = new UserDTO(user);
      return res.status(201).json({
        message: "Account created successfully.",
        user: userDto,
        auth: true,
      });

      // Error handling
    } catch (error) {
      return next(error);
    }
  },

  // Signin
  async signin(req, res, next) {
    try {
      // Validate input
      const userSigninSchema = Joi.object({
        username: Joi.string().trim().min(3).max(30).required(),
        password: Joi.string().pattern(passwordPattern).required(),
      });

      const { error, value } = userSigninSchema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (error) return next(error);

      // Check credentials
      const { username, password } = value;
      const user = await User.findOne({ username });
      if (!user) {
        const error = {
          status: 401,
          message: "Username does not exist!",
        };

        return next(error);
      }

      const match = await bcrypt.compare(password, user.password);
      if (!match) {
        const error = {
          status: 401,
          message: "Wrong password!",
        };
        return next(error);
      }

      if (user.isActive === false) {
        return res.status(403).json({
          message: "Your account is disabled. Please contact FoodRest support.",
        });
      }

      // Generate Token
      const accessToken = JWTService.signAccessToken({ _id: user._id }, "30m");
      const refreshToken = JWTService.signRefreshToken(
        { _id: user._id },
        "60m",
      );

      await RefreshToken.updateOne(
        { userId: user._id },
        { token: refreshToken },
        { upsert: true },
      );

      res.cookie("accessToken", accessToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 30,
      });

      res.cookie("refreshToken", refreshToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 60,
      });

      // Send safe response
      const userDto = new UserDTO(user);
      return res.status(200).json({
        message: "Account signin successfully.",
        user: userDto,
        auth: true,
      });
    } catch (error) {
      return next(error);
    }
  },

  // Signout
  async signout(req, res, next) {
    try {
      const { refreshToken } = req.cookies;

      if (refreshToken) {
        await RefreshToken.deleteOne({
          token: refreshToken,
        });
      }

      clearAuthCookies(res);

      return res.status(200).json({
        message: "Account signout successful",
        user: null,
        auth: false,
      });
    } catch (error) {
      return next(error);
    }
  },

  // Refresh
  async refresh(req, res, next) {
    try {
      // Get refresh token
      const ogRefreshToken = req.cookies?.refreshToken;

      if (!ogRefreshToken) {
        clearAuthCookies(res);

        return res.status(401).json({
          message: "Unauthorized",
          user: null,
          auth: false,
        });
      }

      // Verify refresh token
      let verifiedRefreshToken;

      try {
        verifiedRefreshToken =
          JWTService.verifyRefreshToken(ogRefreshToken);
      } catch (error) {
        const jwtErrors = [
          "TokenExpiredError",
          "JsonWebTokenError",
          "NotBeforeError",
        ];

        if (jwtErrors.includes(error.name)) {
          await RefreshToken.deleteOne({
            token: ogRefreshToken,
          });

          clearAuthCookies(res);

          return res.status(401).json({
            message: "Session expired. Please sign in again.",
            user: null,
            auth: false,
          });
        }

        throw error;
      }

      const id = verifiedRefreshToken._id;

      // Find user
      const user = await User.findById(id);

      if (!user || user.isActive === false) {
        await RefreshToken.deleteOne({
          token: ogRefreshToken,
        });

        clearAuthCookies(res);

        return res.status(401).json({
          message: "Your account is no longer active.",
          user: null,
          auth: false,
        });
      }

      // Generate new tokens
      const accessToken = JWTService.signAccessToken(
        { _id: user._id },
        "30m",
      );

      const refreshToken = JWTService.signRefreshToken(
        { _id: user._id },
        "60m",
      );

      // Rotate refresh token atomically
      const updatedToken = await RefreshToken.findOneAndUpdate(
        {
          userId: user._id,
          token: ogRefreshToken,
        },
        {
          $set: { token: refreshToken },
        },
        {
          new: true,
        },
      );

      if (!updatedToken) {
        clearAuthCookies(res);

        return res.status(401).json({
          message: "Unauthorized",
          user: null,
          auth: false,
        });
      }

      // Set new cookies
      res.cookie("accessToken", accessToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 30,
      });

      res.cookie("refreshToken", refreshToken, {
        ...authCookieOptions,
        maxAge: 1000 * 60 * 60,
      });

      // Return safe user data
      const userDto = new UserDTO(user);

      return res.status(200).json({
        message: "Account token refreshed!",
        user: userDto,
        auth: true,
      });
    } catch (error) {
      return next(error);
    }
  },
};

module.exports = authController;
