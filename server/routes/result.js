const express = require("express")

const router = express.Router()

const Result = require("../models/Result")

// SUBMIT RESULT
router.post("/submit", async (req, res) => {

  try {

    const {
      studentEmail,
      testId,
    } = req.body

    const existingResult = await Result.findOne({
      studentEmail,
      testId,
    })

    // Already attempted
    if (existingResult && !existingResult.allowedRetest) {

      return res.status(400).json({
        message: "You have already attempted this test",
      })

    }

    // Retest allowed → old result delete
    if (existingResult && existingResult.allowedRetest) {

      await Result.findByIdAndDelete(
        existingResult._id
      )

    }

    const result = new Result(req.body)

    await result.save()

    res.json({
      message: "Result Submitted Successfully",
      result,
    })

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

// CHECK ATTEMPT
router.get("/check/:testId/:email", async (req, res) => {

  try {

    const result = await Result.findOne({
      testId: req.params.testId,
      studentEmail: req.params.email,
    })

    if (result && !result.allowedRetest) {

      return res.json({
        attempted: true,
      })

    }

    res.json({
      attempted: false,
    })

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

// ALLOW RETEST
router.put("/allow-retest/:id", async (req, res) => {

  try {

    await Result.findByIdAndUpdate(
      req.params.id,
      {
        allowedRetest: true,
      }
    )

    res.json({
      message: "Retest Allowed Successfully",
    })

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

// GET ALL RESULTS
router.get("/", async (req, res) => {

  try {

    const results = await Result.find().sort({
      submittedAt: -1,
    })

    res.json(results)

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

module.exports = router