const mongoose = require('mongoose')

const userschema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true 
    },
    email: {
        type: String,
        required: true,
        unique: true, 
        trim: true
    }, 
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    profile:{
        type:String,
        default: ""
    },
    bio: {
        type: String, 
        default: ""
    },
    followers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    following: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
},
{timestamps: true}
);

module.exports = mongoose.model('User', userschema)