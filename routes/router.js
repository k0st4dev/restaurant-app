const express = require("express");
const router = express.Router();
const storeController = require("../controllers/storeController");
const { route } = require("../app");
const userController = require("../controllers/userController");
const authController = require("../controllers/authController");
const expressValidator = require("../controllers/helpers/expressValidator");
const reviewController = require("../controllers/reviewController");
const { catchErrors } = require("../errors/errorHandlers");

router.get("/", storeController.homePage);
router.get("/index/", storeController.homePage);
router.get("/add/", authController.isLoggedIn, storeController.addStore);
router.post("/add", authController.isLoggedIn, storeController.createStore);
router.get("/store/:slug", storeController.getStoreBySlug);
// SHOW ALL STORES
router.get("/stores", storeController.getStores);
// SHOW all Stores with pagination
router.get("/stores/page/:page", storeController.getStores);
// 1st EDIT STORE - show the form with current data
router.get("/stores/:id/edit", storeController.editStore);
// 2nd EDIT STORE - receive the updated data
router.post("/add/:id", storeController.updateStore);

// ***API REST --> functions to be consumed by the frontend via AJAX
//req.query -> /api/v1/search?q=hola
router.get("/api/v1/search", storeController.searchStores);

// SHOW all TAGs
router.get("/tags", storeController.getStoresByTag);
// SHOW a certain TAG
router.get("/tags/:tag", storeController.getStoresByTag);

//1st step SIGN-UP a USER -> show the form
router.get("/register", userController.registerForm);
//2nd step SING-UP a USER -> validate, register, login
router.post(
  "/register",
  expressValidator.registerValidators(), // middleware factory
  expressValidator.handleValidationErrors, // middleware functiono
  userController.registerUser, // middleware function
  authController.loginUser // middleware function
);

//LOG OUT
router.get("/logout", authController.logout);

//1st step LOG IN -> show the form
router.get("/login", authController.loginForm);
//2nd step LOG IN -> do the login
router.post("/login", authController.loginUser);

//SHOW ACCOUNT
router.get("/account", authController.isLoggedIn, userController.account);

//EDIT ACCOUNT
router.post(
  "/account",
  authController.isLoggedIn,
  userController.updateAccount
);

router.post(
  "/reviews/:id",
  authController.isLoggedIn,
  reviewController.createReview
);

router.get("/top", storeController.getTopStores);

// Receive forgot account action
router.post("/account/forgot", catchErrors(authController.forgot));

// 1st step RESET PASSWD -> show the form
router.get("/account/reset/:token", authController.showResetForm);

//2nd step RESET PASSWD -> change passwd
router.post(
  "/account/reset/:token",
  expressValidator.resetPasswordValidators(),
  expressValidator.handleValidationErrors,
  authController.updatePassword
);
module.exports = router;
