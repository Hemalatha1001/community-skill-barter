const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Skill = require('./models/Skill');
const User = require('./models/User');
const LiveSession = require('./models/LiveSession');

dotenv.config();

const createSessions = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const mentor = await User.findOne({ email: 'avuragondahemalatha@gmail.com' });
        if (!mentor) {
            console.log('User not found. Please register first.');
            process.exit(1);
        }

        const jsSkill = await Skill.findOne({ name: 'JavaScript' });
        const reactSkill = await Skill.findOne({ name: 'React' });

        if (!jsSkill || !reactSkill) {
            console.log('Skills not found. Seed skills first.');
            process.exit(1);
        }

        const sessions = [
            {
                title: 'Introduction to JavaScript Basics',
                description: 'Join us for a beginner-friendly session on JS fundamentals.',
                mentor: mentor._id,
                skill: jsSkill._id,
                scheduledAt: new Date(Date.now() + 86400000), // tomorrow
                duration: 60,
                maxParticipants: 10,
                creditsPerParticipant: 10,
                roomId: 'js-basics-101',
                status: 'scheduled'
            },
            {
                title: 'React Hooks Deep Dive',
                description: 'Learn useEffect and useCallback in this advanced session.',
                mentor: mentor._id,
                skill: reactSkill._id,
                scheduledAt: new Date(Date.now() + 172800000), // in 2 days
                duration: 90,
                maxParticipants: 5,
                creditsPerParticipant: 20,
                roomId: 'react-hooks-expert',
                status: 'scheduled'
            }
        ];

        await LiveSession.deleteMany({ roomId: { $in: ['js-basics-101', 'react-hooks-expert'] } });
        await LiveSession.insertMany(sessions);

        console.log('Dummy sessions created!');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

createSessions();
