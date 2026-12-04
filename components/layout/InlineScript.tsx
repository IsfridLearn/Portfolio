/**
 * A script that runs while the page is still being parsed, before the first paint.
 * It is live in the server HTML only; on the client it is inert text, so hydration
 * never runs it twice.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
