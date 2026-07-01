# Candidate Data Transformer

A production-quality data pipeline designed to ingest, extract, normalize, merge, and project candidate data from heterogeneous sources (structured CSVs, unstructured TXT/PDFs) into a unified, strict JSON schema.

## Demo Video
- **Link**: `[INSERT DEMO VIDEO LINK HERE]`

## Architecture & Features
- **Clean Architecture Pipeline**: Follows a strict `Detect -> Extract -> Normalize -> Merge -> Confidence -> Project -> Validate` flow.
- **$O(N \log N)$ Deduplication**: Complex arrays are deterministically hashed for fast, collision-free deduplication.
- **Probabilistic Conflict Resolution**: A Confidence Engine resolves scalar data conflicts deterministically (e.g., Resume > CSV), with tie-breakers using alphabetical fallback.
- **Zero-Code Configuration**: Output schema shapes, field renaming, missing-value policies, and confidence toggles are all controlled dynamically via JSON configuration without changing code.
- **Zod Validation**: Final outputs are rigidly validated against a target canonical schema; malformed fields are safely stripped instead of crashing the pipeline.

## Installation

```bash
npm install
```

## Usage (Exact Run Steps)

You can run the pipeline by pointing it to your data sources and a configuration file via the CLI.

### 1. Run with the Default Configuration
This emits the default canonical JSON schema (including nested location mappings, full confidence objects for skills, and deep provenance auditing).

```bash
node src/index.js --csv input/candidates.csv --resume input/resume.txt --config config/default.config.json
```

### 2. Run with the Custom Configuration
This demonstrates dynamic projection logic (omitting fields that are null/empty, renaming keys like `candidateId` to `id`, and completely hiding confidence/provenance metrics).

```bash
node src/index.js --csv input/candidates.csv --resume input/resume.txt --config config/custom.config.json
```

## Produced Output
By default, the transformer writes the final canonical profiles to `output/candidate-profile.json`.

Sample generated output for a merged candidate:
```json
[
  {
    "candidate_id": "C001",
    "full_name": "John Doe",
    "emails": [
      "john.doe@example.com"
    ],
    "phones": [
      "+911234567890"
    ],
    "location": {
      "country": "US"
    },
    "skills": [
      {
        "name": "React",
        "confidence": 0.85,
        "sources": ["csv"]
      }
    ],
    "overallConfidence": 0.85,
    "provenance": [
      {
        "field": "fullName",
        "value": "John Doe",
        "source": "csv",
        "method": "conflict-resolution",
        "confidence": 0.85
      }
    ]
  }
]
```

## Running Tests
The project includes a comprehensive suite of unit tests written in Jest, verifying the core algorithms (Confidence Engine, Conflict Resolver, Config Projector, Normalizers, and Schema Validator).

```bash
npm test
```

## Assumptions & Descoped Items

### Assumptions
1. **Match Priorities**: We assume a rigid hierarchy for identity matching: `Email > Phone > Name`.
2. **Deterministic Hashes**: We assume that alphabetizing object keys before JSON stringification is sufficient for deep deduplication hashing.
3. **Data Sources**: For the unstructured source, we assume `.txt` as a reliable fallback over `.pdf` due to native filesystem `pdf-parse` limitations/flakiness on mocked documents.

### Deliberately Descoped (Under Time Pressure)
1. **Advanced NLP (NER)**: True unstructured resume parsing using Spacy or OpenAI APIs was descoped in favor of naive regex to maintain a lightweight, offline pipeline.
2. **Distributed Queueing**: Processing candidates via Kafka/RabbitMQ for massive scale was descoped for a localized synchronous iteration.
3. **Database Persistence**: Writing outputs to Postgres/MongoDB was descoped in favor of writing directly to the filesystem JSON.