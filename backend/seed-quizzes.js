require('dotenv').config();
const mongoose = require('mongoose');
const Skill = require('./models/Skill');
const Quiz = require('./models/Quiz');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Upsert all required skills
    const skillsToSeed = [
      { name: 'JavaScript', category: 'Programming', description: 'The language of the web' },
      { name: 'C++', category: 'Programming', description: 'C++ Programming language' },
      { name: 'Python', category: 'Programming', description: 'Data science and automation' },
      { name: 'React', category: 'Programming', description: 'Frontend UI library' },
      { name: 'Node.js', category: 'Programming', description: 'Server-side JavaScript runtime' },
      { name: 'UI Design', category: 'Design', description: 'Visual interface design' },
      { name: 'Graphic Design', category: 'Design', description: 'Digital graphic creation' },
      { name: 'Data Science', category: 'Science', description: 'Analytics and machine learning' },
      { name: 'English', category: 'Language', description: 'English language and communication' },
      { name: 'Digital Marketing', category: 'Business', description: 'Online marketing strategies' },
    ];

    for (const s of skillsToSeed) {
      await Skill.findOneAndUpdate({ name: s.name }, s, { upsert: true, new: true });
    }

    // Fetch all skills by name
    const get = (name) => Skill.findOne({ name });

    const [js, cpp, py, react, node, uid, gd, ds, eng, dm] = await Promise.all([
      get('JavaScript'), get('C++'), get('Python'), get('React'), get('Node.js'),
      get('UI Design'), get('Graphic Design'), get('Data Science'), get('English'), get('Digital Marketing'),
    ]);

    const quizzes = [
      {
        skill: js._id,
        passingScore: 60,
        questions: [
          { question: 'What does "typeof null" return in JavaScript?', options: ['null', '"null"', '"object"', '"undefined"'], correctAnswer: 2 },
          { question: 'Which keyword declares a block-scoped variable?', options: ['var', 'let', 'define', 'scope'], correctAnswer: 1 },
          { question: 'What is a closure?', options: ['A loop construct', 'A function with access to its outer scope', 'An error handler', 'A class method'], correctAnswer: 1 },
          { question: 'Which method adds an element to the end of an array?', options: ['push()', 'pop()', 'shift()', 'unshift()'], correctAnswer: 0 },
          { question: 'What does "===" check?', options: ['Value only', 'Type only', 'Value and type', 'Reference equality'], correctAnswer: 2 },
        ],
      },
      {
        skill: cpp._id,
        passingScore: 60,
        questions: [
          { question: 'What is a pointer?', options: ['A variable holding a memory address', 'A reference to a value', 'A loop counter', 'A function'], correctAnswer: 0 },
          { question: 'C++ supports which programming paradigm?', options: ['Functional only', 'Procedural only', 'OOP and Procedural', 'Logical'], correctAnswer: 2 },
          { question: 'What is the output of "cout << 5/2" in C++?', options: ['2.5', '2', '3', 'Error'], correctAnswer: 1 },
          { question: 'Which operator is used to access a member via pointer?', options: ['.', '->', '::', '&'], correctAnswer: 1 },
          { question: 'What is a destructor?', options: ['A constructor with no args', 'Called when object is destroyed', 'Allocates memory', 'A static method'], correctAnswer: 1 },
        ],
      },
      {
        skill: py._id,
        passingScore: 60,
        questions: [
          { question: 'How do you start a for loop in Python?', options: ['for(i=0;i<n;i++)', 'for i in range(n):', 'loop i to n:', 'foreach i in n'], correctAnswer: 1 },
          { question: 'Is Python dynamically typed?', options: ['Yes', 'No', 'Depends on OS', 'Sometimes'], correctAnswer: 0 },
          { question: 'Which keyword is used for anonymous functions?', options: ['def', 'func', 'lambda', 'anon'], correctAnswer: 2 },
          { question: 'What does "len([1,2,3])" return?', options: ['2', '3', '4', 'Error'], correctAnswer: 1 },
          { question: 'Which library is used for data analysis?', options: ['NumPy', 'Flask', 'Django', 'Pandas'], correctAnswer: 3 },
        ],
      },
      {
        skill: react._id,
        passingScore: 60,
        questions: [
          { question: 'What is JSX?', options: ['Java Syntax Extension', 'JavaScript XML', 'JSON Static XML', 'None'], correctAnswer: 1 },
          { question: 'Which hook manages side effects?', options: ['useState', 'useMemo', 'useEffect', 'useCallback'], correctAnswer: 2 },
          { question: 'What is the virtual DOM?', options: ['A browser API', 'A lightweight copy of the real DOM', 'A CSS framework', 'A state manager'], correctAnswer: 1 },
          { question: 'How do you pass data to a child component?', options: ['Via state', 'Via props', 'Via context only', 'Via ref'], correctAnswer: 1 },
          { question: 'Which hook returns a mutable ref object?', options: ['useState', 'useRef', 'useMemo', 'useContext'], correctAnswer: 1 },
        ],
      },
      {
        skill: node._id,
        passingScore: 60,
        questions: [
          { question: 'Node.js is built on which JS engine?', options: ['SpiderMonkey', 'V8', 'Chakra', 'JavascriptCore'], correctAnswer: 1 },
          { question: 'Which module creates an HTTP server?', options: ['fs', 'path', 'http', 'net'], correctAnswer: 2 },
          { question: 'What is npm?', options: ['A JS compiler', 'Node Package Manager', 'A database', 'A test framework'], correctAnswer: 1 },
          { question: 'How do you read a file asynchronously?', options: ['fs.readFileSync', 'fs.readFile', 'file.read', 'io.read'], correctAnswer: 1 },
          { question: 'What does "require()" do?', options: ['Imports a module', 'Declares a variable', 'Creates a server', 'Exports a function'], correctAnswer: 0 },
        ],
      },
      {
        skill: uid._id,
        passingScore: 60,
        questions: [
          { question: 'What does UX stand for?', options: ['User Experience', 'User Exchange', 'Unique Experience', 'Unified Experience'], correctAnswer: 0 },
          { question: 'What is a wireframe?', options: ['A color palette', 'A low-fidelity layout sketch', 'A font scheme', 'A prototype'], correctAnswer: 1 },
          { question: 'What is the 60-30-10 rule?', options: ['Layout grids', 'Color proportion rule', 'Typography scale', 'Spacing system'], correctAnswer: 1 },
          { question: 'Which tool is commonly used for UI design?', options: ['Blender', 'Figma', 'Photoshop', 'Illustrator'], correctAnswer: 1 },
          { question: 'What is a design system?', options: ['A color scheme', 'A collection of reusable UI components and guidelines', 'An animation library', 'A CSS reset'], correctAnswer: 1 },
        ],
      },
      {
        skill: ds._id,
        passingScore: 60,
        questions: [
          { question: 'What does ML stand for?', options: ['Markup Language', 'Machine Learning', 'Multiple Logic', 'Managed Layer'], correctAnswer: 1 },
          { question: 'Which Python library is used for ML?', options: ['React', 'TensorFlow', 'Express', 'Bootstrap'], correctAnswer: 1 },
          { question: 'What is overfitting?', options: ['Model fails on training data', 'Model performs too well on training but fails on new data', 'Model is too simple', 'Model has no bias'], correctAnswer: 1 },
          { question: 'What is a DataFrame?', options: ['A CSS class', 'A Pandas 2D data structure', 'A chart type', 'A DB table only'], correctAnswer: 1 },
          { question: 'What does R² measure?', options: ['Row count', 'Goodness of fit', 'Recursion depth', 'Sample range'], correctAnswer: 1 },
        ],
      },
      {
        skill: eng._id,
        passingScore: 60,
        questions: [
          { question: 'Which tense is "She has gone to the market"?', options: ['Simple Past', 'Present Perfect', 'Future Perfect', 'Past Continuous'], correctAnswer: 1 },
          { question: 'What is a synonym for "Happy"?', options: ['Sad', 'Angry', 'Joyful', 'Tired'], correctAnswer: 2 },
          { question: 'Which sentence is grammatically correct?', options: ['He go to school', 'He goes to school', 'He going to school', 'He gone to school'], correctAnswer: 1 },
          { question: 'What does "Ambiguous" mean?', options: ['Clear and direct', 'Open to more than one interpretation', 'Completely wrong', 'Very specific'], correctAnswer: 1 },
          { question: '"I wish I __ there." — correct verb form?', options: ['am', 'was', 'were', 'will be'], correctAnswer: 2 },
        ],
      },
      {
        skill: dm._id,
        passingScore: 60,
        questions: [
          { question: 'What does SEO stand for?', options: ['Search Engine Optimization', 'Social Engagement Online', 'Site Engagement Order', 'Search Engagement Outcome'], correctAnswer: 0 },
          { question: 'Which metric measures email open rates?', options: ['CTR', 'CPC', 'Open Rate', 'Bounce Rate'], correctAnswer: 2 },
          { question: 'What is a conversion in marketing?', options: ['A page view', 'A desired action taken by a user', 'A social share', 'An ad impression'], correctAnswer: 1 },
          { question: 'Which platform is best for B2B marketing?', options: ['TikTok', 'LinkedIn', 'Instagram', 'Snapchat'], correctAnswer: 1 },
          { question: 'What is A/B testing?', options: ['Testing two server configs', 'Comparing two versions of content to see which performs better', 'A security test', 'A code review process'], correctAnswer: 1 },
        ],
      },
    ];

    for (const q of quizzes) {
      await Quiz.findOneAndUpdate({ skill: q.skill }, q, { upsert: true, new: true });
    }

    console.log(`✅ Seeded ${quizzes.length} quizzes for ${skillsToSeed.length} skills!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seed();
