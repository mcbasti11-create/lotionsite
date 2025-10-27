import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  theme: {
    type: String,
    enum: ['light', 'dark'],
    default: 'dark'
  },
  accentColor: {
    type: String,
    default: '#3b82f6'
  },
  fontFamily: {
    type: String,
    default: 'inter'
  },
  fontSize: {
    type: String,
    default: 'medium'
  }
}, {
  timestamps: true
});

export default mongoose.model('Settings', settingsSchema);