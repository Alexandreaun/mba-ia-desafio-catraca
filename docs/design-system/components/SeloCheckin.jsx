/** Não é um status: aparece ao lado dele quando `checkedIn` é verdadeiro. */
export default function SeloCheckin() {
  return (
    <span className="ct-status ct-status--checkin">
      <svg width={13} height={13} viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
        <path d="M1.5 7l3.5 3.5 6.5-8" />
      </svg>
      Check-in feito
    </span>
  );
}
