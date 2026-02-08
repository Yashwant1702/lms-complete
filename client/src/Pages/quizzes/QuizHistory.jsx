import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const QuizHistory = () => {
  const [attempts, setAttempts] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [status, setStatus] = useState('all')

  const loadAttempts = async (selectedPage, selectedStatus) => {
    try {
      const params = new URLSearchParams({
        page: selectedPage,
        limit: 10
      })
      if (selectedStatus === 'passed') params.append('passed', 'true')
      if (selectedStatus === 'failed') params.append('passed', 'false')

      const response = await axiosInstance.get(`/quizzes/attempts/me?${params.toString()}`)
      setAttempts(response.data?.attempts || [])
      setTotalPages(response.data?.totalPages || 1)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to load quiz history')
    }
  }

  useEffect(() => {
    loadAttempts(page, status)
  }, [page, status])

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold">Quiz History</h1>
          <div className="flex items-center gap-3">
            <label className="text-sm">Status</label>
            <select
              className="select select-bordered"
              value={status}
              onChange={(e) => {
                setPage(1)
                setStatus(e.target.value)
              }}
            >
              <option value="all">All</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>

        {attempts.length === 0 ? (
          <p>No quiz attempts yet.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {attempts.map((attempt) => (
              <div key={attempt._id} className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold">{attempt.quiz?.title || 'Quiz'}</h2>
                <p className="text-sm text-gray-500">Course: {attempt.course?.title || 'Course'}</p>
                <p className="text-sm text-gray-500">Score: {attempt.score} / {attempt.maxScore}</p>
                <p className={`text-sm font-semibold ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {attempt.passed ? 'Passed' : 'Failed'}
                </p>
                <p className="text-xs text-gray-400">{new Date(attempt.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            className="btn btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span className="text-sm">Page {page} of {totalPages}</span>
          <button
            className="btn btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </HomeLayout>
  )
}

export default QuizHistory
