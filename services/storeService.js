const Store = require("../models/Store");

exports.createStore = async (storeData) => {
  const store = new Store(storeData);
  const savedStore = await store.save();
  return savedStore;
};

exports.getStoreBySlug = async (slug) => {
  const store = await Store.findOne({ slug });
  return store;
};

exports.getStores = async () => {
  const stores = await Store.find();
  return stores;
};

exports.getStoreById = async (id) => {
  return Store.findById(id);
};

exports.updateStore = async (id, userId, updateData) => {
  return Store.findOneAndUpdate({ _id: id, owner: userId }, updateData, {
    new: true,
    runValidators: true,
  }).exec();
};

exports.searchStores = async (query, limit) => {
  const stores = await Store.find(
    { $text: { $search: query } },
    { score: { $meta: "textScore" } }
  )
    .sort({ score: { $meta: "textScore" } })
    .limit(limit);

  return stores;
};

exports.getTagsList = async () => {
  return Store.getTagsList();
};

exports.getStoresByTag = async (tagQuery) => {
  return Store.find({ tags: tagQuery });
};

exports.getTopStores = async () => {
  const topStores = await Store.getTopStores();
  return topStores;
};

exports.listStores = async (page = 1, limit = 4) => {
  const skip = page * limit - limit;

  const storesPromise = Store.find().skip(skip).limit(limit).sort({
    created: "desc",
  });

  const countPromise = Store.countDocuments();

  const [stores, count] = await Promise.all([storesPromise, countPromise]);

  const pages = Math.ceil(count / limit);

  return { stores, count, pages };
};
