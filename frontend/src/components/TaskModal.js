import React, { useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import { tasksAPI, apiRequest } from '../services/api';
import LoadingSpinner from './LoadingSpinner';

const TaskModal = ({ isOpen, onClose, task, onTaskSaved }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    watch
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      category: 'general',
      dueDate: '',
      tags: []
    }
  });

  const watchedTags = watch('tags', []);

  // Reset form when modal opens/closes or task changes
  useEffect(() => {
    if (isOpen) {
      if (task) {
        // Editing existing task
        reset({
          title: task.title || '',
          description: task.description || '',
          status: task.status || 'pending',
          priority: task.priority || 'medium',
          category: task.category || 'general',
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
          tags: task.tags || []
        });
      } else {
        // Creating new task
        reset({
          title: '',
          description: '',
          status: 'pending',
          priority: 'medium',
          category: 'general',
          dueDate: '',
          tags: []
        });
      }
    }
  }, [isOpen, task, reset]);

  const onSubmit = async (data) => {
    try {
      // Process tags - convert comma-separated string to array if needed
      const processedData = {
        ...data,
        tags: Array.isArray(data.tags) ? data.tags : data.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        dueDate: data.dueDate || undefined
      };

      let response;
      if (task) {
        // Update existing task
        response = await apiRequest(
          () => tasksAPI.updateTask(task._id, processedData),
          { showLoading: false, showSuccess: true, successMessage: 'Task updated successfully!' }
        );
      } else {
        // Create new task
        response = await apiRequest(
          () => tasksAPI.createTask(processedData),
          { showLoading: false, showSuccess: true, successMessage: 'Task created successfully!' }
        );
      }

      onTaskSaved(response.data.task);
      onClose();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleTagInput = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const newTag = e.target.value.trim();
      if (newTag && !watchedTags.includes(newTag)) {
        const updatedTags = [...watchedTags, newTag];
        reset(prev => ({ ...prev, tags: updatedTags }));
        e.target.value = '';
      }
    }
  };

  const removeTag = (tagToRemove) => {
    const updatedTags = watchedTags.filter(tag => tag !== tagToRemove);
    reset(prev => ({ ...prev, tags: updatedTags }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        />

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Header */}
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {task ? 'Edit Task' : 'Create New Task'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-md"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('title', {
                      required: 'Title is required',
                      minLength: { value: 1, message: 'Title must be at least 1 character' },
                      maxLength: { value: 100, message: 'Title cannot exceed 100 characters' }
                    })}
                    type="text"
                    className={`mt-1 input ${errors.title ? 'input-error' : ''}`}
                    placeholder="Enter task title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    {...register('description', {
                      maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
                    })}
                    rows={3}
                    className={`mt-1 input ${errors.description ? 'input-error' : ''}`}
                    placeholder="Enter task description (optional)"
                  />
                  {errors.description && (
                    <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                  )}
                </div>

                {/* Status and Priority */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                      Status
                    </label>
                    <select
                      {...register('status')}
                      className="mt-1 input"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                      Priority
                    </label>
                    <select
                      {...register('priority')}
                      className="mt-1 input"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>

                {/* Category and Due Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                      Category
                    </label>
                    <select
                      {...register('category')}
                      className="mt-1 input"
                    >
                      <option value="general">General</option>
                      <option value="work">Work</option>
                      <option value="personal">Personal</option>
                      <option value="health">Health</option>
                      <option value="learning">Learning</option>
                      <option value="finance">Finance</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">
                      Due Date
                    </label>
                    <input
                      {...register('dueDate')}
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className="mt-1 input"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700">
                    Tags
                  </label>
                  <input
                    type="text"
                    placeholder="Type and press Enter to add tags"
                    className="mt-1 input"
                    onKeyDown={handleTagInput}
                  />
                  {watchedTags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {watchedTags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="ml-1 text-primary-600 hover:text-primary-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <LoadingSpinner size="small" />
                ) : (
                  task ? 'Update Task' : 'Create Task'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
