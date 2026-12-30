import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '../ui/Button';

export default function SkillEditor({
  label = 'Skills',
  value = [],
  onChange,
  placeholder = 'e.g., React, Node.js, SQL',
}) {
  const [input, setInput] = useState('');

  const addSkill = () => {
    const items = input
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;

    const existingLower = new Set(value.map((s) => s.toLowerCase()));
    const merged = [...value];
    for (const item of items) {
      if (!existingLower.has(item.toLowerCase())) {
        existingLower.add(item.toLowerCase());
        merged.push(item);
      }
    }
    onChange(merged);
    setInput('');
  };

  const removeSkill = (skillToRemove) => {
    onChange(value.filter((s) => s !== skillToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[13px] font-medium text-[#1F302E]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-[#DCE7E3] bg-white px-3.5 py-2 text-sm text-[#1F302E] placeholder:text-[#8A9995] hover:border-[#C0D4CD] focus:border-[#167C72] focus:outline-none focus:ring-2 focus:ring-[#167C72]/15"
        />
        <Button type="button" variant="secondary" onClick={addSkill}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </Button>
      </div>
      <p className="text-xs text-[#71817D]">
        Enter one skill or comma-separated skills, then press Enter or click Add.
      </p>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {value.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 rounded-md bg-[#E8F2EF] border border-[#CFE1DA] px-2.5 py-1 text-xs font-medium text-[#123F3B]"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="rounded p-0.5 text-[#4B6B63] hover:bg-[#D3E5DE] hover:text-[#123F3B] transition-colors cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
