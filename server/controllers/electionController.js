import Election from '../models/Election.js';

/**
 * Initiates a new sovereign electoral session.
 */
export const createElection = async (req, res) => {
  try {
    const election = new Election(req.body);

    // Automated Sub-Territory Initialization
    let divisions = req.body.divisions || [];

    if (divisions.length === 0) {
      if (election.type === 'LocalBody' && election.wardCount) {
        for (let i = 1; i <= election.wardCount; i++) {
          divisions.push({ name: `Ward ${i}`, number: i });
        }
      } else if (election.type === 'Assembly' && election.totalConstituencies) {
        for (let i = 1; i <= election.totalConstituencies; i++) {
          divisions.push({ name: `${election.state || 'State'} Assembly Constituency ${i}`, number: i });
        }
      } else if (election.type === 'Parliament') {
        if (election.assemblySegments && election.assemblySegments.length > 0) {
          election.assemblySegments.forEach((seg, idx) => {
            divisions.push({ 
              name: seg.name || `Segment ${idx + 1}`, 
              number: idx + 1,
              code: seg.code 
            });
          });
        } else if (election.totalAssemblySegments) {
          for (let i = 1; i <= election.totalAssemblySegments; i++) {
            divisions.push({ name: `${election.segmentName || 'Segment'} ${i}`, number: i });
          }
        }
      }
    }
    
    if (divisions.length > 0) {
      election.divisions = divisions;
    }

    await election.save();
    
    res.status(201).json({
      message: 'Sovereign electoral protocol synchronized and territories initialized.',
      election
    });
  } catch (error) {
    res.status(400).json({ message: `Protocol Synchronization Failure: ${error.message}` });
  }
};

/**
 * Retrieves all synchronized electoral sessions from the ledger.
 */
export const getAllElections = async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.json(elections);
  } catch (error) {
    res.status(500).json({ message: `Ledger Retrieval Failure: ${error.message}` });
  }
};

/**
 * Publishes the results of a sovereign electoral session.
 */
export const publishResult = async (req, res) => {
  try {
    const { id } = req.params;
    const election = await Election.findByIdAndUpdate(
      id,
      { isResultPublished: true },
      { new: true }
    );

    if (!election) {
      return res.status(404).json({ message: 'Electoral session not found.' });
    }

    res.json({
      message: 'Electoral results have been officially published to the sovereign ledger.',
      election
    });
  } catch (error) {
    res.status(500).json({ message: `Result Publication Failure: ${error.message}` });
  }
};
