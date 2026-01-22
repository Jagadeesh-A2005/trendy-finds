/* ===== CORE DEPENDENCIES ===== */
const express = require("express");
const session = require("express-session");
const cors = require("cors");
const path = require("path");

/* ===== ROUTES ===== */
const signupRoutes = require("./routes/signup");
const loginRoutes = require("./routes/login");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const wishlistRoutes = require("./routes/wishlist");
const orderRoutes = require("./routes/orders");
const addressRoutes = require("./routes/address");
const adminRoutes = require("./routes/admin");

 
const authRoutes = require("./routes/auth"); 
/* ===== APP INIT ===== */
const app = express();
console.log("Backend index.js loaded");

/* ===== CORS ===== */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);

/* ===== BODY PARSERS ===== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ===== SESSION ===== */
app.use(
  session({
    name: "fsd2.sid",
    secret: "secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      sameSite: "lax",
      httpOnly: true
    }
  })
);

/* =====================================================
   API ROUTES  (⚠️ MUST COME BEFORE STATIC FILES ⚠️)
===================================================== */
app.use(signupRoutes);
app.use(loginRoutes);
app.use("/products",productRoutes);
app.use(cartRoutes);
app.use(wishlistRoutes);
app.use("/orders", orderRoutes);
app.use(addressRoutes);
app.use("/admin",adminRoutes);



/* =====================================================
   STATIC FRONTEND FILES (LAST)
===================================================== */
const FRONTEND_PATH = path.resolve(__dirname, "..", "frontend");

app.use(express.static(FRONTEND_PATH));
app.use("/src", express.static(path.join(FRONTEND_PATH, "src")));
app.use("/images", express.static(path.join(FRONTEND_PATH, "images")));
app.use("/css", express.static(path.join(FRONTEND_PATH, "css")));

/* ===== ROOT ===== */
app.get("/", (req, res) => {
  res.redirect("/login.html");
});

/* ===== SERVER ===== */
app.listen(4000, () => {
  console.log("Server running at http://localhost:4000");
});
