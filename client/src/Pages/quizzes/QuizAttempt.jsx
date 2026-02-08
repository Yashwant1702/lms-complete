import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const QuizAttempt = () => {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [certificate, setCertificate] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const response = await axiosInstance.get(`/quizzes/${quizId}`)
        setQuiz(response.data?.quiz)
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load quiz')
        navigate(-1)
      } finally {
        setLoading(false)
      }
    }
    loadQuiz()
  }, [quizId, navigate])

  const handleAnswerChange = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  const handleSubmit = async () => {
    if (!quiz) return
    const payload = {
      answers: quiz.questions.map((q) => ({
        questionId: q._id,
        answer: answers[q._id]
      }))
    }

    try {
      const response = await axiosInstance.post(`/quizzes/${quizId}/attempt`, payload)
      setResult(response.data?.attempt)
      setCertificate(response.data?.certificate || null)
      if (response.data?.certificate?.file?.secure_url) {
        toast.success('Course completed! Certificate issued.')
      } else {
        toast.success('Quiz submitted')
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Quiz submission failed')
    }
  }

  if (loading) {
    return (
      <HomeLayout>
        <div className="min-h-screen px-6 py-10">Loading quiz...</div>
      </HomeLayout>
    )
  }

  if (!quiz) {
    return (
      <HomeLayout>
        <div className="min-h-screen px-6 py-10">Quiz not available.</div>
      </HomeLayout>
    )
  }

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">{quiz.title}</h1>
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>Back</button>
        </div>
        <p className="text-gray-500 mb-6">{quiz.description}</p>

        <div className="flex flex-col gap-6">
          {quiz.questions.map((q, idx) => (
            <div key={q._id} className="border rounded-lg p-4">
              <p className="font-semibold">{idx + 1}. {q.prompt}</p>

              {q.type === 'TRUE_FALSE' ? (
                <div className="flex gap-4 mt-3">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={q._id}
                      checked={answers[q._id] === true}
                      onChange={() => handleAnswerChange(q._id, true)}
                    />
                    True
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={q._id}
                      checked={answers[q._id] === false}
                      onChange={() => handleAnswerChange(q._id, false)}
                    />
                    False
                  </label>
                </div>
              ) : (
                <div className="flex flex-col gap-2 mt-3">
                  {q.options?.map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={q._id}
                        checked={answers[q._id] === opt}
                        onChange={() => handleAnswerChange(q._id, opt)}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8">
          <button className="btn btn-primary" onClick={handleSubmit}>Submit Quiz</button>
        </div>

        {result && (
          <div className="mt-8 border rounded-lg p-4">
            <h2 className="text-xl font-semibold">Result</h2>
            <p>Score: {result.score} / {result.maxScore}</p>
            <p>Status: {result.passed ? 'Passed' : 'Failed'}</p>
            {certificate?.file?.secure_url && (
              <a
                className="inline-block mt-3 text-blue-600 underline"
                href={certificate.file.secure_url}
                target="_blank"
                rel="noreferrer"
              >
                Download Certificate
              </a>
            )}
          </div>
        )}
      </div>
    </HomeLayout>
  )
}

export default QuizAttempt
