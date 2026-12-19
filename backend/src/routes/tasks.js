import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import auth from '../middleware/auth.js';

const router = Router();
router.use(auth);

function validateTask(body, partial = false) {
  const data = {};
  if (!partial || body.title !== undefined) {
    const title = String(body.title || '').trim();
    if (!title || title.length > 120) return { error: 'Task title is required (maximum 120 characters).' };
    data.title = title;
  }
  if (body.description !== undefined) data.description = String(body.description).trim().slice(0, 2000);
  if (body.priority !== undefined) {
    if (!['Low', 'Medium', 'High'].includes(body.priority)) return { error: 'Choose a valid priority.' };
    data.priority = body.priority;
  }
  if (body.dueAt !== undefined) {
    if (body.dueAt === '' || body.dueAt === null) data.dueAt = null;
    else {
      const date = new Date(body.dueAt);
      if (Number.isNaN(date.getTime())) return { error: 'Enter a valid due date and time.' };
      data.dueAt = date;
    }
  }
  if (body.completed !== undefined) data.completed = Boolean(body.completed);
  return { data };
}

router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ owner: req.user.id }).sort({ completed: 1, dueAt: 1, createdAt: -1 });
    res.json({ tasks });
  } catch (err) { next(err); }
});

router.post('/', async (req, res, next) => {
  try {
    const { data, error } = validateTask(req.body);
    if (error) return res.status(400).json({ message: error });
    const task = await Task.create({ ...data, owner: req.user.id });
    res.status(201).json({ task });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) { next(err); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
    const { data, error } = validateTask(req.body, true);
    if (error) return res.status(400).json({ message: error });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id }, data, { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (err) { next(err); }
});

router.patch('/:id/toggle', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    task.completed = !task.completed;
    await task.save();
    res.json({ task });
  } catch (err) { next(err); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found.' });
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted.' });
  } catch (err) { next(err); }
});

export default router;
