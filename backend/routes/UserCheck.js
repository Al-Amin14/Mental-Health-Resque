const express=require('express')
const routes=express.Router()
const mongoose=require('mongoose')
const handleusers = require('../middleware/handleusers')
const users=require('../model/signUp.js')
const chats=require('../model/chated.js')
const Report=require('../model/Report.js')

routes.get('/usersDetails',handleusers,(req,res)=>{
    users.find().select("fullname role").then(result=>{
        // console.log(result)
        res.json(result)
    }).catch(error=>{
        console.log(error)
        res.json(error)
    })
})



// Public totals for the home page. Never add personal details here
routes.get('/stats',async (req,res)=>{
    try{
        const [clients,psychologists,reports,totalchats]=await Promise.all([
            users.countDocuments({role:"Client"}),
            users.countDocuments({role:{$ne:"Client"}}),
            Report.countDocuments(),
            chats.countDocuments()
        ])
        res.json({clients,psychologists,reports,chats:totalchats})
    }catch(error){
        res.status(422).json({error:"There is a problem"})
    }
})

module.exports=routes   