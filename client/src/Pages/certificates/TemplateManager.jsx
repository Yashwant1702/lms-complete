import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const TemplateManager = () => {
  const [templates, setTemplates] = useState([])
  const [name, setName] = useState('')
  const [fields, setFields] = useState('')
  const [isActive, setIsActive] = useState(false)
  const [file, setFile] = useState(null)

  const loadTemplates = async () => {
    const response = await axiosInstance.get('/certificates/templates')
    setTemplates(response.data?.templates || [])
  }

  useEffect(() => {
    loadTemplates()
  }, [])

  const uploadTemplate = async () => {
    if (!name || !file) {
      toast.error('Template name and file are required')
      return
    }

    const formData = new FormData()
    formData.append('name', name)
    formData.append('template', file)
    if (fields) {
      formData.append('fields', fields)
    }
    formData.append('isActive', isActive)

    try {
      await axiosInstance.post('/certificates/templates', formData)
      toast.success('Template uploaded')
      setName('')
      setFields('')
      setIsActive(false)
      setFile(null)
      await loadTemplates()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Upload failed')
    }
  }

  const activateTemplate = async (id) => {
    try {
      await axiosInstance.put(`/certificates/templates/${id}/activate`)
      toast.success('Template activated')
      await loadTemplates()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Activation failed')
    }
  }

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <h1 className="text-3xl font-bold mb-6">Certificate Templates</h1>

        <div className="border rounded-lg p-4 max-w-2xl">
          <h2 className="text-xl font-semibold mb-3">Upload New Template</h2>
          <input
            className="input input-bordered w-full mb-3"
            placeholder="Template name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            className="textarea textarea-bordered w-full mb-3"
            placeholder='Fields JSON (optional) e.g. {"learnerName":{"x":120,"y":300,"size":24}}'
            value={fields}
            onChange={(e) => setFields(e.target.value)}
          />
          <input
            className="file-input file-input-bordered w-full mb-3"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0])}
          />
          <label className="flex items-center gap-2 mb-3">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Set as active
          </label>
          <button className="btn btn-primary" onClick={uploadTemplate}>Upload</button>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-3">Existing Templates</h2>
          {templates.length === 0 ? (
            <p>No templates uploaded yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {templates.map((template) => (
                <div key={template._id} className="border rounded-lg p-4">
                  <p className="font-semibold">{template.name}</p>
                  <p className="text-sm text-gray-500">Active: {template.isActive ? 'Yes' : 'No'}</p>
                  <a
                    className="text-blue-600 underline text-sm"
                    href={template.file?.secure_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View template
                  </a>
                  <div className="mt-3">
                    {!template.isActive && (
                      <button className="btn btn-xs btn-success" onClick={() => activateTemplate(template._id)}>Activate</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </HomeLayout>
  )
}

export default TemplateManager
