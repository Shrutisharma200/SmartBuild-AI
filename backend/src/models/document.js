const mongoose = require('mongoose')

const documentSchema = new mongoose.Schema({
    documentName: {
        type: String,
        required: true,
        trim:true
    },
    type: {
        type: String,
        required: true
    },
    uploadedOn: {
        type: Date,
        required: true
    },
    project: {
        type: String,
        required: true
    },
    filePath: {
    type: String,
    required: true
},
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
},{timestamps:true})

const Document = mongoose.model('Document', documentSchema)

module.exports = Document
