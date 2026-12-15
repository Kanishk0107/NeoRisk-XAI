export function InstructionsPage({ onClose }: { onClose: () => void }) {
  return (
    <main className="guide content">
      <div className="kicker">NeoRisk-XAI</div>
      <h1 className="page-title">Reading an estimate</h1>
      <ol>
        <li>
          <h2>Describe a study record</h2>
          <p>
            Enter six birth characteristics. Use a hypothetical record and leave
            out personal identifiers.
          </p>
        </li>
        <li>
          <h2>Review the outcome window</h2>
          <p>
            The model estimates whether a death occurred before day 28 among
            linked infant deaths. This cohort cannot estimate mortality among
            all live births.
          </p>
        </li>
        <li>
          <h2>Inspect the explanation</h2>
          <p>
            Read the calibrated probability alongside the abstention flag.
            Signed SHAP values show how features shift the model’s raw score in
            log-odds. They do not establish causes.
          </p>
        </li>
      </ol>
      <button className="primary-action" onClick={onClose}>
        Return to workspace
      </button>
    </main>
  );
}
