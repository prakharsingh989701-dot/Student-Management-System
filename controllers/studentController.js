const Student = require('../models/studentModel');

const createStudent = async (req, res) =>{
    console.log("API Hit")
    console.log("BODY RECEIVED:",req.body);
    
    const existingStudent = await Student.findOne({email: req.body.email});
    console.log(existingStudent);
    if (existingStudent){
        return res.status(400).json({message : "Email already exists"})
    }
    const data = await Student.create(req.body);
    console.log("SAVED:", data)
    res.json(data);
};

const getAllStudent = async (req, res) => {
    try{
        const data = await Student.find();
        res.json(data);
    }catch (error) {
    res.status(500).json({
        message: error.message
    });
    }
};

const getStudentById = async (req, res) => {
    const data = await Student.findById(req.params.id);
    res.json(data);
};

const updateStudent = async (req, res) => {
    const data = await Student.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(data);
};

const deleteStudent = async (req, res) => {
    const data = await Student.findByIdAndDelete(
    req.params.id
    );
    res.json(data);
};

module.exports = {
    createStudent,
    getAllStudent,
    getStudentById,
    updateStudent,
    deleteStudent
};