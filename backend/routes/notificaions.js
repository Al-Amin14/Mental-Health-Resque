const express=require('express')
const routes=express.Router()
const mongoose =require('mongoose')
const chat=require('../model/chated')
const message=require('../model/message')
const notification=require('../model/notifications')
const users=require('../model/signUp') 
const handleusers = require('../middleware/handleusers')


routes.get('/allnotification',handleusers,(req,res)=>{
    // Leave out messages I sent myself
    notification.find({tosend:req.user._id,sender:{$ne:req.user._id}}).populate("sender","-password").sort({updatedAt:-1}).then(result=>{
        res.json(result)
    }).catch(error=>{
        res.status(422).json({error:"There is a problem"})
    })
})


module.exports=routes