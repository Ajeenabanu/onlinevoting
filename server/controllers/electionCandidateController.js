import ElectionCandidate from '../models/ElectionCandidate.js';
import Election from '../models/Election.js';
import Symbol from '../models/Symbol.js';

export const applyForElectionSegment = async (req, res) => {
  try {
    const { electionId, segmentName, segmentCode, divisionName, symbolId } = req.body;
    const candidateId = req.user.id;

    // Check if election exists
    const election = await Election.findById(electionId);
    if (!election) {
      return res.status(404).json({ message: 'Institutional session not found' });
    }

    // Symbol Allocation Logic
    if (symbolId) {
      const selectedSymbol = await Symbol.findById(symbolId);
      if (!selectedSymbol) return res.status(404).json({ message: 'Electoral symbol not found' });

      // If Independent, check if anyone else in this division/segment has taken it
      if (selectedSymbol.category === 'Independent' || selectedSymbol.category === 'Independent Party') {
        const query = { 
          electionId, 
          symbolId,
          applicationStatus: { $ne: 'rejected' } 
        };
        if (segmentCode) query.segmentCode = segmentCode;
        if (divisionName) query.divisionName = divisionName;

        const alreadyTaken = await ElectionCandidate.findOne(query);
        if (alreadyTaken) {
          return res.status(400).json({ 
            message: `Identification Handshake Failure: Symbol "${selectedSymbol.name}" is already secured by another contender in this node.` 
          });
        }
      }
    }

    // Create application
    const application = new ElectionCandidate({
      electionId,
      candidateId,
      segmentName,
      segmentCode,
      divisionName,
      symbolId
    });

    await application.save();
    res.status(201).json({ message: 'Institutional candidacy declared with identity allocation', application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Duplicate participation request detected for this segment' });
    }
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getSegmentCandidates = async (req, res) => {
  try {
    const { electionId, segmentCode, divisionName, segmentName } = req.query;
    
    const territoryFilters = [];
    if (segmentCode) territoryFilters.push({ segmentCode });
    if (divisionName) territoryFilters.push({ divisionName });
    if (segmentName) territoryFilters.push({ segmentName });

    const query = { 
      electionId,
      $and: [
        {
          $or: [
            { applicationStatus: 'approved' },
            { candidateId: req.user?.id }
          ]
        }
      ]
    };

    if (territoryFilters.length > 0) {
      query.$and.push({ $or: territoryFilters });
    }

    const candidates = await ElectionCandidate.find(query)
      .populate('candidateId', 'name party profileImage manifesto experience')
      .populate('symbolId')
      .lean();

    // SECURE_SYMBOL_LOCK: Identify all symbols claimed in this division (even pending ones)
    const lockQuery = { 
      electionId,
      applicationStatus: { $ne: 'rejected' }
    };
    if (segmentCode) lockQuery.segmentCode = segmentCode;
    if (divisionName) lockQuery.divisionName = divisionName;
    
    const securedApps = await ElectionCandidate.find(lockQuery).select('symbolId');
    const securedSymbols = securedApps.map(a => a.symbolId?.toString()).filter(id => id);

    res.json({ candidates, securedSymbols });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getCandidateApplications = async (req, res) => {
  try {
    const applications = await ElectionCandidate.find({ candidateId: req.user.id })
      .populate('electionId')
      .lean();
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

// Admin: Retrieve all institutional applications for audit
export const getAllApplications = async (req, res) => {
  try {
    const applications = await ElectionCandidate.find()
      .populate('electionId')
      .populate('candidateId', 'name party profileImage manifesto experience')
      .populate('symbolId')
      .sort({ createdAt: -1 })
      .lean();
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

// Admin: Issue clearance or rejection for a candidacy dossier
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid institutional status transition' });
    }

    const application = await ElectionCandidate.findByIdAndUpdate(
      id,
      { applicationStatus: status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Dossier not found in active registry' });
    }

    res.json({ message: `Institutional status updated to ${status.toUpperCase()}`, application });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

// Admin: Revoke and purge a candidacy dossier from the active registry
export const revokeApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if the application exists and populate the election details
    const application = await ElectionCandidate.findById(id).populate('electionId');
    if (!application) {
      return res.status(404).json({ message: 'Dossier not found in active registry' });
    }

    // Withdrawal Period Validation
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Day-level audit
    
    const withdrawalDeadline = application.electionId?.withdrawalLastDate;
    
    if (withdrawalDeadline) {
      const deadlineDate = new Date(withdrawalDeadline);
      deadlineDate.setHours(0, 0, 0, 0);
      
      if (now > deadlineDate) {
        return res.status(400).json({ 
          message: 'Institutional Purge Denied: The legal withdrawal period for this election has closed. Candiacy records are now immutable.' 
        });
      }
    }

    await ElectionCandidate.findByIdAndDelete(id);
    res.json({ message: 'Institutional candidacy record revoked and purged' });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};
