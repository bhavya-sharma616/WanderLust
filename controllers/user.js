const User=require("../models/user.js");

module.exports.signup=async(req,res)=>{
    try{
        let{username,email,password}=req.body;
        const newUser=new User({email,username});
        const registeredUser=await User.register(newUser,password);
        console.log(registeredUser);
        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }
            req.flash("success","Welcome to WanderLust");
            const redirectUrl=res.locals.redirectUrl || "/listings";
            res.redirect(redirectUrl);
        })
    }
    catch(e){
        req.flash("error","Username already exists");
        res.redirect("/signup");
    }
}

module.exports.login=async(req,res)=>{
    req.flash("success","Welcome back to WanderLust");
    const redirectUrl=res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
}

module.exports.logout=(req,res)=>{
    req.logOut((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out!");
        res.redirect("/listings")
    })
}