const Contractor = require('../models/contractor')


async function createContractor(req, res) {

    const { contractorName, companyName, phone, workType, contractAmount, projectName } = req.body

    try {

        const contractor = await Contractor.create({
            contractorName,
            companyName,
            phone,
            workType,
            contractAmount,
            projectName,
            user: req.user._id
        })

        res.status(201).json({
            message: "Contractor created successfully",
            contractor
        })


    }

    catch (error) {
        res.status(error.name === 'ValidationError'? 400:500).json({
            message: "Error creating contractor",
            error: error.message
        })
    }
}

async function getAllContractors(req, res) {
    try {
        const contractors = await Contractor.find({user:req.user._id})
        res.status(200).json({
            contractors
        })

    }
    catch (error) {
        return res.status(500).json({
            message: "Error fetching contractors",
            error: error.message
        })
    }
}

async function updateContractor(req, res){
    const {id}=  req.params
    const { contractorName, companyName, phone, workType, contractAmount, projectName }= req.body

    try{
        const contractor = await Contractor.findOneAndUpdate(
            {_id:id, user:req.user._id},
            {
                contractorName,
                companyName,
                phone,
                workType,
                contractAmount,
                projectName
            },
            {new:true, runValidators:true}
        )

        if(!contractor){
            return res.status(404).json({
                message:"Contractor not found"
            })
        }

        res.status(200).json({
            message:"Contractor updated successfully",
            contractor
        })

    }
    catch(error){
    res.status(error.name === 'ValidationError'? 400:500).json({
        message:"Error updating contractor",
        error:error.message
    })
    }
}

async function deleteContractor(req, res){
    const {id} = req.params

    try{
       const contractor = await Contractor.findOneAndDelete({
        _id:id,
        user:req.user._id
       }) 

       if(!contractor){
        return res.status(404).json({
            message:"Contractor not found"
        })
       }

       res.status(200).json({
        message:"Contractor deleted successfully"
        
       })
    }
    catch(error){
        res.status(500).json({
            message:"Error deleting contractor",
            error:error.message
        })
    }
}

module.exports = {
    createContractor,
    getAllContractors,
    updateContractor,
    deleteContractor
}