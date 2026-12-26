const mongoose=require('mongoose')
const {ObjectId}=mongoose.Schema.Types

const journalmodel=mongoose.Schema({
    user:{type:ObjectId,ref:"users",required:true,index:true},
    mood:{type:Number,min:1,max:5,required:true},
    text:{type:String,trim:true,default:""},
    // True only when the user chose to send this entry to the AI
    shared:{type:Boolean,default:false},
    reflection:{type:String,default:""},
    feelings:[String],
    steps:[String],
    affirmation:{type:String,default:""},
    support:{type:Boolean,default:false}
},{
    timestamps:true
})

module.exports=mongoose.model("journal",journalmodel)
