const mongoose = require('mongoose');
require('dotenv').config();

const connectDb = async  () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("server is concted ✅")
    }
    catch{
        console.log("sever have some error ❌")
    }
};

module.exports = connectDb;