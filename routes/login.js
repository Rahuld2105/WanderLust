const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapAsync");
const { saveRedirectUrl } = require("../middleware");

const userController = require("../controllers/login.js");

// REGISTER ROUTES
router.get("/register", userController.renderRegister);

router.post(
  "/register",
  wrapAsync(userController.registerUser)
);

// LOGIN ROUTES
router.get("/login", userController.renderLogin);

router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  userController.loginUser
);

// LOGOUT ROUTE
router.get("/logout", userController.logoutUser);

module.exports = router;
