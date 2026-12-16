import { profile } from "../content";

/** Download link when a CV is configured; otherwise an email request. */
export function CvLink({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  if (profile.cvUrl) {
    return (
      <a href={profile.cvUrl} download className={className}>
        {children ?? "Download CV ↓"}
      </a>
    );
  }
  const subject = encodeURIComponent("CV request");
  return (
    <a href={`mailto:${profile.email}?subject=${subject}`} className={className}>
      {children ?? "Request CV →"}
    </a>
  );
}
