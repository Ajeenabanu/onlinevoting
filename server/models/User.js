import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Legal identification name is mandatory'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Institutional email is mandatory'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Security access key is mandatory'],
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'candidate'],
    default: 'user'
  },
  voterId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  profileImage: {
    type: String, 
    default: ''
  },
  policeClearance: {
    type: String, 
    default: ''
  },
  govId: {
    type: String,
    default: ''
  },
  nodeStatus: {
    type: String,
    enum: ['active', 'pending', 'revoked'],
    default: 'pending'
  },
  manifesto: {
    type: String,
    default: ''
  },
  experience: {
    type: String,
    default: ''
  },
  party: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', UserSchema);

export default User;
