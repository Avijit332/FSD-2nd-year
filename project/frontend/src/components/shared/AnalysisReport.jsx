import { CheckCircle2, AlertCircle, Lightbulb, Sparkles } from 'lucide-react';
import ScoreRing from './ScoreRing';
import { Badge, Card } from '../ui/Display';
import { formatDate } from '../../utils/formatters';

export default function AnalysisReport({ analysis, compact = false }) {
  if (!analysis) return null;

  return (
    <Card className="overflow-hidden">
      {/* Header summary band */}
      <div className={`bg-[#F3F8F6] border-b border-[#DCE7E3] ${compact ? 'p-4' : 'p-6'}`}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="shrink-0 flex justify-center sm:justify-start">
            <ScoreRing score={analysis.matchScore} size={compact ? 88 : 104} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="primary">
                <Sparkles className="h-3 w-3 text-[#167C72]" aria-hidden="true" />
                Gemini Resume Analysis
              </Badge>
              {analysis.modelUsed && (
                <span className="text-[11px] text-[#71817D]">Model: {analysis.modelUsed}</span>
              )}
              {analysis.createdAt && (
                <span className="text-[11px] text-[#71817D]">• {formatDate(analysis.createdAt)}</span>
              )}
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#1F302E]">{analysis.summary}</p>
            {analysis.resumeFileName && (
              <p className="mt-2 text-xs text-[#71817D]">
                Analyzed file:{' '}
                <span className="font-medium text-[#123F3B]">{analysis.resumeFileName}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Skills breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#DCE7E3]">
        <div className="p-5">
          <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#123F3B] mb-3">
            <CheckCircle2 className="h-4 w-4 text-[#167C72]" aria-hidden="true" />
            Matched Skills ({analysis.matchedSkills?.length || 0})
          </h4>
          {analysis.matchedSkills?.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {analysis.matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-2.5 py-1 text-xs font-medium text-[#123F3B]"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#71817D]">No direct skill matches were highlighted in the text.</p>
          )}
        </div>

        <div className="p-5">
          <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#1F302E] mb-3">
            <AlertCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
            Missing or Weak Skills ({analysis.missingSkills?.length || 0})
          </h4>
          {analysis.missingSkills?.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {analysis.missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-800"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#71817D]">No major skill gaps identified for this posting.</p>
          )}
        </div>
      </div>

      {/* Strengths & suggestions */}
      {!compact && (analysis.strengths?.length > 0 || analysis.suggestions?.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[#DCE7E3] divide-y md:divide-y-0 md:divide-x divide-[#DCE7E3]">
          {analysis.strengths?.length > 0 && (
            <div className="p-5">
              <h4 className="text-[13px] font-semibold text-[#123F3B] mb-2.5">Key Strengths</h4>
              <ul className="space-y-1.5 text-[13px] text-[#485A56] list-disc pl-4 leading-relaxed">
                {analysis.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.suggestions?.length > 0 && (
            <div className="p-5">
              <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#123F3B] mb-2.5">
                <Lightbulb className="h-4 w-4 text-[#167C72]" aria-hidden="true" />
                Actionable Improvements
              </h4>
              <ul className="space-y-1.5 text-[13px] text-[#485A56] list-disc pl-4 leading-relaxed">
                {analysis.suggestions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="border-t border-[#DCE7E3] bg-[#F8FAF9] px-5 py-2.5">
        <p className="text-[11px] text-[#71817D]">
          Advisory insight only — CogniPlace never automatically rejects candidates based on AI matching scores.
        </p>
      </div>
    </Card>
  );
}
