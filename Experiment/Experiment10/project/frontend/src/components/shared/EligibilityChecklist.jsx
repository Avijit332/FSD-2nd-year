import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge, Card } from '../ui/Display';

export default function EligibilityChecklist({ eligibilityResult }) {
  if (!eligibilityResult?.checks?.length) return null;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#DCE7E3] bg-[#F3F8F6]">
        <h3 className="text-[13px] font-semibold text-[#123F3B]">Eligibility Criteria</h3>
        <Badge variant={eligibilityResult.isEligible ? 'success' : 'danger'}>
          {eligibilityResult.isEligible ? 'Eligible' : 'Not Eligible'}
        </Badge>
      </div>

      <ul className="divide-y divide-[#E9F0ED]">
        {eligibilityResult.checks.map((check) => (
          <li key={check.key} className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs">
            <div className="flex items-start gap-2 min-w-0">
              {check.passed ? (
                <CheckCircle2 className="h-4 w-4 text-[#167C72] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="font-medium text-[#1F302E]">{check.label}</p>
                <p className="text-[#71817D]">Req: {check.required}</p>
              </div>
            </div>
            <span
              className={`font-medium shrink-0 tabular-nums ${
                check.passed ? 'text-[#123F3B]' : 'text-rose-700'
              }`}
            >
              {check.actual}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
