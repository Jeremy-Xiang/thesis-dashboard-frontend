export default function FollowButton({ on, onClick, label, onLabel }) {
  return (
    <button type="button" className={`th-follow ${on ? "th-follow-on" : ""}`} aria-pressed={on} onClick={onClick}>
      {on ? onLabel : label}
    </button>
  );
}
