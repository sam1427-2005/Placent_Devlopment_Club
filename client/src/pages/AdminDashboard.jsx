import { useEffect, useState } from "react"
import * as XLSX from "xlsx"

export default function AdminDashboard() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [duration, setDuration] = useState(300)
  const [warningLimit, setWarningLimit] = useState(5)

  const [questions, setQuestions] = useState([
    {
      question: "",
      options: ["", "", "", ""],
      answer: "",
    },
  ])

  const [announcementTitle, setAnnouncementTitle] = useState("")
  const [announcementMessage, setAnnouncementMessage] = useState("")

  const [activityTitle, setActivityTitle] = useState("")
  const [activityDate, setActivityDate] = useState("")
  const [activityVenue, setActivityVenue] = useState("")
  const [activityDescription, setActivityDescription] = useState("")

  const [tests, setTests] = useState([])
  const [results, setResults] = useState([])
  const [activeUsers, setActiveUsers] = useState([])

  const loadData = () => {
    fetch("https://login-pdc.onrender.com/api/tests")
      .then((res) => res.json())
      .then((data) => setTests(data))

    fetch("https://login-pdc.onrender.com/api/results")
      .then((res) => res.json())
      .then((data) => setResults(data))

    fetch("https://login-pdc.onrender.com/api/active")
      .then((res) => res.json())
      .then((data) => setActiveUsers(data))
  }

  useEffect(() => {
    loadData()

    const interval = setInterval(() => {
      loadData()
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const handleQuestionChange = (index, value) => {
    const updated = [...questions]
    updated[index].question = value
    setQuestions(updated)
  }

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions]
    updated[qIndex].options[oIndex] = value
    setQuestions(updated)
  }

  const handleAnswerChange = (qIndex, value) => {
    const updated = [...questions]
    updated[qIndex].answer = value
    setQuestions(updated)
  }

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question: "",
        options: ["", "", "", ""],
        answer: "",
      },
    ])
  }

  const createTest = async (e) => {
    e.preventDefault()

    const testData = {
      title,
      description,
      duration: Number(duration),
      warningLimit: Number(warningLimit),
      questions,
    }

    const res = await fetch("https://login-pdc.onrender.com/api/tests/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData),
    })

    const data = await res.json()
    alert(data.message || "Test Published")

    setTitle("")
    setDescription("")
    setDuration(300)
    setWarningLimit(5)
    setQuestions([
      {
        question: "",
        options: ["", "", "", ""],
        answer: "",
      },
    ])

    loadData()
  }

  const deleteTest = async (testId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this test? Related student results will also be deleted."
    )

    if (!confirmDelete) return

    const res = await fetch(
      `https://login-pdc.onrender.com/api/tests/${testId}`,
      {
        method: "DELETE",
      }
    )

    const data = await res.json()
    alert(data.message || "Test Deleted")

    loadData()
  }

  const addAnnouncement = async (e) => {
    e.preventDefault()

    const res = await fetch(
      "https://login-pdc.onrender.com/api/announcements/create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: announcementTitle,
          message: announcementMessage,
        }),
      }
    )

    const data = await res.json()
    alert(data.message)

    setAnnouncementTitle("")
    setAnnouncementMessage("")
  }

  const addActivity = async (e) => {
    e.preventDefault()

    const res = await fetch(
      "https://login-pdc.onrender.com/api/activities/create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: activityTitle,
          date: activityDate,
          venue: activityVenue,
          description: activityDescription,
        }),
      }
    )

    const data = await res.json()
    alert(data.message)

    setActivityTitle("")
    setActivityDate("")
    setActivityVenue("")
    setActivityDescription("")
  }

  const allowRetest = async (resultId) => 
    {
    const confirmAllow = window.confirm(
      "Are you sure you want to allow this student to retake the test?"
    )

    if (!confirmAllow) return

    const res = await fetch(
      `https://login-pdc.onrender.com/api/results/allow-retest/${resultId}`,
      {
        method: "PUT",
      }
    )

    const data = await res.json()
    alert(data.message || "Retest Allowed")

    loadData()
  }
  const exportResultsToExcel = () => {
  const exportData = []

  tests.forEach((test) => {
    const testResults = results
      .filter((result) => result.testId === test._id)
      .sort((a, b) => b.score - a.score)

    testResults.forEach((result, index) => {
      exportData.push({
        Test: test.title,
        Rank: index + 1,
        Student: result.studentName,
        Email: result.studentEmail,
        Branch: result.branch || "Not Provided",
        Year: result.year || "Not Provided",
        Score: `${result.score}/${result.totalQuestions}`,
        Warnings: result.warnings,
        RetestAllowed: result.allowedRetest ? "Yes" : "No",
      })
    })
  })

  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, "Results")
  XLSX.writeFile(workbook, "PDC_Test_Results.xlsx")
}

  return (
    <section className="min-h-screen bg-[#020617] text-white px-4 md:px-6 py-8 md:py-10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 md:mb-12">
          <h1 className="text-4xl md:text-5xl font-black mb-3">
            Admin Dashboard
          </h1>

          <p className="text-slate-400 text-base md:text-lg">
            Manage tests, announcements, activities and student results.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-6 mb-10 md:mb-12">
          <div className="bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-slate-400 mb-2 text-sm md:text-base">
              Published Tests
            </h2>
            <p className="text-4xl md:text-5xl font-black text-cyan-400">
              {tests.length}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-slate-400 mb-2 text-sm md:text-base">
              Student Results
            </h2>
            <p className="text-4xl md:text-5xl font-black text-green-400">
              {results.length}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-slate-400 mb-2 text-sm md:text-base">
              Active Students
            </h2>
            <p className="text-4xl md:text-5xl font-black text-lime-400">
              {activeUsers.length}
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-slate-400 mb-2 text-sm md:text-base">
              Test Type
            </h2>
            <p className="text-3xl md:text-4xl font-black text-yellow-400">
              Aptitude
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl p-5 md:p-6">
            <h2 className="text-slate-400 mb-2 text-sm md:text-base">
              Portal Status
            </h2>
            <p className="text-3xl md:text-4xl font-black text-pink-400">
              Active
            </p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8 mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-6">
            Live Active Students
          </h2>

          {activeUsers.length === 0 ? (
            <p className="text-slate-400">
              No students are currently active.
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {activeUsers.map((user) => (
                <div
                  key={user._id}
                  className="bg-slate-900 border border-white/10 rounded-2xl p-5"
                >
                  <h3 className="text-xl font-black text-cyan-400">
                    {user.studentName || "Student"}
                  </h3>

                  <p className="text-slate-400">
                    {user.studentEmail}
                  </p>

                  <p className="text-sm text-slate-500 mt-2">
                    {user.branch || "Not Provided"} | {user.year || "Not Provided"}
                  </p>

                  <p className="text-xs text-slate-600 mt-2">
                    Test ID: {user.testId}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8 mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-6">
            Manage Published Tests
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            {tests.length === 0 ? (
              <p className="text-slate-400">No tests published yet.</p>
            ) : (
              tests.map((test) => (
                <div
                  key={test._id}
                  className="bg-slate-900 border border-white/10 rounded-2xl p-5"
                >
                  <h3 className="text-2xl font-black text-cyan-400">
                    {test.title}
                  </h3>

                  <p className="text-slate-400 mt-2">{test.description}</p>

                  <p className="text-sm text-slate-500 mt-3">
                    Questions: {test.questions?.length || 0} | Duration:{" "}
                    {test.duration} sec
                  </p>

                  <button
                    type="button"
                    onClick={() => deleteTest(test._id)}
                    className="mt-5 bg-red-500 hover:bg-red-400 text-white px-5 py-2 rounded-xl font-bold"
                  >
                    Delete Test
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <form
          onSubmit={createTest}
          className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8 space-y-8 mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-black">
            Create Aptitude Test
          </h2>

          <div className="grid md:grid-cols-2 gap-5">
            <input
              type="text"
              placeholder="Test Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <input
              type="number"
              placeholder="Duration in seconds"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <input
              type="number"
              placeholder="Warning Limit"
              value={warningLimit}
              onChange={(e) => setWarningLimit(e.target.value)}
              className="p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <input
              type="text"
              placeholder="Test Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="p-4 rounded-xl bg-slate-800 outline-none"
            />
          </div>

          <div className="space-y-8">
            {questions.map((q, qIndex) => (
              <div
                key={qIndex}
                className="bg-slate-900 border border-white/10 rounded-2xl p-5 md:p-6"
              >
                <h2 className="text-2xl font-bold mb-5">
                  Question {qIndex + 1}
                </h2>

                <input
                  type="text"
                  placeholder="Enter Question"
                  value={q.question}
                  onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
                  className="w-full p-4 rounded-xl bg-slate-800 outline-none mb-5"
                  required
                />

                <div className="grid md:grid-cols-2 gap-4">
                  {q.options.map((option, oIndex) => (
                    <input
                      key={oIndex}
                      type="text"
                      placeholder={`Option ${oIndex + 1}`}
                      value={option}
                      onChange={(e) =>
                        handleOptionChange(qIndex, oIndex, e.target.value)
                      }
                      className="p-4 rounded-xl bg-slate-800 outline-none"
                      required
                    />
                  ))}
                </div>

                <select
                  value={q.answer}
                  onChange={(e) => handleAnswerChange(qIndex, e.target.value)}
                  className="w-full mt-5 p-4 rounded-xl bg-slate-800 outline-none"
                  required
                >
                  <option value="">Select Correct Answer</option>

                  {q.options.map((option, index) => (
                    <option key={index} value={option}>
                      {option || `Option ${index + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="flex gap-4 flex-wrap">
            <button
              type="button"
              onClick={addQuestion}
              className="bg-slate-700 px-6 py-3 rounded-xl font-bold"
            >
              + Add Question
            </button>

            <button
              type="submit"
              className="bg-cyan-400 text-slate-950 px-8 py-3 rounded-xl font-black"
            >
              Publish Test
            </button>
          </div>
        </form>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <form
            onSubmit={addAnnouncement}
            className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8 space-y-5"
          >
            <h2 className="text-3xl font-black">Add Announcement</h2>

            <input
              type="text"
              placeholder="Announcement Title"
              value={announcementTitle}
              onChange={(e) => setAnnouncementTitle(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <textarea
              placeholder="Announcement Message"
              value={announcementMessage}
              onChange={(e) => setAnnouncementMessage(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none h-40"
              required
            />

            <button className="bg-cyan-400 text-slate-950 px-6 py-3 rounded-xl font-bold">
              Publish Announcement
            </button>
          </form>

          <form
            onSubmit={addActivity}
            className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8 space-y-5"
          >
            <h2 className="text-3xl font-black">Add Activity</h2>

            <input
              type="text"
              placeholder="Activity Title"
              value={activityTitle}
              onChange={(e) => setActivityTitle(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <input
              type="text"
              placeholder="Activity Date"
              value={activityDate}
              onChange={(e) => setActivityDate(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <input
              type="text"
              placeholder="Venue"
              value={activityVenue}
              onChange={(e) => setActivityVenue(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none"
              required
            />

            <textarea
              placeholder="Description"
              value={activityDescription}
              onChange={(e) => setActivityDescription(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-800 outline-none h-32"
            />

            <button className="bg-green-400 text-slate-950 px-6 py-3 rounded-xl font-bold">
              Add Activity
            </button>
          </form>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-3xl p-5 md:p-8">
          <h2 className="text-3xl md:text-4xl font-black mb-8">
            Test Wise Student Results
          </h2>
<button
  onClick={exportResultsToExcel}
  className="mb-6 bg-green-400 hover:bg-green-300 text-slate-950 px-6 py-3 rounded-xl font-black"
>
  Export Results to Excel
</button>
          {tests.map((test) => {
            const testResults = results
              .filter((result) => result.testId === test._id)
              .sort((a, b) => b.score - a.score)

            return (
              <div
                key={test._id}
                className="mb-12 bg-slate-900/60 border border-white/10 rounded-3xl p-5 md:p-6"
              >
                <h3 className="text-3xl font-black text-cyan-400 mb-2">
                  {test.title}
                </h3>

                <p className="text-slate-400 mb-6">{test.description}</p>

                <div className="overflow-auto">
                  <table className="w-full min-w-[900px]">
                    <thead>
                      <tr className="border-b border-white/10 text-left">
                        <th className="p-4">Rank</th>
                        <th className="p-4">Student</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Branch</th>
                        <th className="p-4">Year</th>
                        <th className="p-4">Score</th>
                        <th className="p-4">Warnings</th>
                        <th className="p-4">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {testResults.length === 0 ? (
                        <tr>
                          <td
                            colSpan="8"
                            className="p-4 text-slate-400 text-center"
                          >
                            No results submitted for this test.
                          </td>
                        </tr>
                      ) : (
                        testResults.map((result, index) => (
                          <tr
                            key={result._id}
                            className="border-b border-white/5"
                          >
                            <td className="p-4 font-black text-yellow-400">
                              #{index + 1}
                            </td>

                            <td className="p-4">{result.studentName}</td>

                            <td className="p-4 text-slate-400">
                              {result.studentEmail}
                            </td>

                            <td className="p-4">
                              {result.branch || "Not Provided"}
                            </td>

                            <td className="p-4">
                              {result.year || "Not Provided"}
                            </td>

                            <td className="p-4 font-black text-green-400">
                              {result.score} / {result.totalQuestions}
                            </td>

                            <td className="p-4 text-red-400">
                              {result.warnings}
                            </td>

                            <td className="p-4">
                              {result.allowedRetest ? (
                                <span className="text-green-400 font-bold">
                                  Retest Allowed
                                </span>
                              ) : (
                                <button
                                  onClick={() => allowRetest(result._id)}
                                  className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 px-4 py-2 rounded-xl font-bold text-sm"
                                >
                                  Allow Retest
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}