require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager');
        console.log('MongoDB Connected');
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

const importData = async () => {
    try {
        await connectDB();
        
        await User.deleteMany();
        await Project.deleteMany();
        await Task.deleteMany();

        const createdUsers = await User.create([
            {
                name: 'Admin User',
                email: 'admin@taskmanager.com',
                password: 'Admin@123',
                role: 'admin'
            },
            {
                name: 'Member One',
                email: 'member@taskmanager.com',
                password: 'Member@123',
                role: 'member'
            },
            {
                name: 'Member Two',
                email: 'member2@taskmanager.com',
                password: 'Member@123',
                role: 'member'
            }
        ]);

        const admin = createdUsers[0];
        const member1 = createdUsers[1];
        const member2 = createdUsers[2];

        const createdProjects = await Project.create([
            {
                title: 'Project Alpha',
                description: 'First demo project',
                owner: admin._id,
                members: [member1._id, member2._id]
            },
            {
                title: 'Project Beta',
                description: 'Second demo project',
                owner: admin._id,
                members: [member1._id]
            }
        ]);

        await Task.create([
            {
                title: 'Task 1',
                description: 'Do something',
                project: createdProjects[0]._id,
                assignedTo: member1._id,
                createdBy: admin._id,
                priority: 'high',
                status: 'todo',
                dueDate: new Date(Date.now() + 86400000) // tomorrow
            },
            {
                title: 'Task 2',
                description: 'Do another thing',
                project: createdProjects[0]._id,
                assignedTo: member2._id,
                createdBy: admin._id,
                priority: 'medium',
                status: 'in-progress',
                dueDate: new Date(Date.now() - 86400000) // overdue
            }
        ]);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

importData();
