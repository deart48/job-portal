const express = require('express');
const router = express.Router();
const controller = require('../controllers/employerController');
const { validateEmployer, paginationRules } = require('../middleware/validator');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', paginationRules, controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authMiddleware, validateEmployer, controller.create);
router.put('/:id', authMiddleware, validateEmployer, controller.update);
router.delete('/:id', authMiddleware, adminMiddleware, controller.delete);

module.exports = router;