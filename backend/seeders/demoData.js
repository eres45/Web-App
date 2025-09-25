const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Models
const User = require('../models/User');
const Task = require('../models/Task');

// Demo data
const demoUsers = [
  {
    name: 'John Doe',
    email: 'john@demo.com',
    password: 'Demo123!',
    bio: 'Frontend Developer passionate about React and modern web technologies.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
  },
  {
    name: 'Jane Smith',
    email: 'jane@demo.com',
    password: 'Demo123!',
    bio: 'Full-stack developer with expertise in Node.js and MongoDB.',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face'
  }
];

const demoTasks = [
  {
    title: 'Complete Frontend Developer Internship Assignment',
    description: 'Build a scalable web application with React.js frontend and Node.js backend featuring authentication, dashboard, and CRUD operations.',
    status: 'completed',
    priority: 'high',
    category: 'work',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    tags: ['react', 'nodejs', 'internship', 'assignment']
  },
  {
    title: 'Learn TailwindCSS Advanced Techniques',
    description: 'Master advanced TailwindCSS concepts including custom components, responsive design patterns, and optimization techniques.',
    status: 'in-progress',
    priority: 'medium',
    category: 'learning',
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    tags: ['tailwindcss', 'css', 'frontend', 'design']
  },
  {
    title: 'Set up MongoDB Atlas Production Database',
    description: 'Configure MongoDB Atlas cluster for production deployment with proper security settings and backup strategies.',
    status: 'pending',
    priority: 'high',
    category: 'work',
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    tags: ['mongodb', 'database', 'production', 'deployment']
  },
  {
    title: 'Weekly Grocery Shopping',
    description: 'Buy groceries for the week including fresh vegetables, fruits, and pantry essentials.',
    status: 'pending',
    priority: 'medium',
    category: 'personal',
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
    tags: ['groceries', 'shopping', 'weekly']
  },
  {
    title: 'Morning Workout Routine',
    description: '30-minute morning workout including cardio and strength training exercises.',
    status: 'completed',
    priority: 'medium',
    category: 'health',
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Yesterday
    tags: ['fitness', 'health', 'routine', 'morning']
  },
  {
    title: 'Read "Clean Code" Book',
    description: 'Continue reading Robert C. Martin\'s "Clean Code" book - currently on chapter 5.',
    status: 'in-progress',
    priority: 'low',
    category: 'learning',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    tags: ['book', 'programming', 'best-practices', 'learning']
  },
  {
    title: 'Update Investment Portfolio',
    description: 'Review and rebalance investment portfolio based on current market conditions and financial goals.',
    status: 'pending',
    priority: 'medium',
    category: 'finance',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    tags: ['investment', 'portfolio', 'finance', 'review']
  },
  {
    title: 'Prepare for Technical Interview',
    description: 'Practice coding problems, review system design concepts, and prepare for upcoming technical interviews.',
    status: 'in-progress',
    priority: 'urgent',
    category: 'work',
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    tags: ['interview', 'coding', 'preparation', 'career']
  },
  {
    title: 'Plan Weekend Trip',
    description: 'Research and plan a weekend getaway including accommodation, activities, and transportation.',
    status: 'pending',
    priority: 'low',
    category: 'personal',
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    tags: ['travel', 'weekend', 'planning', 'vacation']
  },
  {
    title: 'Optimize Application Performance',
    description: 'Analyze and optimize the task management application for better performance including database queries and frontend rendering.',
    status: 'pending',
    priority: 'high',
    category: 'work',
    dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
    tags: ['optimization', 'performance', 'database', 'frontend']
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('🗑️  Cleared existing data');
    
    // Create demo users
    const createdUsers = [];
    for (const userData of demoUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      const user = await User.create({
        ...userData,
        password: hashedPassword
      });
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.name} (${user.email})`);
    }
    
    // Create demo tasks for each user
    for (let i = 0; i < createdUsers.length; i++) {
      const user = createdUsers[i];
      const userTasks = demoTasks.map(task => ({
        ...task,
        user: user._id
      }));
      
      // Create tasks for this user
      const tasks = await Task.insertMany(userTasks);
      console.log(`📝 Created ${tasks.length} tasks for ${user.name}`);
    }
    
    console.log('');
    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('Demo Accounts Created:');
    console.log('=====================');
    demoUsers.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}`);
      console.log(`   Password: ${user.password}`);
      console.log(`   Name: ${user.name}`);
      console.log('');
    });
    
    console.log('You can now log in with any of these accounts to explore the application.');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
    process.exit(0);
  }
};

// Run the seeder
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, demoUsers, demoTasks };
