export type PauseState = { paused: boolean; toggle: () => void };
export default function Pause({ paused, toggle }: PauseState) {
  return (
    <button type="button" className="pause" aria-label={paused ? "להפעלת התנועה" : "לעצירת התנועה"} onClick={toggle}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden>{paused ? <path d="M2 0l12 7-12 7z" /> : <path d="M1 0h4v14H1zM9 0h4v14H9z" />}</svg>
    </button>
  );
}
