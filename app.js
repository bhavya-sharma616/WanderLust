if(process.env.NODE_ENV!= "production"){
    require("dotenv").config();
}

//console.log(process.env.SECRET); will print the secret accessed from env file using dotenv

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path")
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate")
const ExpressError = require("./utils/expressError.js");
const session=require("express-session");
let MongoStore = require('connect-mongo');
if (MongoStore && MongoStore.default) MongoStore = MongoStore.default;
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local");
const User=require("./models/user.js");
const multer=require("multer");
const upload=multer({dest:'uploads/'})

const listingRouter=require("./routes/listing.js");
const reviewRouter=require("./routes/review.js");
const userRouter=require("./routes/user.js");

const dbUrl=process.env.ATLAS_URL;

main().then(() => {
    console.log("connected to db");
}).catch((err) => {
    console.log(err);
})

async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname, "/public")));


let store;
if (typeof MongoStore.create === 'function') {
    store = MongoStore.create({
        mongoUrl: dbUrl,
        crypto: {
            secret: process.env.SECRET,
        },
        touchAfter: 24 * 3600,
    });
} else {
    store = new MongoStore({
        mongoUrl: dbUrl,
        crypto: {
            secret: process.env.SECRET,
        },
        touchAfter: 24 * 3600,
    });
}

store.on("error", (err) => {
    console.log("ERROR on MONGO STORE", err);
});

const sessionOptions={
    store,
    secret:"mysupersecretcode",
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:new Date(Date.now()+7*24*60*60*1000),
        maxAge:7*24*60*60*1000,
        httpOnly:true,
    },
};

app.use(session(sessionOptions))
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));   

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
})

// app.get("/demouser",async(req,res)=>{
//     let fakeUser=new User({
//         email:"student@gmail.com",
//         username:"delta-student"
//     })
//     let registeredUser = await User.register(fakeUser,"password");
//     res.send(registeredUser);
// })

//Listings
app.use("/listings",listingRouter);

//ReVIEWS
app.use("/listings/:id/reviews",reviewRouter);

//Users
app.use("/",userRouter);

app.use((req, res, next) => {
    next(new ExpressError(404, "Page not found!"))
})
app.use((err, req, res, next) => {
    let { statusCode =500, message="something went wrong!"  } = err;
    //res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{err});
})

app.listen(8080, () => {
    console.log("server is listening to port 8080");
});