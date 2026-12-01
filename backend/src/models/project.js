const mongoose = require('mongoose')

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Ongoing', 'Completed'],
        default: 'Pending'
    },
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    budget: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true

    }
}, { timestamps: true })

const Project = mongoose.model('Project', projectSchema)

module.exports = Project