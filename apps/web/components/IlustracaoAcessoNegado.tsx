/** Locked turnstile. Goes with the no-permission screens. */
export default function IlustracaoAcessoNegado() {
  return (
    <svg className="size-[230px] max-w-full flex-none" width={230} height={230} viewBox="0 0 230 230" aria-hidden="true">
      <circle cx={115} cy={115} r={115} fill="#FFC531" />
      <path d="M36 74h54v156H36z" fill="#1C1A1E" />
      <path d="M28 58h70v24H28z" fill="#57505A" />
      <path d="M48 98h30v20H48z" fill="#D8321A" />
      <path d="M88 138h122" stroke="#1C1A1E" strokeWidth={20} strokeLinecap="round" />
      <path d="M88 134h122" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
      <circle cx={88} cy={137} r={22} fill="#FFFFFF" />
      <circle cx={88} cy={137} r={10} fill="#D8321A" />
    </svg>
  );
}
