export const useApi = () => {
  const config = useRuntimeConfig()
  const baseURL = config.public.apiUrl

  const uploadFile = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch(`${baseURL}/api/upload`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error('Failed to upload file')
    }

    return response.json()
  }

  const generateReport = async (data: {
    file_paths: string[]
    report_type: string
    language: string
    target_audience: string
  }) => {
    const response = await fetch(`${baseURL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error('Failed to generate report')
    }

    return response.json()
  }

  const checkStatus = async (taskId: string) => {
    const response = await fetch(`${baseURL}/api/status/${taskId}`)

    if (!response.ok) {
      throw new Error('Failed to check status')
    }

    return response.json()
  }

  const submitFeedback = async (taskId: string, feedback: {
    rating: number
    comments?: string
  }) => {
    const response = await fetch(`${baseURL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        task_id: taskId,
        ...feedback,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to submit feedback')
    }

    return response.json()
  }

  const downloadReport = async (taskId: string) => {
    const response = await fetch(`${baseURL}/api/download/${taskId}`)

    if (!response.ok) {
      throw new Error('Failed to download report')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report_${taskId}.pdf`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return {
    uploadFile,
    generateReport,
    checkStatus,
    submitFeedback,
    downloadReport,
  }
}
