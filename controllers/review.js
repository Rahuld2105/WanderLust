const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");

const isLoggedIn = require("../middleware.js");
const { isAuthor } = require("../middleware.js");

const reviewController = require("../controllers/reviews.js");

// POST REVIEW
router.post(
  "/",
  reviewController.validateReview,
  isLoggedIn,
  wrapAsync(reviewController.createReview)
);

// DELETE REVIEW
router.delete(
  "/:reviewId",
  isLoggedIn,
  isAuthor,
  wrapAsync(reviewController.deleteReview)
);

module.exports = router;
