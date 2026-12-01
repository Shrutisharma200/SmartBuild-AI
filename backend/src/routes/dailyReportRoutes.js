const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

const {
    createDailyReport,
    getAllDailyReports, 
    updateDailyReport,
    deleteDailyReport
} = require('../controllers/dailyReportController')

router.post('/', authMiddleware, createDailyReport)
router.get('/', authMiddleware, getAllDailyReports)
router.put('/:id', authMiddleware, updateDailyReport)
router.delete('/:id',  authMiddleware,deleteDailyReport)

module.exports = router
