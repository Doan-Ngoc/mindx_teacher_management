const mongoose = require("mongoose");

const DegreeSchema = new mongoose.Schema(
  {
    type: { type: String },
    school: { type: String },
    major: { type: String },
    year: { type: Number },
    isGraduated: { type: Boolean, default: false },
  },
  { _id: false }
);

const TeacherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    code: { type: String, required: true, unique: true, index: true },
    startDate: { type: Date },
    endDate: { type: Date },
    teacherPositionsId: [
      { type: mongoose.Schema.Types.ObjectId, ref: "TeacherPosition" },
    ],
    degrees: [DegreeSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Teacher", TeacherSchema);
