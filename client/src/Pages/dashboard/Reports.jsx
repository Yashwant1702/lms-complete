import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const Reports = () => {
  const [quizReport, setQuizReport] = useState([])
  const [certificateReport, setCertificateReport] = useState([])

  useEffect(() => {
    const loadReports = async () => {
      try {
        const quizResponse = await axiosInstance.get('/reports/quizzes')
        const certResponse = await axiosInstance.get('/reports/certificates')
        setQuizReport(quizResponse.data?.report || [])
        setCertificateReport(certResponse.data?.report || [])
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Failed to load reports')
      }
    }
    loadReports()
  }, [])

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Admin Reports</h1>

        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-3">Quiz Performance</h2>
          {quizReport.length === 0 ? (
            <p>No quiz data yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {quizReport.map((row) => (
                <div key={row._id} className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500">Course: {row.courseTitle || 'Unknown'}</p>
                  <p className="text-sm text-gray-500">Quiz: {row.quizTitle || 'Unknown'}</p>
                  <p>Attempts: {row.attempts}</p>
                  <p>Pass Rate: {Math.round(row.passRate)}%</p>
                  <p>Avg Score: {Math.round(row.avgScore || 0)} / {Math.round(row.avgMaxScore || 0)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3">Certificate Issuance</h2>
          {certificateReport.length === 0 ? (
            <p>No certificates issued yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {certificateReport.map((row) => (
                <div key={row._id} className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500">Course: {row.courseTitle || 'Unknown'}</p>
                  <p>Issued: {row.issuedCount}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </HomeLayout>
  )
}

export default Reports
