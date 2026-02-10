if(process.env.NODE_ENV!="production"){
  require("dotenv").config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const expressError = require("./utils/expressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./Model/user.js");


const listingsRoute = require("./routes/listing.js");
const reviewsRoute = require("./routes/review.js");
const loginRoute = require("./routes/login.js");
const { default: MongoStore } = require("connect-mongo");

let port = 8080;
let dburl = process.env.ATLASDB_URL;
// setup ejs-mate for layouts
app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// middleware to parse form data
app.use(express.urlencoded({ extended: true }));

// middleware to support PUT, PATCH, DELETE via forms
app.use(methodOverride("_method"));

// serve static files (css, js, images)
app.use(express.static(path.join(__dirname, "public")));

const store = MongoStore.create({
  mongoUrl:dburl,
  crypto:{
    secret:process.env.SECRET,
  },
  touchAfter:24*3600,
})

store.on("error",(err)=>{
  console.log("ERROR in MONGO SESSION STORE",err);
});
const sessionOptions = {
  store,
  secret:process.env.SECRET,
  resave:false,
  saveUninitialized:true,
  cookie:{
    expires:Date.now() + 7*24*60*60*1000,
    maxAge:1000*60*60*24*7,
    httpOnly:true,

  }
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());
// flash middleware
app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  next();
})
// database connection
main()
  .then(() => {
    console.log("Database connected");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(dburl);
}
// start server
app.listen(port, () => {
  console.log("app is listening to port no 8080");
});
app.get("/", (req, res) => {
  res.redirect("/listings");
});



app.use("/listings",listingsRoute);
app.use("/listings/:id/review",reviewsRoute);
app.use("/",loginRoute);




// page handling middlware
app.use((req,res,next)=>{
    next(new expressError(404,"page not found"));
})
// error handling middleware
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong"} = err;
    res.status(statusCode).render("listing/error.ejs",{err});
})


