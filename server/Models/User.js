const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    token:{
        type:String
    },
    resetPasswordExpires:{
        type:Date
    }
},{
    timestamps : true
});

module.exports = mongoose.model("User",userSchema)