const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressError.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const Listing = require("../Model/listing.js");
const Review = require("../Model/review.js");
const isLoggedIn = require("../middleware.js");
const {isAuthor} = require("../middleware.js");



//validate review
const validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    throw new expressError(400, error.details[0].message);
  }
  next();
};

//post review
router.post(
  "/",
  validateReview,
  isLoggedIn,
  wrapAsync(async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let review = new Review(req.body.review);
    review.author = req.user._id;
    listing.review.push(review._id);

    await review.save();
    await listing.save();
    req.flash("success","Review created successfully");

    res.redirect(`/listings/${listing._id}`);
  })
);

// Deleting Review Route
router.delete("/:reviewId",isLoggedIn,isAuthor,wrapAsync(async(req,res)=>{
  let {id,reviewId} = req.params;
  await Listing.findByIdAndUpdate(id,{$pull:{review:reviewId}});
  await Review.findByIdAndDelete(reviewId);
  req.flash("success","review deleted successfully");
  res.redirect(`/listings/${id}`);
}))

module.exports = router;
