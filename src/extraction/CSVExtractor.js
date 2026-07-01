/**
 * Purpose: Extracts Candidate from raw CSV rows.
 * Inputs: Raw CSV row.
 * Outputs: Candidate object.
 * Dependencies: Candidate model.
 * Why this module exists: Encapsulates mapping logic for CSV.
 */
import { Candidate } from '../models/Candidate.js';

export class CSVExtractor {
    extract(rawRows) {
        if (!Array.isArray(rawRows)) {
            return [];
        }

        return rawRows.map(row => {
            const data = {};
            
            if (row['candidateId'] || row['id']) data.candidateId = (row['candidateId'] || row['id']).trim();
            if (row['Full Name'] || row['name'] || row['fullName']) data.fullName = (row['Full Name'] || row['name'] || row['fullName']).trim();
            if (row['Email'] || row['email'] || row['emails']) data.emails = [(row['Email'] || row['email'] || row['emails']).trim()];
            if (row['Phone Number'] || row['phone'] || row['phones']) data.phones = [(row['Phone Number'] || row['phone'] || row['phones']).trim()];
            if (row['Location'] || row['location']) data.location = (row['Location'] || row['location']).trim();
            
            // Split skills if provided as a comma-separated string
            const skillsRaw = row['Skills'] || row['skills'];
            if (skillsRaw) {
                data.skills = skillsRaw.split(',').map(s => s.trim()).filter(s => s.length > 0);
            }

            if (row['Headline'] || row['headline']) data.headline = (row['Headline'] || row['headline']).trim();
            if (row['Years Experience'] || row['yearsExperience']) data.yearsExperience = parseInt(row['Years Experience'] || row['yearsExperience'], 10) || null;

            return new Candidate(data);
        });
    }
}