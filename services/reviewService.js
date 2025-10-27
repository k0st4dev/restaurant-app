const Review = require("../models/Review");

exports.createReview = async (storeId, userId, body) => {
  const reviewData = {
    store: storeId,
    author: userId,
    text: body.text,
    rating: body.rating,
  };

  const review = new Review(reviewData);
  const savedReview = await review.save();
  return savedReview;
};
