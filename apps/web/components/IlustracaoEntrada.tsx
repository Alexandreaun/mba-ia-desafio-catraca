/** Turnstile at a show entrance. Goes with Entrar and Criar conta. */
export default function IlustracaoEntrada() {
  return (
    <svg className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 640 800" aria-hidden="true">
      <path d="M0 640h640v160H0z" fill="#8E1C0B" />
      <path d="M300 0h260v640H300z" fill="#B92812" />
      <path d="M330 0h200v640H330z" fill="#FFC531" />
      <path d="M330 640l-70 160h340l-70-160z" fill="#F0A81C" />
      <g fill="#E58B12">
        <circle cx={378} cy={560} r={26} />
        <path d="M340 640c0-36 14-52 38-52s38 16 38 52z" />
        <circle cx={470} cy={540} r={28} />
        <path d="M428 640c0-42 16-68 42-68s42 26 42 68z" />
      </g>
      <path d="M90 330h170v350H90z" fill="#1C1A1E" />
      <path d="M220 330h40v350h-40z" fill="#3A353D" />
      <path d="M76 300h198v44H76z" fill="#F5F3F4" />
      <path d="M220 300h54v44h-54z" fill="#CFC9CD" />
      <path d="M112 372h84v58h-84z" fill="#17594A" />
      <path d="M132 400l16 16 30-30" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <g strokeLinecap="round" fill="none">
        <g stroke="#8D868B" strokeWidth={26}>
          <path d="M250 470l150 6" />
          <path d="M250 470l-52 136" />
          <path d="M250 470l78 132" />
        </g>
        <g stroke="#F5F3F4" strokeWidth={12}>
          <path d="M252 464l146 6" />
          <path d="M246 472l-50 130" />
          <path d="M252 470l74 126" />
        </g>
      </g>
      <circle cx={250} cy={470} r={40} fill="#F5F3F4" />
      <circle cx={250} cy={470} r={19} fill="#D8321A" />
      <g transform="rotate(-14 180 210)">
        <path d="M70 150h230v34a20 20 0 0 0 0 40v34H70v-34a20 20 0 0 0 0-40z" fill="#FFFFFF" />
        <path d="M232 158v92" stroke="#D8321A" strokeWidth={4} strokeDasharray="8 8" />
        <path d="M106 178h100v14H106zM106 204h66v10h-66zM106 224h84v10h-84z" fill="#1C1A1E" />
        <path d="M250 182h26v44h-26z" fill="#FFC531" />
      </g>
    </svg>
  );
}
