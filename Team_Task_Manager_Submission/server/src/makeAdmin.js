const mongoose = require('mongoose');
const User = require('./models/User');

const makeAdmins = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/taskmanager');
        await User.updateMany({}, { role: 'admin' });
        console.log('Successfully upgraded all accounts to Admin!');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

makeAdmins();
