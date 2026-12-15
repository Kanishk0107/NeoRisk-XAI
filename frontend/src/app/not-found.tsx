import Link from "next/link";
export default function NotFound() {
  return (
    <main className="content">
      <div className="kicker">NeoRisk-XAI · 404</div>
      <h1 className="page-title">Page unavailable</h1>
      <p>This address has no corresponding entry in the atlas.</p>
      <Link className="primary-action" href="/">
        Return to the atlas
      </Link>
    </main>
  );
}
