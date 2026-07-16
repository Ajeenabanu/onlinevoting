import Tesseract from 'tesseract.js';
import User from '../models/User.js';

const normalizeText = (value) => {
  if (!value) return '';
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
};

const normalizeIdentifier = (value) => {
  if (!value) return '';
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
};

const extractIdentityNumbers = (ocrText) => {
  const patterns = [
    /[A-Z]{3}[0-9]{7}/g,
    /\b\d{4}\s?\d{4}\s?\d{4}\b/g,
    /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g
  ];

  const matches = [];
  patterns.forEach((pattern) => {
    const result = ocrText.match(pattern) || [];
    result.forEach((item) => matches.push(item));
  });

  return [...new Set(matches)].map((item) => normalizeIdentifier(item));
};

const checkNameMatch = (ocrText, expectedName) => {
  const normalizedOcr = normalizeText(ocrText);
  const normalizedExpected = normalizeText(expectedName);

  if (!normalizedExpected) return { matched: false, reason: 'No registered name available for comparison.' };
  if (!normalizedOcr) return { matched: false, reason: 'OCR text was empty.' };

  if (normalizedOcr.includes(normalizedExpected)) {
    return { matched: true };
  }

  const expectedTokens = normalizedExpected.split(/\s+/).filter(Boolean);
  const fullNameWords = expectedTokens.length;

  if (fullNameWords > 1) {
    const matchedWordCount = expectedTokens.filter((token) => normalizedOcr.includes(token)).length;
    if (matchedWordCount === fullNameWords) {
      return { matched: true };
    }
  }

  return {
    matched: false,
    reason: `The uploaded document name does not match the registered full legal name (${expectedName}).`
  };
};

const checkIdentityMatch = (ocrText, expectedIds = []) => {
  const extractedIds = extractIdentityNumbers(ocrText);
  if (extractedIds.length === 0) return false;

  const normalizedExpected = expectedIds
    .map((id) => normalizeIdentifier(id))
    .filter(Boolean);

  return normalizedExpected.some((expectedId) => extractedIds.includes(expectedId));
};

/**
 * Performs OCR on the Voter ID image using Tesseract.js and compares it with the registered ID.
 */
export const verifyVoterId = async (req, res) => {
  try {
    const { image } = req.body;
    const userId = req.user?._id;

    if (!image || !userId) {
      return res.status(400).json({ message: 'Missing required credentials for verification.' });
    }

    // 1. Fetch user from ledger using authenticated identity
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

      // 3. Validate the document owner against the registered account
      const nameCheck = checkNameMatch(fullText, user.name);
      if (!nameCheck.matched) {
        return res.status(403).json({
          success: false,
          message: nameCheck.reason
        });
      }

      const expectedIds = [registeredId, user.govId].filter(Boolean);
      const identityMatch = checkIdentityMatch(fullText, expectedIds);
      if (!identityMatch) {
        return res.status(403).json({
          success: false,
          message: 'Identity Mismatch: The uploaded document does not match the registered voter or government ID for this account.'
        });
      }

      return res.json({
        success: true,
        message: 'Identity Verified: The uploaded document matches the registered legal name and identity record.',
        extractedId: registeredId
      });
    } catch (ocrError) {
      console.error('[ OCR_ENGINE_ERROR ]:', ocrError.message);
      return res.status(500).json({ message: 'Internal OCR engine failure.' });
    }

  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};
