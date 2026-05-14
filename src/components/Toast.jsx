import React from 'react'
import { CheckCircle, XCircle, Info, AlertTriangle } from 'lucide-react'

const icons = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
  warning: AlertTriangle
}

const colors = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800'
}

const iconColors = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
  warning: 'text-yellow-500'
}

export default function Toast({ message, type = 'info' }) {
  const Icon = icons[type]
  
  return (
    <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg border shadow-lg animate-slide-up ${colors[type]}`}>
      <Icon className={`w-5 h-5 ${iconColors[type]}`} />
      <span className="text-sm font-medium">{message}</span>
    </div>
  )
}
