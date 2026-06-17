const mongoose = require("mongoose")

const activeUserSchema = new mongoose.Schema({
  studentName: String,
  studentEmail: String,
  branch: String,
  year: String,
  testId: String,

  joinedAt: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model(
  "ActiveUser",
  activeUserSchema
)