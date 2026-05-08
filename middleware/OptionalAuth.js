import jwt from "jsonwebtoken";
import User from "../model/UserModel.js";
import asyncHandler from "express-async-handler";

const optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id).select("-password");
    if (user) req.user = user;
    return next();
  } catch (err) {
    // token invalid/expired -> ignore and proceed as guest
    return next();
  }
});

export default optionalAuth;
