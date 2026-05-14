import React from 'react'
import { Upload, GitMerge, FileSpreadsheet, BarChart2, TrendingUp, Settings } from 'lucide-react'

const navItems = [
  { id: 'upload', label: 'Upload Files', icon: Upload, description: 'Import CSV & Excel' },
  { id: 'mapping', label: 'Header Mapping', icon: Settings, description: 'Configure fields' },
  { id: 'merge', label: 'Merge Data', icon: GitMerge, description: 'Combine datasets' },
  { id: 'reports', label: 'Reports', icon: BarChart2, description: 'View analytics' },
  { id: 'forecast', label: 'Forecasting', icon: TrendingUp, description: 'Predictions' },
]

export default function Sidebar({ activeTab, setActiveTab, uploadedFiles }) {
  return (
    <aside className="fixed left-0 top-[73px] bottom-0 w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <nav className="p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          const isDisabled = (item.id === 'mapping' || item.id === 'merge') && uploadedFiles.length === 0
          
          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && setActiveTab(item.id)}
              disabled={isDisabled}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-primary-50 text-primary-700 shadow-sm' 
                  : isDisabled
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-primary-600' : ''}`} />
              <div className="text-left">
                <p className={`font-medium text-sm ${isActive ? 'text-primary-700' : ''}`}>{item.label}</p>
                <p className={`text-xs ${isActive ? 'text-primary-500' : 'text-gray-400'}`}>{item.description}</p>
              </div>
            </button>
          )
        })}
      </nav>
      
      {uploadedFiles.length > 0 && (
        <div className="px-4 py-4 border-t border-gray-100">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">Uploaded Files</h3>
          <div className="space-y-2">
            {uploadedFiles.map((file) => (
              <div key={file.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                <span className="text-xs text-gray-700 truncate flex-1">{file.name}</span>
                <span className="text-xs text-gray-400">{file.rows} rows</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
