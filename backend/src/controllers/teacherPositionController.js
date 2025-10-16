const TeacherPosition = require('../models/TeacherPosition');
const { generateUniquePositionCode } = require('../utils/codeGenerator');

exports.getAllPositions = async (req, res, next) => {
  try {
    const positions = await TeacherPosition.find({ isDeleted: false }).lean();
    res.json({ success: true, data: positions });
  } catch (err) { next(err); }
};

exports.createPosition = async (req, res, next) => {
  try {
    const { name, code, des, isActive } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'name required' });

    let finalCode = code || await generateUniquePositionCode(6);
    const exists = await TeacherPosition.findOne({ code: finalCode });
    if (exists) return res.status(400).json({ success: false, message: 'code exists' });

    const pos = new TeacherPosition({ name, code: finalCode, des, isActive });
    await pos.save();

    res.status(201).json({ success: true, data: pos });
  } catch (err) { next(err); }
};
