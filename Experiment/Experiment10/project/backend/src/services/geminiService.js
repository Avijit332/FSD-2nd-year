const { GoogleGenerativeAI } = require('@google/generative-ai');
const { ApiError } = require('../utils/apiHelpers');

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .slice(0, 20);
}

/**
 * Safely extracts JSON from a Gemini text response (handles optional markdown code fences).
 */
function parseGeminiJson(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Gemini returned an empty response.');
  }

  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  }

  const parsed = JSON.parse(cleaned);
  return parsed;
}

/**
 * Analyzes a student's resume text against a job description using the Google Gemini API.
 * Never returns dummy/fabricated scores when the API key is missing or a call fails.
 */
async function analyzeResumeAgainstJob({ resumeText, job }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const modelName = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();

  if (!apiKey) {
    throw new ApiError(
      503,
      'Google Gemini API is not configured. Add a valid GEMINI_API_KEY to backend/.env and restart the backend server to enable AI resume analysis.'
    );
  }

  if (!resumeText || resumeText.trim().length < 20) {
    throw new ApiError(400, 'Resume text is empty or too short for AI analysis. Please upload a text-based PDF resume.');
  }

  const truncatedResume = resumeText.slice(0, 12000);
  const jobSkills = (job.requiredSkills || []).join(', ') || 'Not specified';
  const companyName = job.company?.companyName || 'Campus Recruiter';

  const prompt = `You are a careful, fair campus placement resume analyst.
Compare the candidate's resume text against the job/internship description below.
Provide an objective skill-and-experience match analysis to help both the student improve and the recruiter review (never recommend automatic rejection).

Return ONLY a valid JSON object matching this exact structure:
{
  "matchScore": <integer between 0 and 100>,
  "summary": "<2-3 concise, constructive sentences explaining the overall fit>",
  "matchedSkills": ["<skill clearly evidenced in resume>"],
  "missingSkills": ["<required or strongly relevant skill missing or weakly evidenced>"],
  "strengths": ["<specific strength from resume relevant to this role>"],
  "suggestions": ["<specific actionable improvement the student can make>"]
}

JOB DETAILS:
- Title: ${job.title}
- Company: ${companyName}
- Type: ${job.type}
- Work Mode: ${job.workMode}
- Required Skills: ${jobSkills}
- Description:
${job.description.slice(0, 5000)}

CANDIDATE RESUME TEXT:
${truncatedResume}`;

  let rawText;
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent(prompt);
    const response = await result.response;
    rawText = response.text();
  } catch (err) {
    console.error('[Gemini API Error]', err.message);
    const msg = String(err.message || '').toLowerCase();
    if (msg.includes('api key') || msg.includes('api_key_invalid') || msg.includes('403')) {
      throw new ApiError(502, 'Gemini API rejected the API key. Please check GEMINI_API_KEY in backend/.env.');
    }
    if (msg.includes('quota') || msg.includes('429') || msg.includes('rate limit')) {
      throw new ApiError(503, 'Gemini API rate limit or quota exceeded. Please try again shortly.');
    }
    throw new ApiError(502, `Gemini AI analysis failed: ${err.message || 'Unknown external API error'}`);
  }

  let parsed;
  try {
    parsed = parseGeminiJson(rawText);
  } catch (err) {
    console.error('[Gemini JSON Parse Error]', err.message, rawText);
    throw new ApiError(502, 'Gemini returned an unreadable analysis format. Please try again.');
  }

  const numericScore = Number(parsed.matchScore);
  if (Number.isNaN(numericScore)) {
    throw new ApiError(502, 'Gemini did not return a valid numeric match score. Please try again.');
  }

  const matchScore = Math.max(0, Math.min(100, Math.round(numericScore)));
  const summary = String(parsed.summary || '').trim() || 'Analysis completed based on the resume and job description.';

  return {
    matchScore,
    summary,
    matchedSkills: normalizeStringArray(parsed.matchedSkills),
    missingSkills: normalizeStringArray(parsed.missingSkills),
    strengths: normalizeStringArray(parsed.strengths),
    suggestions: normalizeStringArray(parsed.suggestions),
    modelUsed: modelName,
  };
}

module.exports = { analyzeResumeAgainstJob };
