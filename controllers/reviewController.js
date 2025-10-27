const { addFlash } = require("./helpers/flash");
const reviewService = require("../services/reviewService");

exports.createReview = async (req, res, next) => {
  try {
    await reviewService.createReview(req.params.id, req.user._id, req.body);

    addFlash(req, "success", "Review saved");
    return res.redirect("back");
  } catch (err) {
    if (err && err.code === 11000) {
      addFlash(req, "error", "You have already reviewed this store");
      return res.redirect("back");
    }
    return next(err);
  }
};
