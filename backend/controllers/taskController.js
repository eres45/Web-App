const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// Demo tasks for when MongoDB is not available
const demoTasks = [
  {
    _id: '507f1f77bcf86cd799439013',
    title: 'Complete Frontend Assignment',
    description: 'Build a scalable web app with React.js and Node.js backend including authentication and dashboard.',
    status: 'in-progress',
    priority: 'high',
    category: 'work',
    tags: ['react', 'nodejs', 'assignment'],
    dueDate: new Date('2025-09-25'),
    user: '507f1f77bcf86cd799439011',
    isArchived: false,
    createdAt: new Date('2024-09-22'),
    updatedAt: new Date()
  },
  {
    _id: '507f1f77bcf86cd799439014', 
    title: 'Review Documentation',
    description: 'Go through API documentation and ensure all endpoints are properly documented.',
    status: 'pending',
    priority: 'medium',
    category: 'work',
    tags: ['documentation', 'api'],
    dueDate: new Date('2025-09-26'),
    user: '507f1f77bcf86cd799439011',
    isArchived: false,
    createdAt: new Date('2024-09-23'),
    updatedAt: new Date()
  },
  {
    _id: '507f1f77bcf86cd799439015',
    title: 'Setup Development Environment',
    description: 'Install all necessary dependencies and configure the development environment.',
    status: 'completed',
    priority: 'high',
    category: 'setup',
    tags: ['setup', 'environment'],
    dueDate: new Date('2025-09-21'),
    user: '507f1f77bcf86cd799439011',
    isArchived: false,
    createdAt: new Date('2024-09-20'),
    updatedAt: new Date()
  }
];

// @desc    Get all user tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const {
      status,
      priority,
      category,
      sortBy,
      search,
      page = 1,
      limit = 10
    } = req.query;

    let tasks = [];
    let total = 0;

    try {
      // Try MongoDB first
      const filterOptions = {};
      if (status) filterOptions.status = status;
      if (priority) filterOptions.priority = priority;
      if (category) filterOptions.category = category;
      if (sortBy) filterOptions.sortBy = sortBy;

      let query = Task.findByUser(req.user.id, filterOptions);

      if (search) {
        query = query.find({
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } }
          ]
        });
      }

      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;

      tasks = await query.skip(skip).limit(limitNum);
      total = await Task.countDocuments({ 
        user: req.user.id, 
        isArchived: false,
        ...(search && {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } },
            { tags: { $in: [new RegExp(search, 'i')] } }
          ]
        })
      });
    } catch (dbError) {
      console.log('🔍 MongoDB not available, using demo tasks...');
      // Use demo tasks
      let filteredTasks = demoTasks.filter(task => task.user === req.user.id);

      // Apply filters
      if (status) filteredTasks = filteredTasks.filter(task => task.status === status);
      if (priority) filteredTasks = filteredTasks.filter(task => task.priority === priority);
      if (category) filteredTasks = filteredTasks.filter(task => task.category === category);
      if (search) {
        const searchRegex = new RegExp(search, 'i');
        filteredTasks = filteredTasks.filter(task => 
          searchRegex.test(task.title) || 
          searchRegex.test(task.description) || 
          searchRegex.test(task.category) ||
          task.tags.some(tag => searchRegex.test(tag))
        );
      }

      total = filteredTasks.length;
      const pageNum = parseInt(page);
      const limitNum = parseInt(limit);
      const skip = (pageNum - 1) * limitNum;
      tasks = filteredTasks.slice(skip, skip + limitNum);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);

    res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });

  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting tasks'
    });
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
      isArchived: false
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        task
      }
    });

  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting task'
    });
  }
};

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const taskData = {
      ...req.body,
      user: req.user.id
    };

    const task = await Task.create(taskData);

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: {
        task
      }
    });

  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating task'
    });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
      isArchived: false
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Update task fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        task[key] = req.body[key];
      }
    });

    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: {
        task
      }
    });

  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating task'
    });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
      isArchived: false
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });

  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting task'
    });
  }
};

// @desc    Archive task
// @route   PUT /api/tasks/:id/archive
// @access  Private
const archiveTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id,
      isArchived: false
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    await task.archive();

    res.status(200).json({
      success: true,
      message: 'Task archived successfully'
    });

  } catch (error) {
    console.error('Archive task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error archiving task'
    });
  }
};

// @desc    Get task statistics
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
  try {
    const stats = await Task.getUserStats(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        stats
      }
    });

  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting task statistics'
    });
  }
};

// @desc    Get tasks by category
// @route   GET /api/tasks/categories
// @access  Private
const getTasksByCategory = async (req, res) => {
  try {
    const tasks = await Task.aggregate([
      { 
        $match: { 
          user: req.user._id, 
          isArchived: false 
        } 
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          tasks: { $push: '$$ROOT' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        categories: tasks
      }
    });

  } catch (error) {
    console.error('Get tasks by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting tasks by category'
    });
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  archiveTask,
  getTaskStats,
  getTasksByCategory
};
