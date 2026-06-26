import Contact from '../models/Contact.js';

/**
 * Submits a new contact message.
 */
export const submitContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    const newContact = await Contact.create({
      name,
      email,
      subject,
      message,
      userId: req.user ? req.user._id : null
    });

    res.status(201).json({
      message: 'Support ticket successfully dispatched. Our intelligence team will review your inquiry.',
      contact: newContact
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to dispatch support ticket', error: error.message });
  }
};

/**
 * Retrieves all contact messages (Admin only).
 */
export const getAllMessages = async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve messages', error: error.message });
  }
};

/**
 * Marks a message as read (Admin only).
 */
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const message = await Contact.findByIdAndUpdate(
      id,
      { status: 'read' },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message record not found' });
    }

    res.status(200).json({
      message: 'Message marked as read.',
      contact: message
    });
  } catch (error) {
    res.status(500).json({ message: 'Operation failed', error: error.message });
  }
};
