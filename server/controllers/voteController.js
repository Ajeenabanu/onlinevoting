import mongoose from 'mongoose';
import Vote from '../models/Vote.js';
import Election from '../models/Election.js';
import ElectionCandidate from '../models/ElectionCandidate.js';

/**
 * Casts a sovereign vote for a specific candidate in an election.
 */
export const castVote = async (req, res) => {
  try {
    const { electionId, candidateId, segmentName, segmentCode, divisionName } = req.body;
    const voterId = req.user._id;

    // 1. Check if election exists and is active
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Institutional Session Not Found' });
    }

    const now = new Date();
    const checkLiveStatus = () => {
      // Priority 1: Explicit status
      if (election.status === 'ongoing') return true;
      if (election.status === 'completed' || election.isResultPublished) return false;

      // Priority 2: Precise Time Window if provided and valid
      if (election.startTime && election.endTime) {
          const start = new Date(election.startTime).getTime();
          const end = new Date(election.endTime).getTime();
          const current = now.getTime();
          // If start and end are same, or if current is within window
          if (start !== end && current >= start && current <= end) return true;
      }

      // Priority 3: Fallback to Date match (Today)
      const isSameDay = (d1, d2) => {
        return d1.getUTCFullYear() === d2.getUTCFullYear() &&
               d1.getUTCMonth() === d2.getUTCMonth() &&
               d1.getUTCDate() === d2.getUTCDate();
      };

      if (election.pollingDate && isSameDay(now, new Date(election.pollingDate))) return true;
      if (election.votingDate && isSameDay(now, new Date(election.votingDate))) return true;

      return false;
    };

    if (!checkLiveStatus()) {
      return res.status(400).json({ message: 'Electoral session is not currently active for voting' });
    }

    // 2. Check if user already voted in this election
    const existingVote = await Vote.findOne({ electionId, voterId });
    if (existingVote) {
      return res.status(400).json({ message: 'Electoral Protocol Violation: Vote already recorded for this session' });
    }

    // 3. Verify candidate is actually approved for this election/segment
    const candidateRecord = await ElectionCandidate.findOne({
      electionId,
      candidateId,
      segmentCode,
      applicationStatus: 'approved'
    });

    if (!candidateRecord) {
      return res.status(400).json({ message: 'Invalid Candidate Selection: Candidate not authorized for this segment' });
    }

    // 4. Record the vote
    const newVote = await Vote.create({
      electionId,
      voterId,
      candidateId,
      segmentName,
      segmentCode,
      divisionName
    });

    res.status(201).json({
      message: 'Vote cast successfully. Security handshake completed.',
      vote: newVote
    });
  } catch (error) {
    console.error('[ VOTE_CONTROLLER ]: Error casting vote:', error);
    res.status(500).json({ message: 'Institutional Ledger Sync Failure', error: error.message });
  }
};

/**
 * Checks the voting status of a user for a specific election.
 */
export const checkVoteStatus = async (req, res) => {
  try {
    const { electionId } = req.params;
    const voterId = req.user._id;

    const vote = await Vote.findOne({ electionId, voterId });
    
    res.status(200).json({
      hasVoted: !!vote,
      voteDetails: vote || null
    });
  } catch (error) {
    res.status(500).json({ message: 'Status Retrieval Failure', error: error.message });
  }
};

/**
 * Retrieves real-time results for an election.
 */
export const getElectionResults = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { segmentCode, divisionName, segmentName } = req.query;

    const territoryFilters = [];
    if (segmentCode) territoryFilters.push({ segmentCode });
    if (divisionName) territoryFilters.push({ divisionName });
    if (segmentName) territoryFilters.push({ segmentName });

    const matchCriteria = { electionId: new mongoose.Types.ObjectId(electionId) };

    if (territoryFilters.length > 0) {
      matchCriteria.$or = territoryFilters;
    }

    const results = await Vote.aggregate([
      { $match: matchCriteria },
      {
        $group: {
          _id: '$candidateId',
          voteCount: { $sum: 1 },
          segmentCode: { $first: '$segmentCode' },
          segmentName: { $first: '$segmentName' },
          divisionName: { $first: '$divisionName' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'candidateInfo'
        }
      },
      { $unwind: '$candidateInfo' },
      {
        $project: {
          candidateId: '$_id',
          voteCount: 1,
          segmentCode: 1,
          segmentName: 1,
          divisionName: 1,
          name: '$candidateInfo.name',
          party: '$candidateInfo.party',
          profileImage: '$candidateInfo.profileImage'
        }
      },
      { $sort: { voteCount: -1 } }
    ]);

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: 'Intelligence Gathering Failure', error: error.message });
  }
};
/**
 * Retrieves the total count of sovereign votes cast by the authenticated user.
 */
export const getMyVoteCount = async (req, res) => {
  try {
    const voterId = req.user._id;
    const count = await Vote.countDocuments({ voterId });
    
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Participation Audit Failure', error: error.message });
  }
};

/**
 * Retrieves the total count of all sovereign votes cast in the system (Admin only).
 */
export const getGlobalVoteCount = async (req, res) => {
  try {
    const count = await Vote.countDocuments();
    res.status(200).json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Global Participation Audit Failure', error: error.message });
  }
};
