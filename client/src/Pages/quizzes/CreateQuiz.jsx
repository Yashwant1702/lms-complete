import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const emptyQuestion = {
  type: 'MCQ',
  prompt: '',
  options: '',
  correctAnswer: '',
  points: 1
}

const CreateQuiz = () => {
  const { state } = useLocation()
  const navigate = useNavigate()
  const [lessons, setLessons] = useState([])
  const [form, setForm] = useState({
    title: '',
    description: '',
    lessonId: '',
    isRequired: true,
    isPublished: false,
    passingType: 'PERCENT',
    passingValue: 70
  })
  const [questions, setQuestions] = useState([{ ...emptyQuestion }])

  useEffect(() => {
    if (!state?._id) {
      navigate('/courses')
      return
    }

    const loadLessons = async () => {
      try {
        const response = await axiosInstance.get(`/lessons/course/${state._id}`)
        setLessons(response.data?.lessons || [])
      } catch (_error) {
        console.error('Error loading lessons:', _error);
      }
    }
    loadLessons()
  }, [state, navigate])

  const updateForm = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const updateQuestion = (index, key, value) => {
    setQuestions((prev) => prev.map((q, i) => i === index ? { ...q, [key]: value } : q))
  }

  const addQuestion = () => {
    setQuestions((prev) => [...prev, { ...emptyQuestion }])
  }

  const removeQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!form.title || questions.length === 0) {
      toast.error('Title and at least one question are required')
      return
    }

    const payload = {
      courseId: state._id,
      lessonId: form.lessonId || null,
      title: form.title,
      description: form.description,
      isRequired: form.isRequired,
      isPublished: form.isPublished,
      passingCriteria: {
        type: form.passingType,
        value: Number(form.passingValue)
      },
      questions: questions.map((q) => ({
        type: q.type,
        prompt: q.prompt,
        options: q.type === 'MCQ' ? q.options.split(',').map((o) => o.trim()).filter(Boolean) : [],
        correctAnswer: q.type === 'TRUE_FALSE' ? q.correctAnswer === 'true' : q.correctAnswer,
        points: Number(q.points) || 1
      }))
    }

    try {
      await axiosInstance.post('/quizzes', payload)
      toast.success('Quiz created')
      navigate(-1)
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to create quiz')
    }
  }

  return (
    <HomeLayout>
      <div className="min-h-screen px-6 py-10">
        <h1 className="text-3xl font-bold">Create Quiz</h1>
        <p className="text-gray-500 mb-6">Course: {state?.title}</p>

        <div className="grid gap-4 max-w-3xl">
          <input
            className="input input-bordered"
            placeholder="Quiz title"
            value={form.title}
            onChange={(e) => updateForm('title', e.target.value)}
          />
          <textarea
            className="textarea textarea-bordered"
            placeholder="Description"
            value={form.description}
            onChange={(e) => updateForm('description', e.target.value)}
          />
          <select
            className="select select-bordered"
            value={form.lessonId}
            onChange={(e) => updateForm('lessonId', e.target.value)}
          >
            <option value="">Course completion quiz (no lesson)</option>
            {lessons.map((lesson) => (
              <option key={lesson._id} value={lesson._id}>{lesson.title}</option>
            ))}
          </select>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isRequired} onChange={(e) => updateForm('isRequired', e.target.checked)} />
              Required
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => updateForm('isPublished', e.target.checked)} />
              Published
            </label>
          </div>
          <div className="flex gap-4">
            <select className="select select-bordered" value={form.passingType} onChange={(e) => updateForm('passingType', e.target.value)}>
              <option value="PERCENT">Percent</option>
              <option value="POINTS">Points</option>
            </select>
            <input
              className="input input-bordered"
              type="number"
              min="0"
              value={form.passingValue}
              onChange={(e) => updateForm('passingValue', e.target.value)}
              placeholder="Passing value"
            />
          </div>
        </div>

        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-3">Questions</h2>
          <div className="flex flex-col gap-4">
            {questions.map((q, idx) => (
              <div key={idx} className="border rounded-lg p-4">
                <div className="flex gap-3 items-center">
                  <select className="select select-bordered" value={q.type} onChange={(e) => updateQuestion(idx, 'type', e.target.value)}>
                    <option value="MCQ">MCQ</option>
                    <option value="TRUE_FALSE">True/False</option>
                  </select>
                  <input
                    className="input input-bordered w-full"
                    placeholder="Question prompt"
                    value={q.prompt}
                    onChange={(e) => updateQuestion(idx, 'prompt', e.target.value)}
                  />
                </div>

                {q.type === 'MCQ' ? (
                  <input
                    className="input input-bordered w-full mt-3"
                    placeholder="Options (comma separated)"
                    value={q.options}
                    onChange={(e) => updateQuestion(idx, 'options', e.target.value)}
                  />
                ) : (
                  <select
                    className="select select-bordered w-full mt-3"
                    value={q.correctAnswer}
                    onChange={(e) => updateQuestion(idx, 'correctAnswer', e.target.value)}
                  >
                    <option value="">Select correct answer</option>
                    <option value="true">True</option>
                    <option value="false">False</option>
                  </select>
                )}

                {q.type === 'MCQ' && (
                  <input
                    className="input input-bordered w-full mt-3"
                    placeholder="Correct answer"
                    value={q.correctAnswer}
                    onChange={(e) => updateQuestion(idx, 'correctAnswer', e.target.value)}
                  />
                )}

                <div className="flex gap-3 mt-3">
                  <input
                    className="input input-bordered"
                    type="number"
                    min="1"
                    value={q.points}
                    onChange={(e) => updateQuestion(idx, 'points', e.target.value)}
                    placeholder="Points"
                  />
                  {questions.length > 1 && (
                    <button className="btn btn-error" onClick={() => removeQuestion(idx)}>Remove</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-3">
            <button className="btn btn-secondary" onClick={addQuestion}>Add Question</button>
            <button className="btn btn-primary" onClick={handleSubmit}>Create Quiz</button>
          </div>
        </div>
      </div>
    </HomeLayout>
  )
}

export default CreateQuiz
