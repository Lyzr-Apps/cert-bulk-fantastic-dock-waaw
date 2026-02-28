'use client'

import React from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const IconCheck = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const IconX = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconDownload = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
)

const IconAlertTriangle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const IconFile = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <polyline points="13 2 13 9 20 9" />
  </svg>
)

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

interface ResultsSectionProps {
  summary: SummaryData | null
  message: string
  errorLog: ErrorLogEntry[]
  certificates: CertificateEntry[]
  artifactFiles: ArtifactFileEntry[]
}

export default function ResultsSection({
  summary,
  message,
  errorLog,
  certificates,
  artifactFiles,
}: ResultsSectionProps) {
  const totalCount = summary?.total_count ?? 0
  const successCount = summary?.success_count ?? 0
  const errorCount = summary?.error_count ?? 0
  const successRate = totalCount > 0 ? Math.round((successCount / totalCount) * 100) : 0

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Generation Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {message && (
            <p className="text-sm text-muted-foreground">{message}</p>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg border border-border text-center">
              <p className="text-2xl font-bold text-foreground">{totalCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Total</p>
            </div>
            <div className="p-4 bg-green-500/5 rounded-lg border border-green-500/20 text-center">
              <p className="text-2xl font-bold text-green-600">{successCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Successful</p>
            </div>
            <div className="p-4 bg-red-500/5 rounded-lg border border-red-500/20 text-center">
              <p className="text-2xl font-bold text-red-500">{errorCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Failed</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Success Rate</span>
              <span>{successRate}%</span>
            </div>
            <Progress value={successRate} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {Array.isArray(errorLog) && errorLog.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconAlertTriangle className="w-4 h-4 text-amber-500" />
              Error Log ({errorLog.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[200px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Row</TableHead>
                    <TableHead>Reason</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {errorLog.map((entry, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-mono text-sm">{entry?.row ?? '-'}</TableCell>
                      <TableCell className="text-sm">{entry?.reason ?? 'Unknown error'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {Array.isArray(certificates) && certificates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconFile className="w-4 h-4 text-primary" />
              Generated Certificates ({certificates.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[250px]">
              <div className="space-y-2">
                {certificates.map((cert, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-muted/30 rounded-md border border-border">
                    <div className="flex items-center gap-2 min-w-0">
                      <IconFile className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <span className="text-sm truncate">{cert?.filename ?? `Certificate ${i + 1}`}</span>
                    </div>
                    <Badge
                      variant={cert?.status === 'success' ? 'default' : 'destructive'}
                      className="text-xs flex-shrink-0"
                    >
                      {cert?.status === 'success' ? (
                        <span className="flex items-center gap-1"><IconCheck className="w-3 h-3" /> Success</span>
                      ) : (
                        <span className="flex items-center gap-1"><IconX className="w-3 h-3" /> {cert?.status ?? 'Unknown'}</span>
                      )}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {Array.isArray(artifactFiles) && artifactFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <IconDownload className="w-4 h-4 text-primary" />
              Download Files
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {artifactFiles.map((file, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-md border border-border">
                <div className="flex items-center gap-2 min-w-0">
                  <IconFile className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="text-sm truncate">{file?.name ?? `File ${i + 1}`}</span>
                  {file?.format_type && (
                    <Badge variant="secondary" className="text-xs">{file.format_type}</Badge>
                  )}
                </div>
                {file?.file_url && (
                  <a
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                  >
                    <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                      <IconDownload className="w-3.5 h-3.5" />
                      Download
                    </Button>
                  </a>
                )}
              </div>
            ))}
            <Separator />
            {artifactFiles[0]?.file_url && (
              <div className="text-center">
                <a
                  href={artifactFiles[0].file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                >
                  <Button className="flex items-center gap-2">
                    <IconDownload className="w-4 h-4" />
                    {artifactFiles.length > 1 ? 'Download All' : 'Download ZIP'}
                  </Button>
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
