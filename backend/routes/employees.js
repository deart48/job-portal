const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { validateEmployee } = require('../middleware/validator');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', employeeController.getAll);
router.get('/:id', employeeController.getById);
router.post('/', authMiddleware, validateEmployee, employeeController.create);
router.put('/:id', authMiddleware, validateEmployee, employeeController.update);
router.delete('/:id', authMiddleware, employeeController.delete);

module.exports = router;