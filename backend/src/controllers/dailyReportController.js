const DailyReport = require('../models/dailyReport')

async function createDailyReport(req, res) {
    const { date, summary, reportedBy, project } = req.body

    try {
        const dailyReport = await DailyReport.create({
            date,
            summary,
            reportedBy,
            project,
            user:req.user._id
        })

        res.status(201).json({
            message: "Daily report created successfully",
            dailyReport
        })
    }
   catch (err) {
    const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

    res.status(statusCode).json({
        message: "Error creating daily report",
        error: err.message
    })
}
}

async function getAllDailyReports(req, res) {
    try {
        const dailyReports = await DailyReport.find({ user:req.user._id})

        res.status(200).json({
            dailyReports
        })
    }
    catch (err) {
        res.status(500).json({
            message: "Error fetching daily reports",
            error: err.message
        })
    }
}

async function updateDailyReport(req, res) {
    const { id } = req.params
    const { date, summary, reportedBy, project } = req.body

    try {
        const dailyReport = await DailyReport.findOneAndUpdate(
           {_id:id ,user:req.user._id},
            { date, summary, reportedBy, project },
            { new: true, runValidators: true }
        )

        if (!dailyReport) {
            return res.status(404).json({
                message: "Daily report not found"
            })
        }

        res.status(200).json({
            message: "Daily report updated successfully",
            dailyReport
        })
    }
   catch (err) {
    const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

    res.status(statusCode).json({
        message: "Error updating daily report",
        error: err.message
    })
}
}

async function deleteDailyReport(req, res) {
    const { id } = req.params

    try {
        const dailyReport = await DailyReport.findOneAndDelete( {_id:id ,user:req.user._id})

        if (!dailyReport) {
            return res.status(404).json({
                message: "Daily report not found"
            })
        }

        res.status(200).json({
            message: "Daily report deleted successfully"
        })
    }
   catch (err) {
    const statusCode = err.name === 'CastError' ? 400 : 500

    res.status(statusCode).json({
        message: "Error deleting daily report",
        error: err.message
    })
}
}

module.exports = {
    createDailyReport,
    getAllDailyReports,
    updateDailyReport,
    deleteDailyReport
}