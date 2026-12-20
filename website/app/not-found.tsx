import { Header, Footer } from "@/components/site";
export default function NotFound() {
  return (
    <>
      <Header compact />
      <main className="not-found">
        <div className="eyebrow" style={{ justifyContent: "center" }}>
          A LITTLE LOST CONTEXT
        </div>
        <h1>Not in memory.</h1>
        <p>
          This page does not exist. Let’s get you back to something familiar.
        </p>
        <a href="/" className="button button-dark">
          Back to OpenContext →
        </a>
      </main>
      <Footer />
    </>
  );
}
