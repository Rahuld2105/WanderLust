const Joi = require('joi');
const review = require('./Model/review');

const listingSchema = Joi.object({
    listing:Joi.object({
        title:Joi.string().required(),
        description:Joi.string().required(),
        location:Joi.string().required(),
        country:Joi.string().required().min(0),
        price:Joi.number().required(),
        image:Joi.string().allow("",null),
        category: Joi.string()
      .valid(
        "trending",
        "rooms",
        "cities",
        "mountains",
        "castles",
        "pools",
        "camping",
        "farms",
        "arctic"
      )
      .required(),
    }).required()
});

const reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().min(1).max(5).required(),
        comment: Joi.string().required(),
    }).required(),
});

module.exports = { listingSchema,reviewSchema };
