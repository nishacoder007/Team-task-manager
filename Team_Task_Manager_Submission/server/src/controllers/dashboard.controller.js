const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/apiResponse');

exports.getAdminDashboard = asyncHandler(async (req, res, next) => {
    const totalProjects = await Project.countDocuments();
    const activeProjects = await Project.countDocuments({ status: 'active' });
    const completedProjects = await Project.countDocuments({ status: 'completed' });
    
    const totalTasks = await Task.countDocuments();
    const todoTasks = await Task.countDocuments({ status: 'todo' });
    const inProgressTasks = await Task.countDocuments({ status: 'in-progress' });
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    
    const overdueTasks = await Task.countDocuments({ 
        dueDate: { $lt: new Date() }, 
        status: { $ne: 'completed' } 
    });

    const teamMembersCount = await User.countDocuments({ role: 'member' });
    
    const recentTasks = await Task.find().sort({ createdAt: -1 }).limit(5).populate('assignedTo', 'name');
    const recentProjects = await Project.find().sort({ createdAt: -1 }).limit(5);

    res.status(200).json(new ApiResponse(200, {
        totalProjects, activeProjects, completedProjects,
        totalTasks, todoTasks, inProgressTasks, completedTasks, overdueTasks,
        teamMembersCount, recentTasks, recentProjects
    }, 'Admin dashboard data'));
});

exports.getMemberDashboard = asyncHandler(async (req, res, next) => {
    const userId = req.user.id;

    const assignedTasks = await Task.countDocuments({ assignedTo: userId });
    const completedAssignedTasks = await Task.countDocuments({ assignedTo: userId, status: 'completed' });
    const pendingAssignedTasks = await Task.countDocuments({ assignedTo: userId, status: { $ne: 'completed' } });
    const overdueAssignedTasks = await Task.countDocuments({ 
        assignedTo: userId, 
        dueDate: { $lt: new Date() }, 
        status: { $ne: 'completed' } 
    });

    const projectsJoined = await Project.countDocuments({ members: userId });
    
    const upcomingDeadlines = await Task.find({ 
        assignedTo: userId, 
        status: { $ne: 'completed' },
        dueDate: { $gte: new Date() }
    }).sort({ dueDate: 1 }).limit(5).populate('project', 'title');

    const recentAssignedTasks = await Task.find({ assignedTo: userId }).sort({ createdAt: -1 }).limit(5).populate('project', 'title');

    res.status(200).json(new ApiResponse(200, {
        assignedTasks, completedAssignedTasks, pendingAssignedTasks, overdueAssignedTasks,
        projectsJoined, upcomingDeadlines, recentAssignedTasks
    }, 'Member dashboard data'));
});
