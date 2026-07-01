# Technical Design Document: Candidate Data Transformer

## 1. Pipeline Architecture
The system employs a Clean Architecture pipeline structured as a series of stateless, decoupled transformations:
1. **Ingestion (`Reader`)**: Reads raw source files (CSV, TXT, PDF). Bounded by isolated `try/catch` to gracefully skip corrupted files.
2. **Extraction (`Extractor`)**: Maps unstructured/structured formats into a unified `Candidate` domain model and tags the data `_source`.
3. **Normalization (`Normalizer`)**: Standardizes formats (e.g., E.164 phones, lowercase emails, Title Case countries).
4. **Identity Matching (`Matcher`)**: Uses a strict hierarchical intersection ($O(1)$ Set lookups) on Email -> Phone -> Name to group identical candidates across sources.
5. **Merging & Conflict Resolution (`Merger` & `Resolver`)**: Fuses grouped candidates. Deduplicates arrays using deterministic object hashing ($O(N \log N)$). Resolves scalar conflicts using a deterministic probabilistic confidence engine.
6. **Projection (`Projector`)**: Applies runtime JSON configuration to dynamically rename keys, toggle visibility, and handle missing values.
7. **Validation (`Validator`)**: Enforces strict schema conformity using `Zod` before disk I/O, safely stripping invalid fields instead of crashing.

## 2. Canonical Output Schema & Normalization
**Schema Definition**:
```json
{
  "candidate_id": "C001",
  "full_name": "John Doe",
  "emails": ["john.doe@example.com"],
  "phones": ["+911234567890"],
  "location": { "country": "US" },
  "skills": [{ "name": "React", "confidence": 0.85, "sources": ["csv"] }],
  "overallConfidence": 0.85,
  "provenance": [...]
}
```
**Normalization Formats**:
- **Phones**: E.164 standard (enforced via regex `^\+?[1-9]\d{1,14}$`).
- **Emails**: Trimmed, lowercase.
- **Skills**: Canonicalized to Title Case, stripped of special characters.
- **Country/Location**: Standardized ISO/Country names.

## 3. Merge Policy & Confidence Assignment
- **Array Deduplication**: Non-conflicting array elements (emails, phones) are unioned. Complex objects (education, experience) are deeply hashed (alphabetically sorted keys) to guarantee $O(N \log N)$ idempotent deduplication.
- **Scalar Conflict Resolution**: In the event of mismatched values (e.g., different `yearsExperience`), the `ConflictResolver` queries the `ConfidenceEngine`.
- **Confidence Engine**: Confidence is probabilistically calculated:
  - Base Score: Configured per source (e.g., Resume = `0.95`, CSV = `0.85`).
  - Agreement Bonus: `+0.05` if multiple sources yield the exact same value.
  - Ambiguity Penalty: `-0.20` if extraction regex flags the data as potentially malformed.
  - *Tie-Breaker*: If confidence is identical, the system falls back to alphabetical string comparison to guarantee determinism.

## 4. Runtime Configuration & Projection
A strict `Zod` configuration schema validates `config.json` at boot time to prevent downstream crashes. The `ConfigProjector` acts as an independent mapping layer:
- Dynamically remaps dot-notation paths (e.g., `location` -> `location.country`).
- Triggers missing value policies (`null`, `omit`, `empty`).
- Toggles audit trails (`showConfidence`, `showProvenance`).

## 5. Edge Cases & Scope
**Edge Cases Handled**:
1. **Corrupted Ingestion**: Wrapped individual file parsers in isolated error boundaries so a bad PDF does not crash the entire orchestration loop.
2. **Unordered Deep Objects**: Resolved deduplication failures on nested objects by implementing deterministic hashing that sorts keys prior to hashing.
3. **Identical Confidence Ties**: Addressed infinite loops or race conditions by enforcing a deterministic string fallback comparison.
4. **Validation Stripping**: Rather than crashing the pipeline when a specific field fails validation, Zod safely strips the field, maintaining data integrity for the remaining payload.

**Omitted Under Time Pressure**:
- Advanced NLP Entity Recognition (NER) for unstructured resume parsing (currently utilizing naive regex).
- Database persistence layer (Outputting directly to JSON instead).
- Asynchronous distributed queuing (Kafka/RabbitMQ) for multi-node ingestion scale.
