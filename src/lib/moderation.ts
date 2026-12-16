// Narrow, published removal grounds. Unpopular or embarrassing content is NOT a reason.
export const REPORT_REASONS = [
  { value: "threat", label: "Threat of violence", hint: "A credible threat to hurt someone." },
  { value: "doxxing", label: "Doxxing / private info", hint: "Addresses, phone numbers, schedules, or naming private individuals." },
  { value: "harassment", label: "Targeted harassment", hint: "Repeated attacks aimed at a specific person." },
  { value: "sexual", label: "Sexual content about a real person", hint: "Including non-consensual intimate content." },
  { value: "defamation", label: "False factual claim about a person", hint: "Stated as fact, not opinion, about an identifiable person." },
  { value: "impersonation", label: "Impersonation", hint: "Pretending to be a specific person or official account." },
  { value: "illegal", label: "Illegal content", hint: "Content that is illegal to host." },
  { value: "spam", label: "Spam or manipulation", hint: "Ads, bots, vote brigading, repeated posts." },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];
