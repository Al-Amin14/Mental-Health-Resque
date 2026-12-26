const express=require('express')
const routes=express.Router()
const users=require('../model/signUp')
const chats=require('../model/chated')
const Message=require('../model/message')
const notification=require('../model/notifications')
const handleusers = require('../middleware/handleusers')


routes.post('/sendmessage',handleusers,async (req,res)=>{

    const {content,chatid}=req.body
    if(typeof content!=="string" || !content.trim() || !chatid){
        return res.status(422).json({error:"Please provide message"})
    }

    try{
        const myid=req.user._id.toString()
        const chat=await chats.findOne({_id:String(chatid),users:req.user._id})
        if(!chat){
            return res.status(403).json({error:"You are not in this chat"})
        }

        const newmessage=await Message.create({
            sender:req.user._id,
            message:content,
            chat:chat._id
        })
        await newmessage.populate([
            {path:"sender",select:"fullname email"},
            {path:"chat",select:"-unread",populate:{path:"users",select:"fullname email role"}}
        ])

        // Everyone in the chat except the sender
        const others=[...new Set(chat.users.map(String))].filter(id=>id!==myid)

        const update={$set:{latestmessage:newmessage._id}}
        if(others.length>0){
            update.$inc=Object.fromEntries(others.map(id=>["unread."+id,1]))
        }
        await chats.updateOne({_id:chat._id},update)

        if(others.length>0){
            // One notification per chat, always showing its latest message
            await notification.updateOne(
                {chat:chat._id},
                {$set:{content:newmessage.message,sender:req.user._id,tosend:others,notify:false}},
                {upsert:true}
            ).catch(error=>console.log(error))

            req.app.get("io")?.to(others).emit("message received",newmessage)
        }

        res.json(newmessage)
    }catch(error){
        console.log(error)
        res.status(422).json({error:"There is a problem"})
    }
})

routes.put('/readchat',handleusers,async (req,res)=>{
    const {chatid}=req.body
    if(!chatid){
        return res.status(422).json({error:"Provide details"})
    }
    try{
        // timestamps:false so that reading a chat does not move it up the list
        await chats.updateOne(
            {_id:String(chatid),users:req.user._id},
            {$set:{["unread."+req.user._id]:0}},
            {timestamps:false}
        )
        res.json({success:true})
    }catch(error){
        res.status(422).json({error:"There is a problem"})
    }
})

routes.get('/:chatid',handleusers,async (req,res)=>{
    try{
        const chat=await chats.exists({_id:req.params.chatid,users:req.user._id})
        if(!chat){
            return res.status(403).json({error:"You are not in this chat"})
        }
        const result=await Message.find({chat:req.params.chatid})
            .sort({createdAt:1})
            .populate("sender","fullname email")
        res.json(result)
    }catch(error){
        res.status(422).json({error:"There is a problem"})
    }
})

module.exports=routes