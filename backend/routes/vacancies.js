const express = require('express');
const router = express.Router();
const controller = require('../controllers/vacancyController');
const { validateVacancy, paginationRules } = require('../middleware/validator');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const optionalAuthMiddleware = require('../middleware/optionalAuthMiddleware');

router.get('/', optionalAuthMiddleware, paginationRules, controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authMiddleware, (req, res, next) => {
  console.log('POST /vacancies body before validation:', JSON.stringify(req.body, null, 2));
  next();
}, validateVacancy, controller.create);
router.put('/:id', authMiddleware, validateVacancy, controller.update);
router.delete('/:id', authMiddleware, controller.delete);

module.exports = router;