const mongoose = require("mongoose");
require("dotenv").config();

exports.connect = () => {
    mongoose.connect(process.env.DATABASE_URI)
    .then(() => {
        console.log("DB Connect Successfully");
    })
    .catch((error) => {
        console.log("DB Connection issue");
        console.log(error);
        process.exit(1);
    });
};