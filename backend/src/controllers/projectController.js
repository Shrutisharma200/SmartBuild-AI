const Project = require('../models/project')

const createProject = async (req, res) => {
 const { name, location, status, progress, budget } = req.body
    try {
       
        const project = await Project.create({
            name,
            location,
            status,
            progress,
            budget,
            user:req.user._id
        })
        res.status(201).json(project)
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })

    }
}

const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find({user:req.user._id})
        res.status(200).json(projects)
    }
    catch (error) {
        res.status(500).json({
            message: error.message
        })
    }

}

const updateProject = async (req, res) => {
    try {
        const { id } = req.params
        const { name, location, status, progress, budget } = req.body

        const project = await Project.findOneAndUpdate(
            {_id:id, user:req.user._id},
        
            { name, location, status, progress, budget },
            {
                new: true,
                runValidators: true
            }
        )

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            })
        }

        return res.status(200).json({
            message: "Project updated successfully",
            project
        })
    }
    catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

const deleteProject= async (req, res)=>{
try{
    const {id} = req.params

    const project =  await Project.findOneAndDelete({
        _id:id,
        user:req.user._id
    })

    if(!project){
        return res.status(404).json({
            message:"Project not found"
        })
    }
    return res.status(200).json({
        message:"Project deleted successfully",
        project
    })
}
catch(error){
    return res.status(500).json({
        message:error.message
    })
}
}


module.exports = {
    createProject,
    getAllProjects,
    updateProject,
    deleteProject
}