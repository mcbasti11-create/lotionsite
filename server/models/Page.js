import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: String,
  content: String,
  timestamp: String,
  parentId: String
});

const pageSchema = new mongoose.Schema({
  subjectId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    default: ''
  },
  coverImage: String,
  pinned: {
    type: Boolean,
    default: false
  },
  comments: [commentSchema],
  inTrash: {
    type: Boolean,
    default: false
  },
  deletedAt: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activeUsers: [{
    userId: String,
    email: String,
    firstName: String,
    lastName: String,
    cursor: {
      line: Number,
      column: Number
    }
  }]
}, {
  timestamps: true
});

export default mongoose.model('Page', pageSchema);