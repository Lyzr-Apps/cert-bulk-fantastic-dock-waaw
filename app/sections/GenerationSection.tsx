'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

const IconAlertCircle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

interface GenerationSectionProps {
  canGenerate: boolean
  isGenerating: boolean
  generationError: string | null
  onGenerate: () => void
  templateReady: boolean
  dataReady: boolean
  mappingsReady: boolean
}

export default function GenerationSection({
  canGenerate,
  isGenerating,
  generationError,
  onGenerate,
  templateReady,
  dataReady,
  mappingsReady,
}: GenerationSectionProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className={`flex items-center gap-1.5 ${templateReady ? 'text-green-600' : ''}`}>
              <span className={`w-2 h-2 rounded-full ${templateReady ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
              Template
            </span>
            <span className={`flex items-center gap-1.5 ${dataReady ? 'text-green-600' : ''}`}>
              <span className={`w-2 h-2 rounded-full ${dataReady ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
              Data
            </span>
            <span className={`flex items-center gap-1.5 ${mappingsReady ? 'text-green-600' : ''}`}>
              <span className={`w-2 h-2 rounded-full ${mappingsReady ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
              Mappings
            </span>
          </div>

          <Button
            size="lg"
            className="min-w-[240px] text-base"
            disabled={!canGenerate || isGenerating}
            onClick={onGenerate}
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Generating Certificates...
              </span>
            ) : (
              'Generate Certificates'
            )}
          </Button>

          {!canGenerate && !isGenerating && (
            <p className="text-xs text-muted-foreground max-w-sm">
              Complete all steps above to enable generation. Upload a template, add data, and map all placeholders.
            </p>
          )}

          {isGenerating && (
            <p className="text-xs text-muted-foreground">
              This may take a few minutes depending on the number of certificates.
            </p>
          )}

          {generationError && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive w-full max-w-md">
              <IconAlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{generationError}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
