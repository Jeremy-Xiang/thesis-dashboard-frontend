export default function Party({ party }) {
  return party
    ? <span className={`th-party th-party-${party}`}>{party}</span>
    : <span className="th-party th-party-unknown" title="Party not in the reference list">?</span>;
}
