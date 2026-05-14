import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileSpreadsheet, FileText, X, CheckCircle, Loader2 } from 'lucide-react'
import { parseFile, detectHeaders } from '../utils/fileParser'

export default function FileUpload({ onFilesUploaded }) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({})

  const onDrop = useCallback(async (acceptedFiles) => {
    setUploading(true)
    const processedFiles = []
    
    for (const file of acceptedFiles) {
      const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      setUploadProgress(prev => ({ ...prev, [fileId]: { name: file.name, progress: 0, status: 'parsing' } }))
      
      try {
        // Parse file content
        const result = await parseFile(file)
        setUploadProgress(prev => ({ ...prev, [fileId]: { ...prev[fileId], progress: 50, status: 'detecting' } }))
        
        // Detect headers
        const headerInfo = detectHeaders(result.data)
        setUploadProgress(prev => ({ ...prev, [fileId]: { ...prev[fileId], progress: 100, status: 'complete' } }))
        
        processedFiles.push({
          id: fileId,
          name: file.name,
          type: file.name.endsWith('.xlsx') || file.name.endsWith('.xls') ? 'excel' : 'csv',
          size: file.size,
          data: result.data,
          headers: headerInfo.headers,
          detectedTypes: headerInfo.types,
          rows: result.data.length,
          columns: headerInfo.headers.length,
          preview: result.data.slice(0, 5),
          rawFile: file
        })
      } catch (error) {
        setUploadProgress(prev => ({ ...prev, [fileId]: { ...prev[fileId], status: 'error', error: error.message } }))
      }
    }
    
    setTimeout(() => {
      setUploadProgress({})
      setUploading(false)
      if (processedFiles.length > 0) {
        onFilesUploaded(processedFiles)
      }
    }, 1000)
  }, [onFilesUploaded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: true
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Upload Financial Data</h2>
          <p className="text-gray-500 mt-1">Import CSV or Excel files for processing</p>
        </div>
      </div>
      
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
          ${isDragActive 
            ? 'border-primary-500 bg-primary-50' 
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
            isDragActive ? 'bg-primary-100' : 'bg-gray-100'
          }`}>
            <Upload className={`w-8 h-8 ${isDragActive ? 'text-primary-600' : 'text-gray-400'}`} />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-2">
            {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
          </h3>
          <p className="text-gray-500 mb-4">or click to browse</p>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FileSpreadsheet className="w-4 h-4 text-green-600" />
              <span>Excel (.xlsx, .xls)</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>CSV files</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="space-y-3">
          {Object.entries(uploadProgress).map(([id, info]) => (
            <div key={id} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <FileSpreadsheet className="w-5 h-5 text-gray-400" />
                  <span className="font-medium text-gray-700">{info.name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  {info.status === 'complete' && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {info.status === 'error' && <X className="w-5 h-5 text-red-500" />}
                  {(info.status === 'parsing' || info.status === 'detecting') && (
                    <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                  )}
                  <span className="text-sm text-gray-500 capitalize">{info.status}</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    info.status === 'error' ? 'bg-red-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${info.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
