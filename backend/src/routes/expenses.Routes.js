const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

const {
    createExpense,
    getAllExpenses,
    updateExpenses,
    deleteExpense

} = require('../controllers/expenseController')

router.post('/', authMiddleware, createExpense)
router.get('/', authMiddleware,getAllExpenses)
router.put('/:id',authMiddleware, updateExpenses)
router.delete('/:id', authMiddleware,deleteExpense)

module.exports = router