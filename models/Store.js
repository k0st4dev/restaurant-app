const mongoose = require("mongoose");
mongoose.Promise = global.Promise;
const slugify = require("slugify");

const storeSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    required: "Please enter a store name!",
  },
  slug: String,
  description: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  tags: [String],

  photo: String,

  owner: {
    type: mongoose.Schema.ObjectId,
    ref: "User", // tell MongoDB the relation with model "User"
    required: "You must supply an author",
  },
  created: {
    type: Date,
    default: Date.now,
  },
});

// **********PRE-SAVE HOOK**********
storeSchema.pre("save", async function (next) {
  if (!this.isModified("name")) return next();

  this.slug = slugify(this.name, { lower: true, strict: true });

  const slugRegEx = new RegExp(`^(${this.slug})(-\\d+)?$`, "i");
  const storesWithSlug = await this.constructor.find({ slug: slugRegEx });

  if (storesWithSlug.length) {
    this.slug = `${this.slug}-${storesWithSlug.length + 1}`;
  }

  next();
});

//****************INDEXES************
storeSchema.index({
  name: "text",
  description: "text",
});

storeSchema.statics.getTagsList = function () {
  return this.aggregate([
    { $unwind: "$tags" },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
};

storeSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "store",
});

// *************PRE-FIND HOOKs********* -> popilate virtual field REVIEWS
function autopopulate(next) {
  this.populate("reviews");
  next();
}
storeSchema.pre("find", autopopulate);
storeSchema.pre("findOne", autopopulate);

storeSchema.statics.getTopStores = function () {
  return this.aggregate([
    {
      $lookup: {
        from: "reviews",
        localField: "_id",
        foreignField: "store",
        as: "reviews",
      },
    },
    {
      $match: { "reviews.1": { $exists: true } },
    },
    {
      $addFields: { averageRating: { $avg: "$reviews.rating" } },
    },
    {
      $sort: { averageRating: -1 },
    },
    {
      $limit: 10,
    },
  ]);
};

// link "Store" with the storeSchema and make it importable
module.exports = mongoose.model("Store", storeSchema);
