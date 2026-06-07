const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');

// All task routes are protected (must be logged in)
router.use(protect);

router.get('/', taskController.getTasks); // GET /api/tasks
router.post('/', taskController.createTask); // POST /api/tasks
router.put('/:id', taskController.updateTask); // PUT /api/tasks/:id
router.delete('/:id', taskController.deleteTask); // DELETE /api/tasks/:id

module.exports = router;
