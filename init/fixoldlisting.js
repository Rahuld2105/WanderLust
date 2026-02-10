require("dotenv").config({ path: "../.env" });

const mongoose = require("mongoose");
const Listing = require("../Model/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

// DEBUG (remove later if you want)
console.log("MAP_TOKEN:", process.env.MAP_TOKEN);

const geocodingClient = mbxGeocoding({
  accessToken: process.env.MAP_TOKEN,
});

const mongoURL = "mongodb://127.0.0.1:27017/wonderLand";

async function fixOldListings() {
  try {
    await mongoose.connect(mongoURL);
    console.log("DB connected");

    // Find listings with dummy coordinates
    const listings = await Listing.find({
      "geometry.coordinates": [0, 0],
    });

    console.log(`Found ${listings.length} listings to update`);

    for (let listing of listings) {
      const response = await geocodingClient
        .forwardGeocode({
          query: `${listing.location}, ${listing.country}`,
          limit: 1,
        })
        .send();

      if (response.body.features.length) {
        listing.geometry = response.body.features[0].geometry;
        await listing.save();
        console.log("Updated:", listing.title);
      } else {
        console.log("No location found for:", listing.title);
      }
    }

    console.log("Done fixing listings");
    mongoose.connection.close();
  } catch (err) {
    console.error("Error:", err);
  }
}

fixOldListings();
