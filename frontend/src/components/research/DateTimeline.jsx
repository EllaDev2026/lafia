/** Montre quels examens HbA1c comptent, selon leur date. */
export default function DateTimeline() {
  return (
    <ol className="timeline">
      <li><strong>Avant la metformine</strong><span>Ne compte pas</span></li>
      <li className="is-start"><strong>Le premier jour de metformine</strong><span>Ne compte pas</span></li>
      <li className="is-kept"><strong>À partir du lendemain</strong><span>Compte</span></li>
    </ol>
  );
}
