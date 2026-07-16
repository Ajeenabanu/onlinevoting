import Symbol from '../models/Symbol.js';
import { saveBase64File, removeFile } from '../utils/fileHelper.js';

export const createSymbol = async (req, res) => {
  try {
    const { name, image, category } = req.body;

    const existingSymbol = await Symbol.findOne({ name });
    if (existingSymbol) {
      return res.status(400).json({ message: 'Symbol identity already initialized in the registry' });
    }

    const normalizedCategory = category === 'Party' || category === 'Institutional Party'
      ? 'Institutional Party'
      : (category === 'Independent' || category === 'Independent Party' ? 'Independent Party' : 'Independent Party');

    const symbol = new Symbol({
      name,
      image: 'temp_path',
      category: normalizedCategory
    });
    const entityId = symbol._id.toString().slice(-6);
    const imagePath = saveBase64File(image, 'symbol', entityId);

    if (!imagePath) {
      return res.status(400).json({ message: 'Symbol digitization failed. Verify icon data node.' });
    }

    symbol.image = imagePath;
    await symbol.save();

    res.status(201).json(symbol);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const getAllSymbols = async (req, res) => {
  try {
    const symbols = await Symbol.find().sort({ createdAt: -1 });
    res.json(symbols);
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const updateSymbol = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, image, category } = req.body;

    const symbol = await Symbol.findById(id);
    if (!symbol) {
      return res.status(404).json({ message: 'Symbol identity node not found' });
    }

    if (name) symbol.name = name;
    if (category) {
      symbol.category = category === 'Party' || category === 'Institutional Party'
        ? 'Institutional Party'
        : (category === 'Independent' || category === 'Independent Party' ? 'Independent Party' : symbol.category);
    }

    if (image && image.includes('base64')) {
      // Purge old icon before anchoring new one
      removeFile(symbol.image);
      const entityId = symbol._id.toString().slice(-6);
      const newPath = saveBase64File(image, 'symbol', entityId);
      if (newPath) symbol.image = newPath;
    }

    await symbol.save();
    res.json({ message: 'Symbol metadata synchronization complete', symbol });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};

export const deleteSymbol = async (req, res) => {
  try {
    const { id } = req.params;
    const symbol = await Symbol.findById(id);
    
    if (!symbol) {
      return res.status(404).json({ message: 'Symbol identity node not found' });
    }

    removeFile(symbol.image);
    await Symbol.findByIdAndDelete(id);

    res.json({ message: 'Symbol purged from clinical registry' });
  } catch (error) {
    res.status(500).json({ message: `System Error: ${error.message}` });
  }
};
