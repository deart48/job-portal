const express = require('express');
const router = express.Router();
const controller = require('../controllers/statisticsController');

router.get('/summary', controller.getSummary);
router.get('/vacancies', controller.getVacancyStats);
router.get('/applications', controller.getApplicationStats);
router.get('/salaries', controller.getSalaryStats);

module.exports = router;