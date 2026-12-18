// The pointed arch of a mihrab, stretched behind whatever it holds
const SHAPE = 'M.5 100V34C.5 18 27 15 50 .5 73 15 99.5 18 99.5 34V99.5';

export default function ArchShape({ inner }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {inner
        ? <><path className="frame" d={SHAPE} /><path className="fill" d="M3.5 100V35C3.5 21 29 18 50 4.5 71 18 96.500 21 96.500 35V100Z" /></>
        : <path d={`${SHAPE}H.5Z`} />}
    </svg>
  );
}
