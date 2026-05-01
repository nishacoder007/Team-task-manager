const express = require('express');
const { createTask, getTasks, getTask, updateTask, updateTaskStatus, deleteTask } = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
    .post(authorize('admin'), createTask)
    .get(getTasks);

router.route('/:id')
    .get(getTask)
    .put(authorize('admin'), updateTask)
    .delete(authorize('admin'), deleteTask);

router.patch('/:id/status', updateTaskStatus);

module.exports = router;
