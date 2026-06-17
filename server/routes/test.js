const express = require("express")
const router = express.Router()
const Test = require("../models/Test")
const Result = require("../models/Result")

// CREATE TEST
router.post("/create", async (req, res) => {
  try {
    const test = new Test(req.body)
    await test.save()

    res.json({
      message: "Test Created Successfully",
      test,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET ALL TESTS
router.get("/", async (req, res) => {
  try {
    const tests = await Test.find().sort({ createdAt: -1 })
    res.json(tests)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET SINGLE TEST BY ID
router.get("/:id", async (req, res) => {
  try {
    const test = await Test.findById(req.params.id)

    if (!test) {
      return res.status(404).json({
        message: "Test not found",
      })
    }

    res.json(test)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// DELETE TEST
router.delete("/:id", async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id)

    if (!test) {
      return res.status(404).json({
        message: "Test not found",
      })
    }

    await Result.deleteMany({
      testId: req.params.id,
    })

    res.json({
      message: "Test and related results deleted successfully",
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router