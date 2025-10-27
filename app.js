const express = require("express");
const path = require("path");
const router = require("./routes/router");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const utils = require("./utils");
const getMenuForRole = require("./config/menu");
const errorHandlers = require("./errors/errorHandlers");
const passport = require("passport");
const { initPassport } = require("./services/passportService");
const moment = require("moment");

// create our Express app
const app = express();

// serves up static files from the public folder
app.use(express.static(path.join(__dirname, "public")));

// VIEWS: this is the folder where we keep our pug files
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "pug"); // we use the engine pug

// Express body-parser implementation -> creates the "req.body" object
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Session middleware
app.use(
  session({
    secret: process.env.SECRET,
    key: process.env.KEY,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.DATABASE,
    }),
  })
);
// Passport
initPassport();
app.use(passport.initialize());
app.use(passport.session());

//Locals middleware
app.use((req, res, next) => {
  res.locals.utils = utils;
  res.locals.menu = getMenuForRole("user");
  res.locals.currentPath = req.path;
  res.locals.user = req.user || null;

  res.locals.moment = moment;
  next();
});

//Flash middleware
app.use((req, res, next) => {
  res.locals.flashes = req.session.flashes || [];
  delete req.session.flashes;
  next();
});

// ROUTER: anytime someone goes to '/anything', we will handle it with the module 'routes'
app.use("/", router);

// if above routes didnt work -> error 404 and forward to error handler
app.use(errorHandlers.notFound);

// if errors are just BD validations errors -> show them in flashes
app.use(errorHandlers.flashValidationErrors);

// Otherwise this was a really bad error we didnt expect
if (app.get("env") === "development") {
  /*Development Error Handler - Prints stack trace */
  app.use(errorHandlers.developmentErrors);
}

// production error handler
app.use(errorHandlers.productionErrors);

module.exports = app;
