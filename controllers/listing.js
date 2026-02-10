const Listing = require("../Model/listing.js");
const expressError = require("../utils/expressError.js");
const { listingSchema } = require("../schema.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({
  accessToken: mapToken
});

// validate listing
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
    throw new expressError(400, error.details[0].message);
  }
  next();
};

// INDEX
module.exports.index = async (req, res) => {
  let { search, category } = req.query;
  let Listings;

  if (category) {
    Listings = await Listing.find({ category });
  } else if (search) {
    Listings = await Listing.find({
      $or: [
        { country: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } }
      ]
    });
  } else {
    Listings = await Listing.find({});
  }

  res.render("./listing/index.ejs", { Listings, search, category });
};


// NEW
module.exports.renderNewForm = (req, res) => {
  res.render("./listing/new.ejs");
};

// SHOW
module.exports.showListing = async (req, res) => {
  let { id } = req.params;

  let List = await Listing.findById(id)
    .populate({
      path: "review",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!List) {
    req.flash("error", "The list you are trying to access doesnt exist");
    return res.redirect("/listings");
  }

  res.render("./listing/show.ejs", { List });
};

// CREATE
module.exports.createListing = async (req, res) => {
  let response = await geocodingClient
    .forwardGeocode({
      query:req.body.listing.location,
      limit:2,
    })
    .send();
  let url = req.file.path;
  let filename = req.file.filename;
  const newListing = new Listing(req.body.listing);
  newListing.geometry = response.body.features[0].geometry;
  newListing.owner = req.user._id;
  newListing.image = {url,filename};

  let listingres = await newListing.save();
  console.log(listingres);
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

// EDIT
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  let editList = await Listing.findById(id);

  res.render("listing/edit.ejs", { editList });
};

// UPDATE
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  if (!req.body.listing) {
    throw new expressError(400, "Listing does not present");
  }

  const listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body.listing },
    { new: true }
  );

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }

  req.flash("success", "Listing has been updated");
  res.redirect(`/listings/${id}`);
};


// DELETE
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;

  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing has been deleted");
  res.redirect("/listings");
};
