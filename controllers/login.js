const User = require("../Model/user");
const passport = require("passport");

// REGISTER FORM
module.exports.renderRegister = (req, res) => {
  res.render("./userLogin/register.ejs");
};

// REGISTER USER
module.exports.registerUser = async (req, res, next) => {
  try {
    let { email, username, password } = req.body;

    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);

    req.login(registeredUser, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", "Account created successfully!");
      res.redirect("/listings");
    });
  } catch (err) {
    req.flash("error", err.message);
    res.redirect("/register");
  }
};

// LOGIN FORM
module.exports.renderLogin = (req, res) => {
  res.render("./userLogin/login.ejs");
};

// LOGIN USER (POST HANDLER AFTER PASSPORT)
module.exports.loginUser = (req, res) => {
  req.flash("success", "Welcome back!");
  const redirectUrl = res.locals.redirectUrl || "/listings";
  delete req.session.redirectUrl;
  res.redirect(redirectUrl);
};

// LOGOUT USER
module.exports.logoutUser = (req, res, next) => {
  req.logout(function (err) {
    if (err) {
      return next(err);
    }
    req.flash("success", "Logout was successful");
    res.redirect("/listings");
  });
};
