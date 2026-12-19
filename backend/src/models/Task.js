import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  dueAt: { type: Date, default: null },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

taskSchema.index({ owner: 1, dueAt: 1 });
export default mongoose.model('Task', taskSchema);
