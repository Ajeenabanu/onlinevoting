import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema({
  electionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Election',
    required: [true, 'Election ID is mandatory']
  },
  voterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Voter identity is mandatory']
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Candidate identity is mandatory']
  },
  segmentName: {
    type: String
  },
  segmentCode: {
    type: String
  },
  divisionName: {
    type: String
  }
}, {
  timestamps: true
});

// Ensure a voter can only vote once per election
VoteSchema.index({ electionId: 1, voterId: 1 }, { unique: true });

const Vote = mongoose.model('Vote', VoteSchema);
export default Vote;
