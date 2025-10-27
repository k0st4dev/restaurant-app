const { getTestFlashes } = require("../services/testingService");
const { addFlash } = require("./helpers/flash");
const fileUpload = require("./helpers/fileUpload");
const storeService = require("../services/storeService");

exports.homePage = (req, res) => {
  const messages = getTestFlashes();
  messages.forEach((msg) => addFlash(req, msg.type, msg.message));

  res.render("extendingLayout");
};

exports.addStore = (req, res) => {
  res.render("editStore", { title: "Add Store" });
};

exports.createStore = async (req, res, next) => {
  try {
    await fileUpload.runVerify(req, res);

    const imageFilename = await fileUpload.resizeAndSaveImage(req);

    const storeData = {
      name: req.body.name,
      description: req.body.description,
      address: req.body.address,
      tags: req.body.tags,
      photo: imageFilename,
      owner: req.user._id,
    };

    const savedStore = await storeService.createStore(storeData);

    addFlash(req, "success", "Store created successfully.");
    res.redirect(`/store/${savedStore.slug}`);
  } catch (err) {
    next(err);
  }
};

exports.getStoreBySlug = async (req, res, next) => {
  try {
    const store = await storeService.getStoreBySlug(req.params.slug);

    if (!store) return next();

    res.render("store", {
      title: `Store ${store.name}`,
      store: store,
    });
  } catch (err) {
    next(err);
  }
};

exports.getStores = async (req, res, next) => {
  try {
    const page = req.params.page || 1;
    const limit = 4;
    const { stores, count, pages } = await storeService.listStores(page, limit);
    if (page > pages && count > 0) {
      addFlash(
        req,
        "info",
        `You asked for page ${page}, which doesn't exist. Redirected to page ${page}.`
      );
      return res.redirect(`/stores/page/${pages}`);
    }
    res.render("stores", {
      title: "Stores",
      stores: stores,
      page,
      pages,
      count,
    });
  } catch (err) {
    next(err);
  }
};

exports.editStore = async (req, res, next) => {
  try {
    const store = await storeService.getStoreById(req.params.id);

    if (!store) return next();

    if (!store.owner?.equals(req.user._id)) {
      addFlash(req, "error", "You are not the owner of this store.");
      return res.redirect(`/store/${store.slug}`);
    }

    res.render("editStore", {
      title: `Edit ${store.name}`,
      store: store,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateStore = async (req, res, next) => {
  try {
    //1. check for and verify uploaded file
    await fileUpload.runVerify(req, res);

    //2. Process new image (if any)
    const updatedImageFilename = await fileUpload.resizeAndSaveImage(req);

    //3. Aggregate all the data
    const updateData = {
      name: req.body.name,
      description: req.body.description,
      address: req.body.address,
      tags: req.body.tags,
    };

    if (updatedImageFilename) {
      updateData.photo = updatedImageFilename;
    }

    const updatedStore = await storeService.updateStore(
      req.params.id,
      req.user._id,
      updateData
    );
    if (!updatedStore) {
      addFlash(req, "error", "Not authorized or store not found.");
      return res.redirect("back");
    }

    addFlash(
      req,
      "success",
      `Successfully updated <strong>${updatedStore.name}</strong>. <a href="/store/${updatedStore.slug}">View store</a>`
    );

    res.redirect(`/stores/${updatedStore._id}/edit`);
  } catch (err) {
    next(err);
  }
};

exports.searchStores = async (req, res, next) => {
  try {
    const limit = 5;
    const stores = await storeService.searchStores(req.query.q, limit);

    res.json({ stores, length: stores.length });
  } catch (err) {
    next(err);
  }
};

exports.getStoresByTag = async (req, res, next) => {
  try {
    const tagQuery = req.params.tag ? req.params.tag : { $exists: true };

    const [tags, stores] = await Promise.all([
      storeService.getTagsList(),
      storeService.getStoresByTag(tagQuery),
    ]);

    res.render("tags", { title: "Tags", tags, stores, tag: req.params.tag });
  } catch (err) {
    next(err);
  }
};

exports.getTopStores = async (req, res, next) => {
  try {
    const topStores = await storeService.getTopStores();
    res.render("topStores", { topStores, title: "Top Stores" });
  } catch (err) {
    next(err);
  }
};
