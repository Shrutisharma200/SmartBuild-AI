const express = require('express')
const cors = require('cors') 
const projectRoutes = require('./routes/projectRoutes')
const ContractorRoutes = require('./routes/contractorRoutes')
const workerRoutes = require('./routes/workerRoutes')
const TaskRoutes = require ('./routes/taskRoutes')
const materialRoutes =  require('./routes/materialRoutes')
const expensesRoutes = require('./routes/expenses.Routes')
const documentRoutes = require('./routes/documentRoutes')
const dailyReportRoutes = require('./routes/dailyReportRoutes')
const authRoutes = require('./routes/authRoutes')
const aiRoutes = require('./routes/aiRoutes')
const path = require('path')
  
const app = express() 
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173'
];

app.use(cors({ origin: allowedOrigins }));

app.use(express.json())
app.get('/', (req, res) => {
    res.send('SmartBuild-AI Backend is running!')
})
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))
app.use('/api/projects', projectRoutes)
app.use('/api/contractors', ContractorRoutes)
app.use('/api/workers', workerRoutes)
app.use('/api/task',TaskRoutes)
app.use('/api/materials', materialRoutes)
app.use('/api/expenses', expensesRoutes) 
app.use('/api/document', documentRoutes)
app.use('/api/daily-reports', dailyReportRoutes)
app.use('/api/auth',authRoutes)
app.use('/api/ai',aiRoutes)

// Handle undefined routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.originalUrl}`
    })
})

// Centralized Error Handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err)

    const statusCode = err.status || err.statusCode || 500

    res.status(statusCode).json({
        success: false,
        message: statusCode === 500
            ? 'Internal Server Error'
            : err.message
    })
})


module.exports = app