import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const CourseResults = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [report, setReport] = useState([])

  useEffect(() => {
    if (!state?._id) {
      navigate('/admin/dashboard')
      return
    }

    const loadReport = async () => {
      try {
        const response = await axiosInstance.get(`/reports/course/${state._id}`)
        setReport(response.data?.report || [])
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load course results')
      }
    }

    loadReport()
  }, [state, navigate])

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">Course Results</h1>
            <p className="text-gray-500">{state?.title}</p>
          </div>
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>Back</button>
        </div>

        {report.length === 0 ? (
          <p>No quiz attempts yet for this course.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {report.map((row) => (
              <div key={row._id} className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold">{row.quizTitle || 'Quiz'}</h2>
                <p>Attempts: {row.attempts}</p>
                <p>Pass Rate: {Math.round(row.passRate)}%</p>
                <p>Avg Score: {Math.round(row.avgScore || 0)} / {Math.round(row.avgMaxScore || 0)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </HomeLayout>
  )
}

export default CourseResults
