const Task = require('../models/Task');
const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

exports.createTask = asyncHandler(async (req, res, next) => {
    const { title, description, project, assignedTo, priority, dueDate } = req.body;

    const projectData = await Project.findById(project);
    if (!projectData) return next(new ApiError(404, 'Project not found'));

    if (projectData.owner.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new ApiError(403, 'Not authorized'));
    }

    if (assignedTo && !projectData.members.includes(assignedTo) && projectData.owner.toString() !== assignedTo) {
         return next(new ApiError(400, 'Assigned user must be a project member'));
    }

    const task = await Task.create({
        title,
        description,
        project,
        assignedTo,
        priority,
        dueDate,
        createdBy: req.user.id
    });

    res.status(201).json(new ApiResponse(201, task, 'Task created successfully'));
});

exports.getTasks = asyncHandler(async (req, res, next) => {
    const { project } = req.query;
    let query = {};

    if (project) {
        query.project = project;
        const projectData = await Project.findById(project);
        if (!projectData) return next(new ApiError(404, 'Project not found'));
        if (req.user.role === 'member' && !projectData.members.includes(req.user.id)) {
            return next(new ApiError(403, 'Not authorized'));
        }
    } else if (req.user.role === 'member') {
        // Members can only see their assigned tasks
        query.assignedTo = req.user.id;
    }

    const tasks = await Task.find(query).populate('project', 'title').populate('assignedTo', 'name email').populate('createdBy', 'name email');
    res.status(200).json(new ApiResponse(200, tasks, 'Tasks retrieved'));
});

exports.getTask = asyncHandler(async (req, res, next) => {
    const task = await Task.findById(req.params.id).populate('project', 'title').populate('assignedTo', 'name email');
    if (!task) return next(new ApiError(404, 'Task not found'));

    res.status(200).json(new ApiResponse(200, task, 'Task retrieved'));
});

exports.updateTask = asyncHandler(async (req, res, next) => {
    let task = await Task.findById(req.params.id);
    if (!task) return next(new ApiError(404, 'Task not found'));

    // Admin can update anything, member can only update status if assigned
    if (req.user.role === 'member') {
        return next(new ApiError(403, 'Members can only patch status, not full update'));
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json(new ApiResponse(200, task, 'Task updated'));
});

exports.updateTaskStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.body;
    let task = await Task.findById(req.params.id);
    if (!task) return next(new ApiError(404, 'Task not found'));

    if (req.user.role === 'member' && task.assignedTo.toString() !== req.user.id) {
        return next(new ApiError(403, 'Not authorized to update this task'));
    }

    task.status = status;
    await task.save();

    res.status(200).json(new ApiResponse(200, task, 'Task status updated'));
});

exports.deleteTask = asyncHandler(async (req, res, next) => {
    const task = await Task.findById(req.params.id);
    if (!task) return next(new ApiError(404, 'Task not found'));

    await task.deleteOne();
    res.status(200).json(new ApiResponse(200, {}, 'Task deleted'));
});
