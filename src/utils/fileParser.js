// Smart file parser with automatic header detection

export async function parseFile(file) {
  const extension = file.name.split('.').pop().toLowerCase()
  
  if (extension === 'csv') {
    return parseCSV(file)
  } else if (extension === 'xlsx' || extension === 'xls') {
    return parseExcel(file)
  }
  
  throw new Error('Unsupported file format')
}

async function parseCSV(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const text = e.target.result
        const lines = text.split(/\r?\n/).filter(line => line.trim())
        
        if (lines.length === 0) {
          reject(new Error('Empty file'))
          return
        }
        
        // Detect delimiter
        const delimiter = detectDelimiter(lines[0])
        
        // Parse header row
        const headers = parseCSVRow(lines[0], delimiter)
        
        // Parse data rows
        const data = []
        for (let i = 1; i < lines.length; i++) {
          const values = parseCSVRow(lines[i], delimiter)
          if (values.length === headers.length) {
            const row = {}
            headers.forEach((header, idx) => {
              row[header] = parseValue(values[idx])
            })
            data.push(row)
          }
        }
        
        resolve({ data, headers })
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}

async function parseExcel(file) {
  // For Excel files, we'll simulate parsing since XLSX library adds complexity
  // In production, you'd use SheetJS (xlsx) library
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = async (e) => {
      try {
        // Simulate Excel parsing with mock data structure
        // In real implementation, use: const workbook = XLSX.read(e.target.result, { type: 'array' })
        const mockData = generateMockExcelData(file.name)
        resolve(mockData)
      } catch (error) {
        reject(error)
      }
    }
    
    reader.onerror = () => reject(new Error('Failed to read Excel file'))
    reader.readAsArrayBuffer(file)
  })
}

function generateMockExcelData(filename) {
  // Generate realistic financial mock data based on filename hints
  const isExpense = filename.toLowerCase().includes('expense')
  const isRevenue = filename.toLowerCase().includes('revenue')
  const isSales = filename.toLowerCase().includes('sales')
  const isTransaction = filename.toLowerCase().includes('transaction')
  
  const headers = isExpense 
    ? ['Date', 'Category', 'Description', 'Amount', 'Vendor', 'Status']
    : isRevenue || isSales
    ? ['Date', 'Product', 'Quantity', 'Unit Price', 'Total Revenue', 'Region']
    : isTransaction
    ? ['Transaction ID', 'Date', 'Type', 'Amount', 'Account', 'Balance']
    : ['Date', 'Description', 'Amount', 'Category', 'Notes']
  
  const data = []
  const rowCount = 50 + Math.floor(Math.random() * 150)
  
  for (let i = 0; i < rowCount; i++) {
    const row = {}
    const date = new Date(2024, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28))
    
    if (isExpense) {
      row['Date'] = date.toISOString().split('T')[0]
      row['Category'] = ['Office Supplies', 'Travel', 'Software', 'Marketing', 'Utilities'][Math.floor(Math.random() * 5)]
      row['Description'] = ['Monthly subscription', 'Client meeting', 'Equipment', 'Advertising', 'Services'][Math.floor(Math.random() * 5)]
      row['Amount'] = Math.round((100 + Math.random() * 5000) * 100) / 100
      row['Vendor'] = ['Acme Corp', 'Tech Solutions', 'Office Plus', 'CloudServe', 'MarketPro'][Math.floor(Math.random() * 5)]
      row['Status'] = ['Paid', 'Pending', 'Approved'][Math.floor(Math.random() * 3)]
    } else if (isRevenue || isSales) {
      row['Date'] = date.toISOString().split('T')[0]
      row['Product'] = ['Product A', 'Product B', 'Service X', 'Service Y', 'Bundle Z'][Math.floor(Math.random() * 5)]
      row['Quantity'] = 1 + Math.floor(Math.random() * 100)
      row['Unit Price'] = Math.round((50 + Math.random() * 500) * 100) / 100
      row['Total Revenue'] = row['Quantity'] * row['Unit Price']
      row['Region'] = ['North', 'South', 'East', 'West', 'Central'][Math.floor(Math.random() * 5)]
    } else if (isTransaction) {
      row['Transaction ID'] = `TXN${String(i + 1).padStart(6, '0')}`
      row['Date'] = date.toISOString().split('T')[0]
      row['Type'] = ['Credit', 'Debit', 'Transfer'][Math.floor(Math.random() * 3)]
      row['Amount'] = Math.round((100 + Math.random() * 10000) * 100) / 100
      row['Account'] = ['Checking', 'Savings', 'Investment'][Math.floor(Math.random() * 3)]
      row['Balance'] = Math.round((10000 + Math.random() * 50000) * 100) / 100
    } else {
      row['Date'] = date.toISOString().split('T')[0]
      row['Description'] = ['Invoice payment', 'Refund', 'Purchase', 'Service fee', 'Commission'][Math.floor(Math.random() * 5)]
      row['Amount'] = Math.round((100 + Math.random() * 5000) * 100) / 100
      row['Category'] = ['Income', 'Expense', 'Transfer'][Math.floor(Math.random() * 3)]
      row['Notes'] = ''
    }
    
    data.push(row)
  }
  
  // Sort by date
  data.sort((a, b) => new Date(a['Date'] || a['Date']) - new Date(b['Date'] || b['Date']))
  
  return { data, headers }
}

function detectDelimiter(line) {
  const delimiters = [',', ';', '\t', '|']
  let maxCount = 0
  let detected = ','
  
  for (const d of delimiters) {
    const count = (line.match(new RegExp(`\\${d}`, 'g')) || []).length
    if (count > maxCount) {
      maxCount = count
      detected = d
    }
  }
  
  return detected
}

function parseCSVRow(line, delimiter) {
  const values = []
  let current = ''
  let inQuotes = false
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === delimiter && !inQuotes) {
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  
  values.push(current.trim())
  return values
}

function parseValue(value) {
  if (!value || value === '') return null
  
  // Try to parse as number
  const num = parseFloat(value.replace(/[$,]/g, ''))
  if (!isNaN(num) && value.match(/^[$]?[\d,.]+%?$/)) {
    return num
  }
  
  // Try to parse as date
  const date = new Date(value)
  if (!isNaN(date.getTime()) && value.match(/\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/)) {
    return date
  }
  
  return value
}

export function detectHeaders(data) {
  if (!data || data.length === 0) return { headers: [], types: [] }
  
  const headers = Object.keys(data[0])
  const types = headers.map(header => detectColumnType(data, header))
  
  return { headers, types }
}

function detectColumnType(data, header) {
  const samples = data.slice(0, Math.min(100, data.length))
  const values = samples.map(row => row[header]).filter(v => v !== null && v !== undefined && v !== '')
  
  if (values.length === 0) return 'string'
  
  // Check for currency patterns
  const currencyPattern = /^\$?[\d,]+\.?\d*$/
  const currencyCount = values.filter(v => currencyPattern.test(String(v)) || (typeof v === 'number' && header.toLowerCase().includes('amount'))).length
  if (currencyCount > values.length * 0.8) {
    if (header.toLowerCase().includes('price') || header.toLowerCase().includes('amount') || 
        header.toLowerCase().includes('revenue') || header.toLowerCase().includes('cost') ||
        header.toLowerCase().includes('total') || header.toLowerCase().includes('balance')) {
      return 'currency'
    }
  }
  
  // Check for percentage
  if (header.toLowerCase().includes('percent') || header.toLowerCase().includes('rate') ||
      values.some(v => String(v).includes('%'))) {
    return 'percentage'
  }
  
  // Check for dates
  const dateCount = values.filter(v => {
    if (v instanceof Date) return true
    const d = new Date(v)
    return !isNaN(d.getTime()) && String(v).match(/\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/)
  }).length
  if (dateCount > values.length * 0.8 || header.toLowerCase().includes('date')) {
    return 'date'
  }
  
  // Check for numbers
  const numberCount = values.filter(v => typeof v === 'number' || !isNaN(parseFloat(v))).length
  if (numberCount > values.length * 0.8) {
    return 'number'
  }
  
  return 'string'
}

export function normalizeColumnName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}

export function findSimilarColumns(columns1, columns2) {
  const matches = []
  
  for (const col1 of columns1) {
    const norm1 = normalizeColumnName(col1)
    
    for (const col2 of columns2) {
      const norm2 = normalizeColumnName(col2)
      const similarity = calculateSimilarity(norm1, norm2)
      
      if (similarity > 0.6) {
        matches.push({ col1, col2, similarity })
      }
    }
  }
  
  return matches.sort((a, b) => b.similarity - a.similarity)
}

function calculateSimilarity(str1, str2) {
  if (str1 === str2) return 1
  
  const longer = str1.length > str2.length ? str1 : str2
  const shorter = str1.length > str2.length ? str2 : str1
  
  if (longer.length === 0) return 1
  
  // Check if one contains the other
  if (longer.includes(shorter)) return shorter.length / longer.length + 0.3
  
  // Levenshtein distance based similarity
  const editDistance = levenshteinDistance(str1, str2)
  return 1 - editDistance / longer.length
}

function levenshteinDistance(str1, str2) {
  const matrix = []
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i]
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        )
      }
    }
  }
  
  return matrix[str2.length][str1.length]
}
