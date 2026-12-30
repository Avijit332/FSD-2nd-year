
/**
 * Consistent geometric CogniPlace brand mark & wordmark.
 * Pass `tone="light"` when rendered over a dark background.
 */
export default function BrandLogo({ tone = 'dark', size = 'md' }) {
  const isLight = tone === 'light';

 const boxSize =
  size === 'sm' ? 'h-8 w-8' :
  size === 'lg' ? 'h-16 w-16' :
  'h-9 w-9';

const textSize =
  size === 'sm' ? 'text-base' :
  size === 'lg' ? 'text-3xl' :
  'text-[17px]';

const iconSize = size === 'lg' ? 'h-9 w-9' : 'h-5 w-5';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex ${boxSize} items-center justify-center rounded-lg shrink-0 ${
          isLight
            ? 'bg-[#167C72] text-white border border-[#55A99A]/40'
            : 'bg-[#123F3B] text-white'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className={iconSize}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3L2 8.5L12 14L22 8.5L12 3Z" />
          <path d="M6 11V16C6 17.8 8.7 19.5 12 19.5C15.3 19.5 18 17.8 18 16V11" />
          <circle cx="12" cy="14" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </span>

      <span
        className={`${textSize} font-bold tracking-tight leading-none ${
          isLight ? 'text-white' : 'text-[#123F3B]'
        }`}
      >
        Cogni<span className={isLight ? 'text-[#55A99A]' : 'text-[#167C72]'}>Place</span>
      </span>
    </span>
  );
}
