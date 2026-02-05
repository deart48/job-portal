const express = require('express');
const router = express.Router();
const responseController = require('../controllers/responseController');
const { validateResponse } = require('../middleware/validator');

router.get('/', responseController.getAll);
router.get('/:id', responseController.getById);
router.post('/', validateResponse, responseController.create);
router.put('/:id', validateResponse, responseController.update);
router.patch('/:id/status', responseController.updateStatus);
router.delete('/:id', responseController.delete);

module.exports = router;