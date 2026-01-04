const mongoose=require("mongoose");
const Schema=mongoose.Schema;
const PLM=require("passport-local-mongoose");

const userSchema=new Schema({
    email:{
        type:String,
        required:true
    },
    //username aur password passportLocalMongoose khud hi define kr leta h
})

userSchema.plugin(PLM);
module.exports=mongoose.model("User",userSchema);