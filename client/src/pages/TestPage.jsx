import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

export default function TestPage() {
  const { id } = useParams()

  const [questions, setQuestions] = useState([])
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [timeLeft, setTimeLeft] = useState(300)
  const [warnings, setWarnings] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [testTitle, setTestTitle] = useState("Online Aptitude Test")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTest = async () => {
      try {
        const email = localStorage.getItem("studentEmail")

        if (!email) {
          alert("Please login first")
          window.location.href = "/login"
          return
        }

        const checkRes = await fetch(
          `https://login-pdc.onrender.com/api/results/check/${id}/${email}`
        )

        const checkData = await checkRes.json()

        if (checkData.attempted) {
          alert(
            "You have already attempted this test. Contact admin for retest permission."
          )
          window.location.href = "/dashboard"
          return
        }

        await fetch("https://login-pdc.onrender.com/api/active/join", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            studentName: localStorage.getItem("studentName"),
            studentEmail: localStorage.getItem("studentEmail"),
            branch: localStorage.getItem("studentBranch"),
            year: localStorage.getItem("studentYear"),
            testId: id,
          }),
        })

        const testRes = await fetch(
          `https://login-pdc.onrender.com/api/tests/${id}`
        )

        const data = await testRes.json()

        setQuestions(data.questions || [])
        setTimeLeft(data.duration || 300)
        setTestTitle(data.title || "Online Aptitude Test")
        setLoading(false)
      } catch (err) {
        console.log(err)
        setLoading(false)
      }
    }

    loadTest()
  }, [id])

  const removeActiveUser = async () => {
    const email = localStorage.getItem("studentEmail")

    if (!email) return

    try {
      await fetch(`https://login-pdc.onrender.com/api/active/leave/${email}/${id}`, {
        method: "DELETE",
      })
    } catch (err) {
      console.log(err)
    }
  }

  const submitResult = async (finalScore, finalWarnings = warnings) => {
    if (submitted) return

    setSubmitted(true)

    const resultData = {
      studentName: localStorage.getItem("studentName") || "Student",
      studentEmail: localStorage.getItem("studentEmail") || "student@gmail.com",
      branch: localStorage.getItem("studentBranch") || "Not Provided",
      year: localStorage.getItem("studentYear") || "Not Provided",
      testId: id,
      testTitle,
      score: finalScore,
      totalQuestions: questions.length,
      warnings: finalWarnings,
    }

    try {
      const res = await fetch("https://login-pdc.onrender.com/api/results/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(resultData),
      })

      const data = await res.json()

      await removeActiveUser()

      if (!res.ok) {
        alert(data.message || "Result submit failed")
        window.location.href = "/dashboard"
      }
    } catch (err) {
      console.log(err)
    }
  }

  const giveWarning = async () => {
    const newWarnings = warnings + 1
    setWarnings(newWarnings)

    alert(`Warning ${newWarnings}/5`)

    if (newWarnings >= 5) {
      alert("Warning limit reached. Please stay on the test screen.")
      return
    }
  }

  const enterFullScreen = () => {
    document.documentElement.requestFullscreen().catch(() => {})
  }

  useEffect(() => {
    const handleBeforeUnload = () => {
      const email = localStorage.getItem("studentEmail")

      if (!email) return

      navigator.sendBeacon(
        `https://login-pdc.onrender.com/api/active/leave/${email}/${id}`
      )
    }

    window.addEventListener("beforeunload", handleBeforeUnload)

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
      removeActiveUser()
    }
  }, [id])

  useEffect(() => {
    if (timeLeft > 0 && !showResult && questions.length > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)

      return () => clearInterval(timer)
    }

    if (timeLeft === 0 && !showResult && questions.length > 0) {
      submitResult(score, warnings)
      setShowResult(true)
    }
  }, [timeLeft, showResult, questions.length])

  useEffect(() => {
    document.documentElement.requestFullscreen().catch(() => {})
  }, [])

  useEffect(() => {
    const preventCopy = (e) => {
      e.preventDefault()
    }

    document.addEventListener("copy", preventCopy)
    document.addEventListener("paste", preventCopy)
    document.addEventListener("contextmenu", preventCopy)

    return () => {
      document.removeEventListener("copy", preventCopy)
      document.removeEventListener("paste", preventCopy)
      document.removeEventListener("contextmenu", preventCopy)
    }
  }, [])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !showResult && questions.length > 0) {
        giveWarning()
      }
    }

    document.addEventListener("visibilitychange", handleVisibility)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility)
    }
  }, [warnings, showResult, questions.length])

  useEffect(() => {
    const detectDevTools = setInterval(() => {
      if (
        !showResult &&
        questions.length > 0 &&
        window.innerWidth >= 768 &&
        (window.outerWidth - window.innerWidth > 160 ||
          window.outerHeight - window.innerHeight > 160)
      ) {
        giveWarning()
      }
    }, 1000)

    return () => clearInterval(detectDevTools)
  }, [warnings, showResult, questions.length])

  useEffect(() => {
    const handleFullscreen = () => {
      if (!document.fullscreenElement && !showResult && questions.length > 0) {
        giveWarning()
      }
    }

    document.addEventListener("fullscreenchange", handleFullscreen)

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreen)
    }
  }, [warnings, showResult, questions.length])

  const handleAnswer = async (option) => {
    let finalScore = score

    if (option === questions[currentQuestion].answer) {
      finalScore = score + 1
      setScore(finalScore)
    }

    const nextQuestion = currentQuestion + 1

    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion)
    } else {
      await submitResult(finalScore, warnings)
      setShowResult(true)
    }
  }

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  if (loading) {
    return (
      <section className="min-h-screen bg-[#020617] text-white flex items-center justify-center px-4">
        <h1 className="text-3xl md:text-4xl font-black">Loading Test...</h1>
      </section>
    )
  }

  if (questions.length === 0) {
    return (
      <section className="min-h-screen bg-[#020617] text-white flex items-center justify-center px-4">
        <h1 className="text-3xl md:text-4xl font-black text-red-400">
          No Questions Found
        </h1>
      </section>
    )
  }

  return (
    <section className="min-h-screen bg-[#020617] text-white px-4 py-6 md:px-6 md:py-20">
      <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-2xl md:rounded-[32px] p-4 md:p-10 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-8 md:mb-10">
          <div>
            <h1 className="text-2xl md:text-5xl font-black leading-tight">
              {testTitle}
            </h1>

            <p className="text-slate-400 mt-2 text-sm md:text-base">
              Question {currentQuestion + 1} of {questions.length}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-white/10 rounded-2xl p-4 text-left md:text-right">
            <p className="text-red-400 font-bold text-2xl md:text-3xl">
              {minutes}:{seconds < 10 ? `0${seconds}` : seconds}
            </p>

            <p className="text-yellow-400 font-semibold text-sm md:text-base">
              Warnings: {warnings}/5
            </p>

            <button
              onClick={enterFullScreen}
              className="mt-3 bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-4 py-2 rounded-xl font-bold text-sm"
            >
              Full Screen
            </button>
          </div>
        </div>

        {showResult ? (
          <div className="text-center py-12 md:py-20">
            <h2 className="text-3xl md:text-5xl font-black text-cyan-400 mb-6 md:mb-8">
              Test Submitted
            </h2>

            <p className="text-5xl md:text-7xl font-black mb-6">
              {score} / {questions.length}
            </p>

            <p className="text-slate-400 text-base md:text-xl">
              Your test has been completed successfully.
            </p>
          </div>
        ) : (
          <div>
            <h2 className="text-xl md:text-3xl font-bold mb-8 leading-relaxed">
              {questions[currentQuestion].question}
            </h2>

            <div className="grid gap-4 md:gap-5">
              {questions[currentQuestion].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(option)}
                  className="bg-slate-800 hover:bg-cyan-400 hover:text-slate-950 transition-all duration-300 p-4 md:p-5 rounded-xl md:rounded-2xl text-left font-semibold text-sm md:text-base"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}