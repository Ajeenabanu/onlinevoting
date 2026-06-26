import mongoose from 'mongoose';

const ElectionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Parliament', 'Assembly', 'LocalBody'],
    required: [true, 'Election type is mandatory']
  },
  country: {
    type: String,
    trim: true,
    default: 'India'
  },
  electionName: {
    type: String,
    trim: true
  },
  electionPhase: {
    type: String,
    trim: true
  },
  electionYear: {
    type: Number,
    required: [true, 'Election year is mandatory']
  },
  description: {
    type: String,
    trim: true
  },
  state: {
    type: String,
    required: [true, 'State identification is mandatory'],
    trim: true
  },
  district: {
    type: String,
    required: function() {
      return this.type !== 'Assembly';
    },
    trim: true
  },
  parliamentaryConstituencyName: {
    type: String,
    trim: true
  },
  name: {
    type: String,
    trim: true
  },
  constituencyName: {
    type: String,
    trim: true
  },
  constituencyCode: {
    type: String,
    trim: true
  },
  totalAssemblySegments: {
    type: Number
  },
  segmentName: {
     type: String,
     trim: true
  },
  segmentCode: {
    type: String,
    trim: true
  },
  assemblySegments: [{
    name: { type: String, trim: true },
    code: { type: String, trim: true }
  }],
  wardCount: {
    type: Number
  },
  totalConstituencies: {
    type: Number
  },
  totalBoothCount: {
    type: Number
  },
  boothPrefix: {
    type: String,
    trim: true
  },
  notificationDate: { type: Date },
  nominationStartDate: { type: Date },
  nominationEndDate: { type: Date },
  scrutinyDate: { type: Date },
  withdrawalLastDate: { type: Date },
  pollingDate: { type: Date },
  votingDate: { type: Date }, // Keep for legacy/utility
  countingDate: { type: Date },
  resultDeclarationDate: { type: Date },
  resultDate: { type: Date }, // Keep for legacy/utility
  startTime: { type: Date },
  endTime: { type: Date },
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed'],
    default: 'upcoming'
  },
  divisions: [{
    name: { type: String, trim: true },
    number: { type: Number },
    candidates: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Future use for nominations
    status: {
      type: String,
      enum: ['open', 'contested', 'resolved'],
      default: 'open'
    }
  }],
  isResultPublished: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Election = mongoose.model('Election', ElectionSchema);

export default Election;
