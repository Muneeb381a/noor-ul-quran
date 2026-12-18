// The framed surah heading of a printed mushaf
export default function SurahTitle({ name, caption }) {
  return (
    <div className="cartouche">
      <svg viewBox="0 0 340 96" preserveAspectRatio="none" aria-hidden="true">
        <path d="M34 6h272c4 20 14 34 30 42-16 8-26 22-30 42H34C30 70 20 56 4 48 20 40 30 26 34 6z" fill="var(--night-2)" stroke="#c8a35a" strokeWidth="2" />
        <path d="M42 13h256c5 17 13 28 25 35-12 7-20 18-25 35H42c-5-17-13-28-25-35 12-7 20-18 25-35z" fill="none" stroke="#c8a35a" strokeOpacity=".5" />
      </svg>
      <div>
        <p className="quran" lang="ar">{name}</p>
        <span>{caption}</span>
      </div>
    </div>
  );
}
