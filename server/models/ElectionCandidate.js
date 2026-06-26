import mongoose from 'mongoose';

const ElectionCandidateSchema = new mongoose.Schema({
  electionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Election', 
    required: [true, 'Institutional session ID is mandatory'] 
  },
  candidateId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'Candidate identity node is mandatory'] 
  },
  segmentName: { 
    type: String,
    trim: true 
  },
  segmentCode: { 
    type: String,
    trim: true 
  },
  divisionName: { 
    type: String,
    trim: true 
  },
  symbolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Symbol'
  },
  applicationStatus: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected', 'withdrawn'], 
    default: 'pending' 
  }
}, { 
  timestamps: true 
});

// Ensure a candidate cannot apply multiple times for the same segment in the same election
ElectionCandidateSchema.index({ electionId: 1, candidateId: 1, segmentCode: 1, divisionName: 1 }, { unique: true });

const ElectionCandidate = mongoose.model('ElectionCandidate', ElectionCandidateSchema);
export default ElectionCandidate;
