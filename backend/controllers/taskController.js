const Task = require('../models/Task');
const Subscription = require('../models/Subscription');
const webpush = require('web-push');

// Get all tasks for the logged-in user
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user }).populate('categoryId');
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tasks' });
  }
};

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const { title, dueDate, priority, notes, subject, categoryId } = req.body;
    
    const newTask = new Task({
      title,
      dueDate,
      priority,
      notes,
      subject,
      categoryId,
      userId: req.user // Get the user ID from the token 
    });
    
    await newTask.save();
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ message: 'Error creating task' });
  }
};

// Update a task
exports.updateTask = async (req, res) => {
  try {
    // Ensure the task belongs to the user before updating
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user },
      req.body,
      { new: true } // Return the updated document
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found or not authorized' });
    }

    // Trigger push notification if marked as completed
    if (req.body.status === 'completed') {
      try {
        const subRecord = await Subscription.findOne({ userId: req.user });
        if (subRecord && subRecord.subscription) {
          const payload = JSON.stringify({
            title: 'Task Completed! 🎉',
            body: `Great job! You completed "${task.title}". Keep up the good work!`
          });
          
          await webpush.sendNotification(subRecord.subscription, payload).catch(err => console.error('Push Error', err));
        }
      } catch (err) {
        console.error('Failed to send push', err);
      }
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: 'Error updating task' });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found or not authorized' });
    }
    
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task' });
  }
};
