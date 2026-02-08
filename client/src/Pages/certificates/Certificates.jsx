import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import { getMyCertificates } from '../../Redux/slices/CertificateSlice'

const Certificates = () => {
  const dispatch = useDispatch()
  const certificates = useSelector((state) => state.certificate.certificates)
  const [downloading, setDownloading] = useState(null)

  useEffect(() => {
    dispatch(getMyCertificates())
  }, [dispatch])

  // Generate direct download URL for Cloudinary
  const getDownloadUrl = (secureUrl) => {
    // Replace /upload/ with /upload/fl_attachment/ to force download
    return secureUrl.replace('/upload/', '/upload/fl_attachment/')
  }

  const downloadCertificate = async (cert) => {
    try {
      setDownloading(cert._id)
      
      // Method 1: Try direct download via API (for PDFs stored as raw)
      await axiosInstance.get(`/certificate/${cert._id}/download`, {
        responseType: 'blob'
      }).then(response => {
        // Create blob URL and download
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `certificate-${cert.certificateId}.pdf`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
        toast.success('Certificate downloaded!')
      }).catch(() => {
        // Method 2: Fallback - direct download URL
        const downloadUrl = getDownloadUrl(cert.file.secure_url)
        // Open in new tab for viewing, but trigger download
        const link = document.createElement('a')
        link.href = downloadUrl
        link.setAttribute('download', `certificate-${cert.certificateId}.pdf`)
        link.setAttribute('target', '_blank')
        document.body.appendChild(link)
        link.click()
        link.remove()
      })
    } catch (error) {
      console.error('Download failed:', error)
      toast.error('Failed to download certificate')
    } finally {
      setDownloading(null)
    }
  }

  const viewCertificate = (cert) => {
    if (cert.file?.secure_url) {
      // Convert to raw format for viewing PDFs
      const pdfUrl = cert.file.secure_url.replace('/image/upload/', '/raw/upload/')
      window.open(pdfUrl, '_blank')
    }
  }

  return (
    <div className="min-h-screen px-6 py-10">
      <h1 className="text-3xl font-bold mb-6">My Certificates</h1>
      {certificates.length === 0 ? (
        <p>No certificates issued yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {certificates.map((cert) => (
            <div key={cert._id} className="border rounded-lg p-4 shadow-sm">
              <h2 className="text-xl font-semibold">{cert.course?.title || 'Course'}</h2>
              <p className="text-sm text-gray-500">Certificate ID: {cert.certificateId}</p>
              <p className="text-sm text-gray-500">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
              <div className="mt-3 flex gap-3">
                <button
                  onClick={() => viewCertificate(cert)}
                  className="btn btn-sm btn-primary"
                >
                  View
                </button>
                <button
                  onClick={() => downloadCertificate(cert)}
                  disabled={downloading === cert._id}
                  className="btn btn-sm btn-secondary"
                >
                  {downloading === cert._id ? 'Downloading...' : 'Download'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Certificates
