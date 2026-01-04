const mongoose=require("mongoose");
const data=require("./data");
const Listing=require("../models/listing.js");

const MONGO_URL="mongodb://127.0.0.1:27017/wanderlust";
main().then(()=>{
    console.log("connected to db");
}).catch((err)=>{
    console.log(err);
})
async function main(){
    await mongoose.connect(MONGO_URL);
}

const initDB=async()=>{
    await Listing.deleteMany({});
    data.data=data.data.map((obj)=>({...obj,owner:"694e32d99ee8fe08ade8799c",}))
    

    await Listing.insertMany(data.data);
    console.log("Data was initialised");
}
initDB();