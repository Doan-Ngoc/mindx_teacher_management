const User = require("../models/User");
const Teacher = require("../models/Teacher");
const TeacherPosition = require("../models/TeacherPosition");
const { generateUniqueTeacherCode } = require("../utils/codeGenerator");

exports.getTeachers = async (req, res, next) => {
  try {
    let { page = 1, limit = 10 } = req.query;
    page = Math.max(1, parseInt(page));
    limit = Math.max(1, parseInt(limit));

    const skip = (page - 1) * limit;
    const [total, teachers] = await Promise.all([
      Teacher.countDocuments({ isDeleted: false }),
      Teacher.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({ path: "userId", select: "name email phoneNumber address" })
        .populate({ path: "teacherPositions", select: "name code des" })
        .lean(),
    ]);

    const list = teachers.map((t) => {
      const user = t.userId || {};
      return {
        _id: t._id,
        code: t.code,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isActive: t.isActive,
        address: user.address,
        teacherPositions: t.teacherPositions,
        degrees: t.degrees,
      };
    });

    res.json({ success: true, data: { total, page, limit, list } });
  } catch (err) {
    next(err);
  }
};

exports.createTeacher = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      isActive,
      startDate,
      endDate,
      teacherPositions,
      degrees,
    } = req.body;
    if (!name || !email)
      return res
        .status(400)
        .json({ success: false, message: "name and email required" });

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser)
      return res
        .status(400)
        .json({ success: false, message: "Email already exists" });

    const user = new User({
      name,
      email: email.toLowerCase(),
      phoneNumber,
      address,
      identity,
      dob,
      role: "TEACHER",
    });
    await user.save();

    const code = await generateUniqueTeacherCode();
    const teacher = new Teacher({
      userId: user._id,
      isActive,
      code,
      startDate,
      endDate,
      teacherPositions,
      degrees,
    });
    await teacher.save();

    res.status(201).json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};
