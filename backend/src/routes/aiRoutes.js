const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const {
    summarizeDailyReport,
    predictCost,
    detectDelayRisk,
    forecastMaterialDemand,
    analyzeProjectProgress
    
} = require('../controllers/aiController')

router.post('/summarize-report',authMiddleware, summarizeDailyReport)
router.post('/predict-cost',authMiddleware, predictCost)
router.post('/detect-delay-risk', authMiddleware,detectDelayRisk)
router.post('/forecast-materials', authMiddleware,forecastMaterialDemand)
router.post('/analyze-progress',authMiddleware, analyzeProjectProgress)

module.exports = router