'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import type { AIAgentResponse, ArtifactFile } from '@/lib/aiAgent'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

import HeaderSection from './sections/HeaderSection'
import TemplateUploadSection from './sections/TemplateUploadSection'
import DataUploadSection from './sections/DataUploadSection'
import PlaceholderMappingSection from './sections/PlaceholderMappingSection'
import GenerationSection from './sections/GenerationSection'
import ResultsSection from './sections/ResultsSection'

// --- Constants ---
const AGENT_ID = '69a27a5b96ed232cfb0c7c4e'
const AGENT_NAME = 'Certificate Generator Agent'

// --- Types ---
interface UploadedFileInfo {
  name: string
  size: number
  type: string
}

interface SummaryData {
  success_count?: number
  error_count?: number
  total_count?: number
}

interface ErrorLogEntry {
  row?: number
  reason?: string
}

interface CertificateEntry {
  filename?: string
  status?: string
}

interface ArtifactFileEntry {
  file_url?: string
  name?: string
  format_type?: string
}

// --- Sample Data ---
const SAMPLE_PLACEHOLDERS = ['name', 'course', 'date', 'instructor']
const SAMPLE_COLUMNS = ['Full Name', 'Course Title', 'Completion Date', 'Instructor Name']
const SAMPLE_MAPPINGS: Record<string, string> = {
  name: 'Full Name',
  course: 'Course Title',
  date: 'Completion Date',
  instructor: 'Instructor Name',
}
const SAMPLE_RESULT: {
  summary: SummaryData
  message: string
  errorLog: ErrorLogEntry[]
  certificates: CertificateEntry[]
  artifactFiles: ArtifactFileEntry[]
} = {
  summary: { success_count: 48, error_count: 2, total_count: 50 },
  message: 'Bulk certificate generation completed. 48 certificates generated successfully, 2 failed.',
  errorLog: [
    { row: 12, reason: 'Missing required field: name' },
    { row: 37, reason: 'Invalid date format in column Completion Date' },
  ],
  certificates: [
    { filename: 'cert_Alice_Johnson.pdf', status: 'success' },
    { filename: 'cert_Bob_Smith.pdf', status: 'success' },
    { filename: 'cert_Carol_Williams.pdf', status: 'success' },
    { filename: 'cert_Row12.pdf', status: 'failed' },
    { filename: 'cert_David_Brown.pdf', status: 'success' },
  ],
  artifactFiles: [
    { file_url: '#', name: 'certificates_batch.zip', format_type: 'zip' },
  ],
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Helper: parse CSV headers ---
function parseCSVHeaders(text: string): string[] {
  const firstLine = text.split('\n')[0]
  if (!firstLine) return []
  return firstLine
    .split(',')
    .map((h) => h.trim().replace(/^["']|["']$/g, ''))
    .filter((h) => h.length > 0)
}

// --- Helper: parse placeholder string ---
function parsePlaceholders(input: string): string[] {
  return input
    .split(',')
    .map((p) => p.trim().replace(/^\{\{|\}\}$/g, '').trim())
    .filter((p) => p.length > 0)
}

// --- Main Page ---
export default function Page() {
  // Sample toggle
  const [sampleMode, setSampleMode] = useState(false)

  // Template state
  const [templateFile, setTemplateFile] = useState<UploadedFileInfo | null>(null)
  const [templateAssetIds, setTemplateAssetIds] = useState<string[]>([])
  const [placeholderInput, setPlaceholderInput] = useState('')
  const [placeholders, setPlaceholders] = useState<string[]>([])
  const [templateUploading, setTemplateUploading] = useState(false)
  const [templateError, setTemplateError] = useState<string | null>(null)

  // Data state
  const [dataMode, setDataMode] = useState<'file' | 'sheets'>('file')
  const [dataFile, setDataFile] = useState<UploadedFileInfo | null>(null)
  const [dataAssetIds, setDataAssetIds] = useState<string[]>([])
  const [columnHeaders, setColumnHeaders] = useState<string[]>([])
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState('')
  const [sheetsColumnInput, setSheetsColumnInput] = useState('')
  const [dataUploading, setDataUploading] = useState(false)
  const [dataError, setDataError] = useState<string | null>(null)

  // Mapping state
  const [mappings, setMappings] = useState<Record<string, string>>({})

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [generationResult, setGenerationResult] = useState<{
    summary: SummaryData | null
    message: string
    errorLog: ErrorLogEntry[]
    certificates: CertificateEntry[]
    artifactFiles: ArtifactFileEntry[]
  } | null>(null)

  // Agent status
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // --- Sample mode toggle ---
  const handleSampleModeChange = useCallback((val: boolean) => {
    setSampleMode(val)
    if (val) {
      setTemplateFile({ name: 'certificate_template.pdf', size: 245760, type: 'application/pdf' })
      setTemplateAssetIds(['sample-asset-template'])
      setPlaceholderInput('{{name}}, {{course}}, {{date}}, {{instructor}}')
      setPlaceholders(SAMPLE_PLACEHOLDERS)
      setDataFile({ name: 'participants_list.csv', size: 32768, type: 'text/csv' })
      setDataAssetIds(['sample-asset-data'])
      setColumnHeaders(SAMPLE_COLUMNS)
      setMappings(SAMPLE_MAPPINGS)
      setGenerationResult(SAMPLE_RESULT)
      setGenerationError(null)
    } else {
      setTemplateFile(null)
      setTemplateAssetIds([])
      setPlaceholderInput('')
      setPlaceholders([])
      setDataFile(null)
      setDataAssetIds([])
      setColumnHeaders([])
      setGoogleSheetsUrl('')
      setSheetsColumnInput('')
      setMappings({})
      setGenerationResult(null)
      setGenerationError(null)
    }
  }, [])

  // --- Template upload ---
  const handleUploadTemplate = useCallback(async (file: File) => {
    setTemplateUploading(true)
    setTemplateError(null)
    try {
      const result = await uploadFiles(file)
      if (result.success && result.asset_ids.length > 0) {
        setTemplateFile({ name: file.name, size: file.size, type: file.type })
        setTemplateAssetIds(result.asset_ids)
      } else {
        setTemplateError(result.error || result.message || 'Upload failed')
      }
    } catch {
      setTemplateError('An unexpected error occurred during upload')
    }
    setTemplateUploading(false)
  }, [])

  const handleRemoveTemplate = useCallback(() => {
    setTemplateFile(null)
    setTemplateAssetIds([])
  }, [])

  const handleParsePlaceholders = useCallback(() => {
    const parsed = parsePlaceholders(placeholderInput)
    setPlaceholders(parsed)
    // Reset mappings for new placeholders
    const newMappings: Record<string, string> = {}
    parsed.forEach((p) => {
      if (mappings[p]) newMappings[p] = mappings[p]
    })
    setMappings(newMappings)
  }, [placeholderInput, mappings])

  // --- Data upload ---
  const handleUploadData = useCallback(async (file: File) => {
    setDataUploading(true)
    setDataError(null)
    try {
      // Parse CSV headers client-side
      if (file.name.endsWith('.csv')) {
        const text = await file.text()
        const headers = parseCSVHeaders(text)
        if (headers.length > 0) setColumnHeaders(headers)
      }

      const result = await uploadFiles(file)
      if (result.success && result.asset_ids.length > 0) {
        setDataFile({ name: file.name, size: file.size, type: file.type })
        setDataAssetIds(result.asset_ids)
      } else {
        setDataError(result.error || result.message || 'Upload failed')
      }
    } catch {
      setDataError('An unexpected error occurred during upload')
    }
    setDataUploading(false)
  }, [])

  const handleRemoveData = useCallback(() => {
    setDataFile(null)
    setDataAssetIds([])
    setColumnHeaders([])
  }, [])

  const handleParseSheetsColumns = useCallback(() => {
    const parsed = sheetsColumnInput
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
    setColumnHeaders(parsed)
  }, [sheetsColumnInput])

  // --- Mapping ---
  const handleMappingChange = useCallback((placeholder: string, column: string) => {
    setMappings((prev) => ({ ...prev, [placeholder]: column }))
  }, [])

  // --- Readiness checks ---
  const templateReady = templateAssetIds.length > 0 && placeholders.length > 0
  const dataReady = (dataMode === 'file' && dataAssetIds.length > 0) || (dataMode === 'sheets' && googleSheetsUrl.trim().length > 0)
  const mappingsReady = placeholders.length > 0 && columnHeaders.length > 0 && placeholders.every((p) => !!mappings[p])
  const canGenerate = templateReady && dataReady && mappingsReady

  // --- Generate ---
  const handleGenerate = useCallback(async () => {
    if (!canGenerate) return
    setIsGenerating(true)
    setGenerationError(null)
    setGenerationResult(null)
    setActiveAgentId(AGENT_ID)

    const mappingsJson = JSON.stringify(mappings)
    const dataSource = dataMode === 'file'
      ? `Data source: ${dataFile?.name ?? 'uploaded file'}`
      : `Data source: Google Sheets URL: ${googleSheetsUrl}`

    const message = `Generate bulk certificates with the following configuration:
Template: ${templateFile?.name ?? 'uploaded template'}
${dataSource}
Placeholder mappings: ${mappingsJson}
Total placeholders: ${placeholders.length}
Columns: ${columnHeaders.join(', ')}`

    const allAssetIds = [...templateAssetIds, ...dataAssetIds]

    try {
      const result: AIAgentResponse = await callAIAgent(message, AGENT_ID, {
        assets: allAssetIds.length > 0 ? allAssetIds : undefined,
      })

      setActiveAgentId(null)

      if (result.success) {
        const data = result?.response?.result
        const summary: SummaryData = {
          success_count: data?.summary?.success_count,
          error_count: data?.summary?.error_count,
          total_count: data?.summary?.total_count,
        }
        const errorLog: ErrorLogEntry[] = Array.isArray(data?.error_log) ? data.error_log : []
        const certificates: CertificateEntry[] = Array.isArray(data?.certificates) ? data.certificates : []
        const msg = typeof data?.message === 'string' ? data.message : ''
        const artifactFiles: ArtifactFileEntry[] = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs!.artifact_files
          : []

        setGenerationResult({
          summary,
          message: msg,
          errorLog,
          certificates,
          artifactFiles,
        })
      } else {
        setGenerationError(result?.error ?? result?.response?.message ?? 'Generation failed. Please try again.')
      }
    } catch {
      setGenerationError('An unexpected error occurred during generation.')
      setActiveAgentId(null)
    }
    setIsGenerating(false)
  }, [canGenerate, mappings, dataMode, dataFile, googleSheetsUrl, templateFile, placeholders, columnHeaders, templateAssetIds, dataAssetIds])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <HeaderSection sampleMode={sampleMode} onSampleModeChange={handleSampleModeChange} />

        <main className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TemplateUploadSection
              templateFile={templateFile}
              templateAssetIds={templateAssetIds}
              placeholderInput={placeholderInput}
              placeholders={placeholders}
              isUploading={templateUploading}
              uploadError={templateError}
              onUploadTemplate={handleUploadTemplate}
              onRemoveTemplate={handleRemoveTemplate}
              onPlaceholderInputChange={setPlaceholderInput}
              onParsePlaceholders={handleParsePlaceholders}
            />

            <DataUploadSection
              dataMode={dataMode}
              dataFile={dataFile}
              dataAssetIds={dataAssetIds}
              columnHeaders={columnHeaders}
              googleSheetsUrl={googleSheetsUrl}
              sheetsColumnInput={sheetsColumnInput}
              isUploading={dataUploading}
              uploadError={dataError}
              onDataModeChange={setDataMode}
              onUploadData={handleUploadData}
              onRemoveData={handleRemoveData}
              onGoogleSheetsUrlChange={setGoogleSheetsUrl}
              onSheetsColumnInputChange={setSheetsColumnInput}
              onParseSheetsColumns={handleParseSheetsColumns}
            />
          </div>

          <PlaceholderMappingSection
            placeholders={placeholders}
            columnHeaders={columnHeaders}
            mappings={mappings}
            onMappingChange={handleMappingChange}
          />

          <GenerationSection
            canGenerate={canGenerate}
            isGenerating={isGenerating}
            generationError={generationError}
            onGenerate={handleGenerate}
            templateReady={templateReady}
            dataReady={dataReady}
            mappingsReady={mappingsReady}
          />

          {generationResult && (
            <ResultsSection
              summary={generationResult.summary}
              message={generationResult.message}
              errorLog={generationResult.errorLog}
              certificates={generationResult.certificates}
              artifactFiles={generationResult.artifactFiles}
            />
          )}

          <Separator />

          {/* Agent Status */}
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${activeAgentId ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                  <div>
                    <p className="text-sm font-medium text-foreground">{AGENT_NAME}</p>
                    <p className="text-xs text-muted-foreground">Bulk certificate generation with template mapping</p>
                  </div>
                </div>
                <Badge variant={activeAgentId ? 'default' : 'secondary'} className="text-xs">
                  {activeAgentId ? 'Processing' : 'Ready'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </ErrorBoundary>
  )
}
