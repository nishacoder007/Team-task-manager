const Project = require('../models/Project');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');

exports.createProject = asyncHandler(async (req, res, next) => {
    const { title, description, members } = req.body;
    
    const project = await Project.create({
        title,
        description,
        owner: req.user.id,
        members: members || []
    });

    res.status(201).json(new ApiResponse(201, project, 'Project created successfully'));
});

exports.getProjects = asyncHandler(async (req, res, next) => {
    let query = {};
    
    // If member, only see projects they are added to
    if (req.user.role === 'member') {
        query.members = req.user.id;
    }

    const projects = await Project.find(query).populate('owner', 'name email').populate('members', 'name email');
    res.status(200).json(new ApiResponse(200, projects, 'Projects retrieved'));
});

exports.getProject = asyncHandler(async (req, res, next) => {
    const project = await Project.findById(req.params.id).populate('owner', 'name email').populate('members', 'name email');

    if (!project) return next(new ApiError(404, 'Project not found'));

    if (req.user.role === 'member' && !project.members.some(m => m._id.toString() === req.user.id)) {
        return next(new ApiError(403, 'Not authorized to view this project'));
    }

    res.status(200).json(new ApiResponse(200, project, 'Project retrieved'));
});

exports.updateProject = asyncHandler(async (req, res, next) => {
    let project = await Project.findById(req.params.id);
    if (!project) return next(new ApiError(404, 'Project not found'));

    if (project.owner.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(new ApiError(403, 'Not authorized'));
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json(new ApiResponse(200, project, 'Project updated'));
});

exports.deleteProject = asyncHandler(async (req, res, next) => {
    const project = await Project.findById(req.params.id);
    if (!project) return next(new ApiError(404, 'Project not found'));

    if (project.owner.toString() !== req.user.id) {
        return next(new ApiError(403, 'Not authorized'));
    }

    await project.deleteOne();
    res.status(200).json(new ApiResponse(200, {}, 'Project deleted'));
});
