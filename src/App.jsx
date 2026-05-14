import React, { useState, useEffect } from 'react'
import Header from './components/Header'
import FileUpload from './components/FileUpload'
import DataPreview from './components/DataPreview'
import HeaderMapping from './components/HeaderMapping'
import MergeConfig from './components/MergeConfig'
import ReportDashboard from './components/ReportDashboard'
import ForecastPanel from './components/ForecastPanel'
import Sidebar from './components/Sidebar'
import Toast from './components/Toast'

export default function App() {
  const [activeTab, setActiveTab] = useState('upload')
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [mergedData, setMergedData] = useState(null)
  const [reports, setReports] = useState([])
  const [toasts, setToasts] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)

  const addToast = (message, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }

  const handleFilesUploaded = (files) => {
    setUploadedFiles(prev => [...prev, ...files])
    addToast(`${files.length} file(s) uploaded successfully`, 'success')
    if (files.length > 0) {
      setSelectedFile(files[0])
    }
  }

  const handleMergeComplete = (data) => {
    setMergedData(data)
    addToast('Data merged successfully!', 'success')
    setActiveTab('reports')
  }

  const handleReportGenerated = (report) => {
    setReports(prev => [...prev, report])
    addToast(`Report "${report.name}" generated`, 'success')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} uploadedFiles={uploadedFiles} />
        
        <main className="flex-1 p-6 ml-64">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <FileUpload onFilesUploaded={handleFilesUploaded} />
                {uploadedFiles.length > 0 && (
                  <DataPreview 
                    files={uploadedFiles} 
                    selectedFile={selectedFile}
                    onSelectFile={setSelectedFile}
                    onRemoveFile={(id) => {
                      setUploadedFiles(prev => prev.filter(f => f.id !== id))
                      addToast('File removed', 'info')
                    }}
                  />
                )}
              </div>
            )}
            
            {activeTab === 'mapping' && (
              <HeaderMapping 
                files={uploadedFiles}
                onMappingComplete={() => {
                  addToast('Header mapping saved', 'success')
                  setActiveTab('merge')
                }}
              />
            )}
            
            {activeTab === 'merge' && (
              <MergeConfig 
                files={uploadedFiles}
                onMergeComplete={handleMergeComplete}
                setIsProcessing={setIsProcessing}
              />
            )}
            
            {activeTab === 'reports' && (
              <ReportDashboard 
                mergedData={mergedData}
                files={uploadedFiles}
                reports={reports}
                onReportGenerated={handleReportGenerated}
              />
            )}
            
            {activeTab === 'forecast' && (
              <ForecastPanel 
                mergedData={mergedData}
                files={uploadedFiles}
              />
            )}
          </div>
        </main>
      </div>
      
      {/* Toast notifications */}
      <div className="fixed bottom-4 right-4 space-y-2 z-50">
        {toasts.map(toast => (
          <Toast key={toast.id} message={toast.message} type={toast.type} />
        ))}
      </div>
      
      {/* Processing overlay */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-700 font-medium">Processing your data...</p>
          </div>
        </div>
      )}
    </div>
  )
}
