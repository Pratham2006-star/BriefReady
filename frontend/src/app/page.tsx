import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing">
      <nav className="landing-nav"><Link href="/" className="brand"><span className="brand-mark">B</span> BriefReady</Link><Link href="/login">Log in <span aria-hidden="true">↗</span></Link></nav>
      <section className="hero">
        <div className="hero-copy">
          <span className="pill"><span className="live-dot" /> Less guessing. Better briefs.</span>
          <h1>Turn “sounds good”<br />into <em>clear next steps.</em></h1>
          <p>Make sense of client requests before the work begins. See what’s confirmed, what needs a question, and what’s missing.</p>
          <div className="hero-actions"><Link href="/register" className="button button-primary">Create your free workspace <span>→</span></Link><Link href="/login" className="text-link">I already have an account</Link></div>
          <div className="trust-line"><span>✦</span> Nothing assumed. Everything traceable.</div>
        </div>
        <div className="hero-preview" aria-label="Example project brief preview">
          <div className="preview-top"><span className="preview-dot" /><span className="preview-dot" /><span className="preview-dot" /><span className="preview-title">Project brief · Website refresh</span></div>
          <div className="preview-content"><span className="eyebrow">FROM YOUR CLIENT</span><p className="preview-quote">“Build a modern website quickly. It needs a login.”</p>
            <div className="preview-row confirmed-row"><span>✓</span><div><b>Login feature</b><small>Confirmed · “It needs a login.”</small></div></div>
            <div className="preview-row unclear-row"><span>!</span><div><b>Delivery timing</b><small>Unclear · What does “quickly” mean?</small></div></div>
            <div className="preview-row missing-row"><span>＋</span><div><b>Budget</b><small>Not specified · Ask before estimating</small></div></div>
          </div>
          <div className="preview-footer"><span>3 project questions surfaced</span><span className="sparkle">✦</span></div>
        </div>
      </section>
      <footer className="landing-footer"><span>BriefReady</span><span>Make the work clear before it starts.</span></footer>
    </main>
  );
}
