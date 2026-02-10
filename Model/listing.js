const mongoose = require("mongoose");
const Review = require("./review.js");
const { types } = require("joi");

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,

  image: {
    filename: {
      type:String,
      require:true,
    },
    url: {
      type: String,
      default: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
    }
  },

  price: Number,
  location: String,
  country: String,
  review:[{
    type:mongoose.Schema.Types.ObjectId,
    ref:"Review",
  }],
  owner:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
  },
  geometry:{
    type: {
      type: String,
      enum: ['Point'], 
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  },
  category: 
  { type: String, 
    enum: ["trending","rooms","cities","mountains","castles","pools","camping","farms","arctic"] }

});

listingSchema.post("findOneAndDelete",async(doc)=>{
  if(doc){
    await Review.deleteMany({_id: {$in:doc.review}})
  }
})

module.exports = mongoose.model("Listing", listingSchema);
