const mongoose = require('mongoose')

const materialSchema  = new mongoose.Schema({
    materialName:{
        type:String,
        required:true,
        trim:true
    },
    quantity:{
        type:Number,
        required:true,
        min:0
    },
    unit:{
        type:String,
        required:true,
        trim:true
    },
    cost:{
        type:Number,
        required:true,
        min:0
    },
   user:{
           type:mongoose.Schema.Types.ObjectId,
           ref:'User',
           required:true
        }
}, {timestamps:true})

const Material = mongoose.model('Material', materialSchema)

module.exports= Material