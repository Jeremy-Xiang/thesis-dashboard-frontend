export default function Side({ trade }) {
  return (
    <span className={`th-side th-side-${trade.side}`}>
      {trade.side === "other" ? trade.rawSide : trade.side.toUpperCase()}
    </span>
  );
}
