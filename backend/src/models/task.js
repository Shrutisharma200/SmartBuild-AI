const mongoose =  require('mongoose')

const taskSchema = new mongoose.Schema({
    taskName:{
        type:String,
        required:true,
        trim:true
    },
    assignedTo:{
        type:String,
        required:true,
        trim:true
    },
    dueDate:{
        type:Date,
        required:true
    },
    status: {
    type: String,
    enum: ['Pending', 'Completed'],
    default: 'Pending'
},
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
        
    }
},{timestamps:true})

const Task = mongoose.model('Task', taskSchema)

module.exports = Task

