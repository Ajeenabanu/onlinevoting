import Campaign from '../models/Campaign.js';
import { saveBase64File, removeFile } from '../utils/fileHelper.js';

export const getMyCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ candidate: req.user._id }).sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const createCampaign = async (req, res) => {
  try {
    const { title, content, image } = req.body;

    const campaign = new Campaign({
      candidate: req.user._id,
      title,
      content,
      image: 'temp_path'
    });

    if (image) {
      const entityId = campaign._id.toString().slice(-6);
      const imagePath = saveBase64File(image, 'campaign', entityId);
      if (imagePath) {
        campaign.image = imagePath;
      } else {
        campaign.image = null;
      }
    } else {
      campaign.image = null;
    }

    await campaign.save();
    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const updateCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, image } = req.body;

    const campaign = await Campaign.findOne({ _id: id, candidate: req.user._id });
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign assurance node not found.' });
    }

    if (title) campaign.title = title;
    if (content) campaign.content = content;

    if (image && image.includes('base64')) {
      if (campaign.image) {
        removeFile(campaign.image);
      }
      const entityId = campaign._id.toString().slice(-6);
      const newPath = saveBase64File(image, 'campaign', entityId);
      if (newPath) {
        campaign.image = newPath;
      }
    }

    await campaign.save();
    res.json(campaign);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const deleteCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const campaign = await Campaign.findOne({ _id: id, candidate: req.user._id });

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign assurance node not found.' });
    }

    if (campaign.image) {
      removeFile(campaign.image);
    }
    
    await Campaign.findByIdAndDelete(id);
    res.json({ message: 'Campaign assurance purged successfully.' });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getAllCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: 'published' })
      .populate('candidate', 'name email profileImage')
      .sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const toggleLikeCampaign = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const campaign = await Campaign.findById(id);
    if (!campaign) {
      return res.status(404).json({ message: 'Campaign assurance node not found.' });
    }

    const isLiked = campaign.likes.includes(userId);
    if (isLiked) {
      campaign.likes.pull(userId);
    } else {
      campaign.likes.push(userId);
    }

    await campaign.save();
    
    // Return updated likes count and whether current user liked it
    res.json({
      likes: campaign.likes.length,
      isLiked: !isLiked
    });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};
