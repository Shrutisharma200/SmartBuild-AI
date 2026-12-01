const Expenses = require('../models/expenses')

async function createExpense(req, res) {
    const { expensesName, amount, date, project } = req.body

    try{
        const expenses = await Expenses.create({
            expensesName,
            amount,
            date,
            project,
            user:req.user._id
        })

        res.status(201).json({
            message:"Expenses created successfully",
            expenses:expenses
        })
    }
   catch(err){
    const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

    res.status(statusCode).json({
        message: "Error creating expenses",
        error: err.message
    }) 
}
    
}

async function getAllExpenses(req, res) {
    try{
       const expenses = await Expenses.find({ user: req.user._id })
    .populate('project', 'name')

        return res.status(200).json({
            expenses
        })
    }
    catch(err){
        res.status(500).json({
            message:"Error fetching expenses",
            error:err.message
        })
    }
    
}

async function updateExpenses(req, res) {
    const {id} = req.params
     const { expensesName, amount, date, project } = req.body

     try{
        const expenses = await Expenses.findOneAndUpdate(
            {_id:id, user:req.user._id},
           {
                expensesName,
                amount,
                date,
                project

    } , {new:true, runValidators:true})

     if (!expenses) {
            return res.status(404).json({
                message: "expenses not found"
            })
        }

        res.status(200).json({
            message: "expenses updated successfully",
            expenses:expenses
        })
     }
     catch(err){
    const statusCode = ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500

    res.status(statusCode).json({
        message: "Error updating expense",
        error: err.message
    })
}
    
}

async function deleteExpense(req, res) {
    const {id} = req.params

    try{
        const expenses =  await Expenses.findOneAndDelete( {_id:id, user:req.user._id})

        if(!expenses){
            return res.status(404).json({
                message:"expenses not found"
            })
        }

        res.status(200).json({
            message:"Expenses deleting successfully"
        })
    }
    catch(err){
    const statusCode = err.name === 'CastError' ? 400 : 500

    res.status(statusCode).json({
        message: "Error deleting expense",
        error: err.message
    })
}
}

module.exports ={
    createExpense,
    getAllExpenses,
    updateExpenses,
    deleteExpense
}