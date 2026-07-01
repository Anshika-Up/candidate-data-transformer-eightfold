/**
 * Purpose: Normalizes arrays of skills.
 * Inputs: Array of raw skills.
 * Outputs: Deduplicated array of standardized skills.
 * Dependencies: None.
 * Why this module exists: Resolves synonyms (ReactJS -> React) to ensure unified skill matching.
 */

export function normalizeSkills(skillsArray) {
    if (!Array.isArray(skillsArray)) return [];

    const aliases = {
        'reactjs': 'React',
        'react.js': 'React',
        'react': 'React',
        'node.js': 'Node.js',
        'nodejs': 'Node.js',
        'javascript': 'JavaScript',
        'js': 'JavaScript'
    };

    return [...new Set(skillsArray.map(skill => {
        if (typeof skill !== 'string') return null;
        const lower = skill.toLowerCase().trim();
        return aliases[lower] || skill.trim(); // Map to alias or keep original capitalized
    }).filter(Boolean))];
}
