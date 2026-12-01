const express = require('express')
const router = express.Router()
const authMiddleware = require('../middleware/authMiddleware')

const {
    createMaterial,
    getAllMaterials,
    updateMaterial,
    deleteMaterial
    
}= require('../controllers/materialController')



router.post('/',authMiddleware, createMaterial)
router.get('/', authMiddleware,getAllMaterials)
router.put('/:id',authMiddleware, updateMaterial)
router.delete('/:id', authMiddleware,deleteMaterial)

module.exports = router