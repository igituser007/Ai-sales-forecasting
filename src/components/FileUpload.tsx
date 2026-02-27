/**
 * File Upload Component
 * Handles CSV and Excel file uploads with drag-and-drop support
 */

import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, AlertCircle, CheckCircle, Download } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RawDataRow } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: RawDataRow[], fileName: string) => void;
  onError: (error: string) => void;
  isLoading?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onDataLoaded, 
  onError, 
  isLoading = false 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ rows: number; columns: string[] } | null>(null);

  const processCSV = (file: File): Promise<RawDataRow[]> => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
            return;
          }
          resolve(results.data as RawDataRow[]);
        },
        error: (error) => {
          reject(new Error(`Failed to parse CSV: ${error.message}`));
        },
      });
    });
  };

  const processExcel = (file: File): Promise<RawDataRow[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(sheet) as RawDataRow[];
          resolve(jsonData);
        } catch (error) {
          reject(new Error(`Failed to parse Excel file: ${error}`));
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsBinaryString(file);
    });
  };

  const processFile = useCallback(async (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (!['csv', 'xlsx', 'xls'].includes(extension || '')) {
      onError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
      return;
    }

    setFileName(file.name);

    try {
      let data: RawDataRow[];
      
      if (extension === 'csv') {
        data = await processCSV(file);
      } else {
        data = await processExcel(file);
      }

      if (data.length === 0) {
        onError('The file appears to be empty');
        return;
      }

      const columns = Object.keys(data[0]);
      setFileInfo({ rows: data.length, columns });
      onDataLoaded(data, file.name);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Failed to process file');
      setFileName(null);
      setFileInfo(null);
    }
  }, [onDataLoaded, onError]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleReset = () => {
    setFileName(null);
    setFileInfo(null);
  };

  if (fileName && fileInfo) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="text-green-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-green-800">File Loaded Successfully</h3>
              <p className="text-sm text-green-600 mt-1">{fileName}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-green-700">
                <span>{fileInfo.rows.toLocaleString()} rows</span>
                <span>•</span>
                <span>{fileInfo.columns.length} columns</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {fileInfo.columns.slice(0, 5).map(col => (
                  <span key={col} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                    {col}
                  </span>
                ))}
                {fileInfo.columns.length > 5 && (
                  <span className="text-xs text-green-600">+{fileInfo.columns.length - 5} more</span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="p-2 hover:bg-green-100 rounded-lg transition-colors"
          >
            <X size={20} className="text-green-600" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`
        border-2 border-dashed rounded-xl p-8 text-center transition-all
        ${isDragging 
          ? 'border-blue-500 bg-blue-50' 
          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }
        ${isLoading ? 'opacity-50 pointer-events-none' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleFileSelect}
        className="hidden"
        id="file-upload"
        disabled={isLoading}
      />
      
      <label 
        htmlFor="file-upload" 
        className="cursor-pointer flex flex-col items-center"
      >
        <div className={`
          p-4 rounded-full mb-4 transition-colors
          ${isDragging ? 'bg-blue-100' : 'bg-gray-100'}
        `}>
          <Upload 
            size={32} 
            className={isDragging ? 'text-blue-600' : 'text-gray-500'} 
          />
        </div>
        
        <p className="text-lg font-medium text-gray-700">
          {isDragging ? 'Drop your file here' : 'Upload your sales data'}
        </p>
        <p className="text-sm text-gray-500 mt-1">
          Drag and drop or click to browse
        </p>
        <p className="text-xs text-gray-400 mt-2">
          Supports CSV and Excel files (.csv, .xlsx, .xls)
        </p>
      </label>
    </div>
  );
};

// Data format requirements component
export const DataFormatGuide: React.FC = () => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
      <div className="flex items-start gap-3">
        <FileText className="text-blue-600 flex-shrink-0" size={24} />
        <div>
          <h3 className="font-semibold text-blue-800">Expected Data Format</h3>
          <p className="text-sm text-blue-700 mt-1">
            Your data should include the following columns:
          </p>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div className="bg-blue-100 px-3 py-2 rounded">
              <p className="font-medium text-blue-800">Date</p>
              <p className="text-xs text-blue-600">Required</p>
            </div>
            <div className="bg-blue-100 px-3 py-2 rounded">
              <p className="font-medium text-blue-800">Revenue</p>
              <p className="text-xs text-blue-600">Required</p>
            </div>
            <div className="bg-white px-3 py-2 rounded border border-blue-200">
              <p className="font-medium text-blue-800">Product</p>
              <p className="text-xs text-blue-600">Optional</p>
            </div>
            <div className="bg-white px-3 py-2 rounded border border-blue-200">
              <p className="font-medium text-blue-800">Cost</p>
              <p className="text-xs text-blue-600">Optional</p>
            </div>
          </div>
          <p className="text-xs text-blue-600 mt-3">
            Column names are auto-detected. Common variations like "Sales", "Amount", "Order Date" will be recognized.
          </p>
        </div>
      </div>
    </div>
  );
};

// Sample data download button
interface SampleDataButtonProps {
  onGenerate: () => void;
}

export const SampleDataButton: React.FC<SampleDataButtonProps> = ({ onGenerate }) => {
  return (
    <button
      onClick={onGenerate}
      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
    >
      <Download size={18} />
      Try with sample data
    </button>
  );
};

// Error display component
interface ErrorDisplayProps {
  error: string;
  onDismiss: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, onDismiss }) => {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
      <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
      <div className="flex-1">
        <p className="text-red-800 font-medium">Error Processing Data</p>
        <p className="text-sm text-red-600 mt-1">{error}</p>
      </div>
      <button
        onClick={onDismiss}
        className="p-1 hover:bg-red-100 rounded transition-colors"
      >
        <X size={18} className="text-red-600" />
      </button>
    </div>
  );
};
