const express = require('express');
const router = express.Router();
const skillController = require('../controllers/skillController');
const { validateSkill } = require('../middleware/validator');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.get('/', skillController.getAll);
router.get('/:id', skillController.getById);
router.post('/', authMiddleware, adminMiddleware, validateSkill, skillController.create);
router.put('/:id', authMiddleware, adminMiddleware, validateSkill, skillController.update);
router.delete('/:id', authMiddleware, adminMiddleware, skillController.delete);

module.exports = router;