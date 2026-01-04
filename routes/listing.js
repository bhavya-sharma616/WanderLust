const express=require("express");
const router=express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner } = require("../middleware.js");
const {validateListing}=require("../middleware.js");
const listingController=require("../controllers/listing.js")
const multer=require("multer");
const {storage}=require("../cloudConfig.js");
const upload=multer({storage});

router
    .route("/")
    //index route
    .get(wrapAsync(listingController.index)) 
    //create route
    .post(
    isLoggedIn,
    
    upload.single("listing[image]"),
    validateListing, 
    wrapAsync(listingController.createListing)
    );

//search route
router.get("/search", 
    wrapAsync(listingController.searchByLocation)
);
    

//new route
router.get("/new",
    isLoggedIn, 
    listingController.renderNewForm
)

router
    .route("/:id")
    //show route
    .get(
        wrapAsync(listingController.showListing)
    )
    //update route
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listing[image]"),
        validateListing, 
        wrapAsync(listingController.updateListing)
    )
    //delete route
    .delete(
    isLoggedIn,
    isOwner, 
    wrapAsync(listingController.deleteListing)
)

//edit route
router.get("/:id/edit",
    isLoggedIn,
    isOwner, 
    wrapAsync(listingController.editListing)
)

module.exports=router;