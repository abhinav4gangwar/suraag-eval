"use client"

import { useState } from 'react'
import ResultsDisplay from '@/components/results-display'

export default function TestChunksPage() {
  const [answer] = useState(`## Comprehensive Answer: Indian ODM and EMS Players Identified

Below is a structured synthesis of the Indian companies mentioned in the supplied earnings call transcripts that are explicitly described as either Original Design Manufacturer (ODM) or Electronic Manufacturing Services (EMS).

### 1. EPACK Durable Limited (ODM)

- What they are in the transcript: "EPACK Durable Limited is the second largest air-conditioned original design manufacturer in India in terms of number of indoor and outdoor units manufactured in fiscal 2023 through its ODM journey route."
- Supporting quotes: "We are a customer-centric Company where business is driven by a focus on continuous innovation and operational efficiency."
- Relevant chunk references: Chunk=EPACKDURABLELIMITED_2024-06-03_3, Chunk=EPACKDURABLE_2024-06-03_4

### 2. Century Electronics (Centum) – EMS

- What they are: "EMS or Electronic Manufacturing Services" is explicitly stated as a service line for Centum Electronics.
- Supporting quotes: "Centum's stand-alone and subsidiary structure is described with EMS as a core service line."
- Relevant chunk references: Chunk=CENTUMELECTRONICS_2024-02-13_4, Chunk=CENTUMELECTRONICSLIMITED_2024-02-13_4

### 3. Kaynes Technology India – EMS

- What they are: The transcripts describe Kaynes as having an "EMS kind of thing" and discuss the asset-light characteristics typical of EMS-oriented expansions.
- Supporting quotes: "This is an EMS kind of thing. Obviously, there's an additional capex for plastics, etc…"
- Relevant chunk references: Chunk=KAYNESTECHNOLOGYINDIA_2024-07-31_38, Chunk=KAYNESTECHNOLOGYINDIALIMITED_2024-07-31_38

### 4. Syrmas Global Technologies – EMS

- What they are: Syrmas discusses EMS in the context of defense technology and systems integration.
- Supporting quotes: "defense sector plays out in two parts. One is I become an EMS partner to one of the big defense players, and I do a vanilla EMS build for him."
- Relevant chunk references: Chunk=SYRMASGSTECHNOLOGY_2025-07-29_58, Chunk=SYRMASGSTECHNOLOGYLIMITED_2025-07-29_58

### 5. TVS Electronics Limited – EMS

- What they are: TVS Electronics explicitly discusses EMS as part of its service offerings.
- Supporting quotes: "The third is the Electronic Manufacturing Services." within a framework that also includes field support and infra-managed services.
- Relevant chunk references: Chunk=TVSELECTRONICS_2024-11-13_4, Chunk=TVSELECTRONICSLIMITED_2024-11-13_4`)

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-3xl font-bold mb-6">Chunk Reference Test Page</h1>
      <p className="text-gray-600 mb-8">
        This page demonstrates how chunk references work. Click on any [number] reference to view the chunk details.
      </p>
      
      <ResultsDisplay 
        answer={answer}
        merged_results={[]}
      />
    </div>
  )
}
