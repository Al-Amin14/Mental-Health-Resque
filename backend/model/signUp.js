const mongoose =require('mongoose')

const USER=mongoose.Schema({
    fullname:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        require:true,
    },
    gender:{
        type:String,
        required:true,
    },
    age:{
        type:String,
        required:true,
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        required:true
    },
    // Set with approve.js. Only approved psychologists can read reports
    approved:{
        type:Boolean,
        default:false
    }
})

module.exports=mongoose.model("users",USER)