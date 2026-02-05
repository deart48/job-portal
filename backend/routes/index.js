const express = require('express');
const router = express.Router();

const vacanciesRouter = require('./vacancies');
const employersRouter = require('./employers');
const employeesRouter = require('./employees');
const responsesRouter = require('./responses');
const skillsRouter = require('./skills');
const statisticsRouter = require('./statistics');

router.use('/vacancies', vacanciesRouter);
router.use('/employers', employersRouter);
router.use('/employees', employeesRouter);
router.use('/responses', responsesRouter);
router.use('/skills', skillsRouter);
router.use('/statistics', statisticsRouter);
router.use('/auth', require('./auth'));
router.use('/users', require('./users'));

module.exports = router;