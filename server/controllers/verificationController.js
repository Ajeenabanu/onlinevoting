import Tesseract from 'tesseract.js';
import User from '../models/User.js';

/**
 * Performs OCR on the Voter ID image using Tesseract.js and compares it with the registered ID.
 */
export const verifyVoterId = async (req, res) => {
  try {
    const { image, userId } = req.body;

    if (!image || !userId) {
      return res.status(400).json({ message: 'Missing required credentials for verification.' });
    }

    // 1. Fetch user from ledger
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found in institutional records.' });
    }

    const registeredId = user.voterId?.trim().toUpperCase();
    if (!registeredId) {
      return res.status(400).json({ message: 'No Voter ID registered for this profile.' });
    }

    // 2. Perform OCR directly in Node.js
    try {
      // Tesseract.recognize accepts base64, buffer, or file path
      const result = await Tesseract.recognize(image, 'eng', {
        logger: m => console.log(`[ OCR_ENGINE ]: ${m.status} - ${(m.progress * 100).toFixed(2)}%`)
      });

      const fullText = result.data.text.toUpperCase();
      console.log('[ OCR_RAW_TEXT ]:', fullText);

      // 3. Extract Voter ID using Pattern Matching (Standard EPIC Format)
      // Pattern: 3 Letters followed by 7 Digits (e.g. ABC1234567)
      const idRegex = /[A-Z]{3}[0-9]{7}/;
      const match = fullText.match(idRegex);
      const extractedId = match ? match[0] : null;

      if (extractedId) {
        // 4. Compare Identity
        if (extractedId === registeredId) {
          return res.json({
            success: true,
            message: 'Identity Verified: Extracted ID matches institutional records.',
            extractedId
          });
        } else {
          return res.status(403).json({
            success: false,
            message: `Identity Mismatch: Extracted ID (${extractedId}) does not match registered ID (${registeredId}).`,
            extractedId
          });
        }
      } else {
        return res.status(422).json({
          success: false,
          message: 'OCR analysis failed to identify a valid Voter ID pattern (e.g. ABC1234567).'
        });
      }
    } catch (ocrError) {
      console.error('[ OCR_ENGINE_ERROR ]:', ocrError.message);
      return res.status(500).json({ message: 'Internal OCR engine failure.' });
    }

  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};
