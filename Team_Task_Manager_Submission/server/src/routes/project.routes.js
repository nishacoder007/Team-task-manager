const express = require('express');
const { createProject, getProjects, getProject, updateProject, deleteProject } = require('../controllers/project.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
    .post(authorize('admin'), createProject)
    .get(getProjects);

router.route('/:id')
    .get(getProject)
    .put(authorize('admin'), updateProject)
    .delete(authorize('admin'), deleteProject);

module.exports = router;
