const express = require("express")

const router = express.Router()

const ActiveUser = require("../models/ActiveUser")

router.post("/join", async (req, res) => {

  try {

    const existing = await ActiveUser.findOne({
      studentEmail: req.body.studentEmail,
      testId: req.body.testId,
    })

    if (!existing) {

      const user = new ActiveUser(req.body)

      await user.save()

    }

    res.json({
      message: "Joined",
    })

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

router.delete("/leave/:email/:testId", async (req, res) => {

  try {

    await ActiveUser.deleteMany({
      studentEmail: req.params.email,
      testId: req.params.testId,
    })

    res.json({
      message: "Left",
    })

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

router.get("/", async (req, res) => {

  try {

    const users = await ActiveUser.find()

    res.json(users)

  } catch (err) {

    res.status(500).json({
      error: err.message,
    })

  }

})

module.exports = router