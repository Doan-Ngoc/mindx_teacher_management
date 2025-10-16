const express = require('express');
const router = express.Router();
const posController = require('../controllers/teacherPositionController');

router.get('/', posController.getAllPositions);
router.post('/', posController.createPosition);

module.exports = router;
