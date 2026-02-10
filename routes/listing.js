const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");

const isLoggedIn = require("../middleware.js");
const { isOwner } = require("../middleware.js");

const listingController = require("../controllers/listing.js");
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload = multer({storage});

// INDEX ROUTE
// shows all listings
router.get(
  "/",
  wrapAsync(listingController.index)
);

// NEW ROUTE
// shows form to create a new listing
router.get(
  "/new",
  isLoggedIn,
  listingController.renderNewForm
);

// SHOW ROUTE
// shows details of a single listing
router.get(
  "/:id",
  wrapAsync(listingController.showListing)
);

// CREATE ROUTE
// creates a new listing in database
router.post(
  "/",
  isLoggedIn,
  upload.single("listing[image]"),
  listingController.validateListing,
  wrapAsync(listingController.createListing)
  
);

// EDIT ROUTE
// shows form to edit an existing listing
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

// UPDATE ROUTE
// updates an existing listing in database
router.patch(
  "/:id",
  isLoggedIn,
  isOwner,
  upload.single("listing[image]"),
  wrapAsync(listingController.updateListing)
);

// DELETE ROUTE
// deletes a listing from database
router.delete(
  "/:id",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.deleteListing)
);


module.exports = router;
