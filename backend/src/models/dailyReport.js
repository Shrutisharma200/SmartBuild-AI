const mongoose = require('mongoose')

const dailyReportSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true
    },
    summary: {
        type: String,
        required: true,
        trim:true
    },
    reportedBy: {
        type: String,
        required: true,
        trim:true
    },
    project: {
        type: String,
        required: true,
        trim:true
    },
    user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }

},{timestamps:true})

const DailyReport = mongoose.model('DailyReport', dailyReportSchema)

module.exports = DailyReport