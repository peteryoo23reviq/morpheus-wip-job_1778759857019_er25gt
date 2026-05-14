import React, { useState } from 'react'
import { FileSpreadsheet, Trash2, Eye, ChevronDown, ChevronUp, Hash, Calendar, DollarSign, Type, CheckCircle } from 'lucide-react'

const typeIcons = {
  number: Hash,
  currency: DollarSign,
  date: Calendar,
  string: Type,
  percentage: Hash
}

const typeColors = {
  number: 'bg-blue-100 text-blue-700',
  currency: 'bg-green-100 text-green-700',
  date: 'bg-purple-100 text-purple-700',
  string: 'bg-gray-100 text-gray-700',
  percentage: 'bg-orange-100 text-orange-700'
}

export default function DataPreview({ files, selectedFile, onSelectFile, onRemoveFile }) {
  const [expandedFile, setExpandedFile] = useState(selectedFile?.id || files[0]?.id)
  
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const formatValue = (value, type) => {
    if (value === null || value === undefined || value === '') return '-'
    if (type === 'currency') return typeof value === 'number' ? `$${value.toLocaleString()}` : value
    if (type === 'percentage') return typeof value === 'number' ? `${value}%` : value
    if (type === 'date' && value instanceof Date) return value.toLocaleDateString()
    return String(value)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Uploaded Files</h3>
        <span className="text-sm text-gray-500">{files.length} file(s)</span>
      </div>
      
      <div className="space-y-4">
        {files.map((file) => {
          const isExpanded = expandedFile === file.id
          
          return (
            <div key={file.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {/* File Header */}
              <div 
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedFile(isExpanded ? null : file.id)}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    file.type === 'excel' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    <FileSpreadsheet className={`w-6 h-6 ${
                      file.type === 'excel' ? 'text-green-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{file.name}</h4>
                    <div className="flex items-center space-x-3 text-sm text-gray-500">
                      <span>{file.rows.toLocaleString()} rows</span>
                      <span>•</span>
                      <span>{file.columns} columns</span>
                      <span>•</span>
                      <span>{formatSize(file.size)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemoveFile(file.id)
                    }}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </div>
              
              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-gray-200">
                  {/* Detected Headers */}
                  <div className="p-4 bg-gray-50">
                    <h5 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      Auto-Detected Headers & Types
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {file.headers.map((header, idx) => {
                        const type = file.detectedTypes[idx] || 'string'
                        const Icon = typeIcons[type] || Type
                        return (
                          <div 
                            key={idx}
                            className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm ${typeColors[type]}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="font-medium">{header}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  
                  {/* Data Preview Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-100">
                          {file.headers.map((header, idx) => (
                            <th key={idx} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {file.preview.map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-gray-50">
                            {file.headers.map((header, colIdx) => (
                              <td key={colIdx} className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                                {formatValue(row[header], file.detectedTypes[colIdx])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 text-center">
                      Showing {file.preview.length} of {file.rows.toLocaleString()} rows
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
