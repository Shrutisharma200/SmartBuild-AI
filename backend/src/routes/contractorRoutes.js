const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')
const {
    createContractor,
    getAllContractors,
    updateContractor,
    deleteContractor
} = require('../controllers/contractorController')

router.post('/',authMiddleware, createContractor)
router.get('/', authMiddleware, getAllContractors)
router.put('/:id',authMiddleware, updateContractor)
router.delete('/:id',authMiddleware, deleteContractor)

module.exports = router  
