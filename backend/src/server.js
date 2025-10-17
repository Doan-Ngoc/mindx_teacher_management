require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const User = require("./models/User");
const Teacher = require("./models/Teacher");
const connectDB = require("./config/db");

const teachersRoute = require("./routes/teachers");
const teacherPositionsRoute = require("./routes/teacherPositions");

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/teachers", teachersRoute);
app.use("/teacher-positions", teacherPositionsRoute);

app.get("/test-data", async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const teacherCount = await Teacher.countDocuments();
    const positionCount =
      await require("./models/TeacherPosition").countDocuments();
    const users = await User.find().limit(5);
    const teachers = await Teacher.find().limit(5);
    const positions = await require("./models/TeacherPosition").find().limit(5);

    res.json({
      success: true,
      data: {
        userCount,
        teacherCount,
        positionCount,
        sampleUsers: users,
        sampleTeachers: teachers,
        samplePositions: positions,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/debug-teachers", async (req, res) => {
  try {
    const TeacherPosition = require("./models/TeacherPosition");

    // Get raw teacher data first
    const rawTeacher = await Teacher.findOne({ isDeleted: false });
    console.log("Raw teacher data:", rawTeacher);

    // Get a teacher with populated data
    const teacher = await Teacher.findOne({ isDeleted: false })
      .populate("userId", "name email phoneNumber address")
      .populate("teacherPositions", "name code des");

    // Get all positions for reference
    const allPositions = await TeacherPosition.find({});

    res.json({
      success: true,
      data: {
        rawTeacher: rawTeacher,
        populatedTeacher: teacher,
        hasUserId: !!teacher?.userId,
        positionCount: teacher?.teacherPositions?.length || 0,
        positions: teacher?.teacherPositions || [],
        allPositions: allPositions,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get("/", (req, res) =>
  res.send({ success: true, message: "Teacher management API" })
);

app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ success: false, message: err.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
