const mongoose = require('mongoose')

const workerSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim: true
    },
    role:{
        type:String,
        required:true,
        trim: true
    },
    phone:{
        type:String,
        required:true,
        match: /^[6-9]\d{9}$/
    },
    project:{
        type:String,
        required:true,
        trim: true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true

    }
},{timestamps:true})

const Worker = mongoose.model ('Worker', workerSchema)

module.exports = Worker