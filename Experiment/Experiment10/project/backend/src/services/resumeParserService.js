const fs = require('fs');
const pdfParse = require('pdf-parse');
const { ApiError } = require('../utils/apiHelpers');

/**
 * Extracts raw text from a PDF file on disk using pdf-parse.
 */
async function extractTextFromPdf(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new ApiError(400, 'Uploaded resume file could not be found on the server.');
  }

  let parsed;
  try {
    const buffer = fs.readFileSync(filePath);
    parsed = await pdfParse(buffer);
  } catch (err) {
    console.error('[PDF Parse Error]', err.message);
    throw new ApiError(400, 'Could not read this PDF file. Please upload a valid, non-corrupted PDF.');
  }

  const text = (parsed.text || '').replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim();

  if (!text || text.length < 20) {
    throw new ApiError(
      400,
      'No readable text was found in this PDF. Please upload a text-based PDF resume (not a scanned image).'
    );
  }

  return text;
}

/**
 * Safely deletes a file from disk if it exists.
 */
function safeDeleteFile(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.warn('[File Cleanup Warning]', err.message);
  }
}

module.exports = { extractTextFromPdf, safeDeleteFile };
