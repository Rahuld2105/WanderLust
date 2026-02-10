const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../Model/listing.js");

let mongoURL = 'mongodb://127.0.0.1:27017/wonderLand';

main().then(()=>{
    console.log("Database connected");
})
.catch((err)=>{
    console.log(err);
})
async function main() {
    await mongoose.connect(mongoURL);
}

const initDB = async()=>{
    await Listing.deleteMany();
    initData.data = initData.data.map((obj)=>({
        ...obj,
        owner:'6985c0801c1d7b0dc904cdf1',

    }))
    await Listing.insertMany(initData.data);
    console.log("data was initialize");
}
initDB();