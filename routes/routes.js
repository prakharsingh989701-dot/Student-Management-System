const express = require('express');
const router = express.Router();
const {
    createStudent,
    getAllStudent,
    getStudentById,
    updateStudent,
    deleteStudent
} = require('../controllers/studentController');


router.post('/student', createStudent);

router.get('/allstudent', getAllStudent);

router.get('/student/:id', getStudentById);

router.put('/student/:id', updateStudent);

router.delete('/student/:id', deleteStudent);

module.exports = router;
