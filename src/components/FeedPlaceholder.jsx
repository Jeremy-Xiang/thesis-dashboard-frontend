/* Shown while there is nothing real to show. Holds no names or numbers from
   any data set. */
export default function FeedPlaceholder({ status, retry }) {
  if (status === "error") {
    return (
      <div className="th-state" role="alert">
        <p><strong>The filing feed could not be loaded.</strong></p>
        <p>No trades are shown because none were received. The server may still be starting.</p>
        <button type="button" className="th-btn" onClick={retry}>Retry</button>
      </div>
    );
  }
  return (
    <div className="th-state">
      <p role="status">
        {status === "waking" ? "Server is waking up, this can take a minute." : "Loading filings…"}
      </p>
      <div aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="th-skeleton" />)}
      </div>
    </div>
  );
}
