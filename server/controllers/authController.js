import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import { saveBase64File } from '../utils/fileHelper.js';



export const register = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      role, 
      voterId,
      profileImage,
      policeClearance,
      govId
    } = req.body;

    const nodeExists = await User.findOne({ email });
    if (nodeExists) {
      return res.status(400).json({ message: 'Identity node already synchronized on the ledger' });
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      voterId: voterId && voterId.trim() !== '' ? voterId.trim() : undefined,
      nodeStatus: role === 'user' ? 'active' : 'pending' 
    });
    if (profileImage || policeClearance || govId) {
      const entityId = user._id.toString().slice(-6);
      if (profileImage) user.profileImage = saveBase64File(profileImage, 'profile', entityId);
      if (policeClearance) user.policeClearance = saveBase64File(policeClearance, 'police', entityId);
      if (govId) user.govId = saveBase64File(govId, 'gov', entityId);
    }

    await user.save();

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Enrollment package dispatch failed' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const ADMIN_EMAIL = 'admin@gov';
    const ADMIN_PASS = 'admin@123';
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      res.json({
        _id: 'COMMAND_ADMIN_01',
        name: 'Command Administrator',
        email: ADMIN_EMAIL,
        role: 'admin',
        token: generateToken('COMMAND_ADMIN_01')
      });
    } else {
      res.status(401).json({ message: 'Clearance Denied: Invalid administrative credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
            if (user.role === 'candidate' && user.nodeStatus !== 'active') {
        return res.status(403).json({ 
          message: 'Access Denied: Candidate identity dossier awaiting administrative authorization.' 
        });
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Unauthorized: Invalid security credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'Identity node not found on the registry' });
    }
    res.json({ message: 'Identity verified. Ready for key initialization handshake.' });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Identity node not found' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    res.json({ message: 'Institutional key synchronization successful' });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getCandidateRequests = async (req, res) => {
  try {
    const requests = await User.find({ role: 'candidate', nodeStatus: 'pending' }).select('-password');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getAllCandidates = async (req, res) => {
  try {
    const candidates = await User.find({ role: 'candidate', nodeStatus: 'active' }).select('-password');
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const updateCandidateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'revoked', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid institutional status identifier' });
    }

    const candidate = await User.findById(id);
    if (!candidate) {
      return res.status(404).json({ message: 'Identity node not found' });
    }

    candidate.nodeStatus = status;
    await candidate.save();

    res.json({ message: `Clearance status updated to ${status.toUpperCase()}`, candidate });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'Identity node not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      user.name = req.body.name || user.name;
      user.party = req.body.party || user.party;
      user.voterId = req.body.voterId || user.voterId;
      user.manifesto = req.body.manifesto || user.manifesto;
      user.experience = req.body.experience || user.experience;
      
      if (req.body.profileImage && req.body.profileImage.startsWith('data:image')) {
         const entityId = user._id.toString().slice(-6);
         user.profileImage = saveBase64File(req.body.profileImage, 'profile', entityId);
      }

      const updatedUser = await user.save();
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: 'Identity node not found' });
    }
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'SOVEREIGN_SECRET_KEY', {
    expiresIn: '30d'
  });
};
