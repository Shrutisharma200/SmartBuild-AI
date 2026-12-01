const mongoose = require('mongoose')

const contractorSchema = new mongoose.Schema({
    contractorName:{
        type:String,
        required:true
    },
    companyName:{
        type:String,
        required:true
    },
    phone:{
        type:String,
        required:true
    },
    workType:{
        type:String,
        required:true
    },
    contractAmount:{
        type:Number,
        required:true,
        min:0
    },
    projectName:{
        type: String,
        required: true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true

    }

}, {timestamps:true})

const Contractor = mongoose.model('Contractor', contractorSchema)

module.exports = Contractor