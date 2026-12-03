export const modules = {
  collect: { label: "LunaCollect", kinds: ["collection-point", "lead"] },
  crm: { label: "LunaCRM", kinds: ["relationship", "opportunity"] },
  knowledge: { label: "LunaKnowledge", kinds: ["article", "research"] },
  comply: { label: "LunaComply", kinds: ["privacy-request", "processing-register", "incident"] },
  core: { label: "LunaCore", kinds: ["operational", "sensitive", "financial", "legal", "regulatory", "reserved"] },
  media: { label: "LunaMedia", kinds: ["campaign", "content", "public-content"] },
  mail: { label: "LunaMail", kinds: ["routing-case", "response-draft"] },
  leip: { label: "LEIP" },
  audit: { label: "Audit trail" },
};

const operators = new Set(["operator", "approver", "founder"]);
export const canWrite = role => operators.has(role);

// All decisions are recorded as decisions. This application has no trading or payout capability.
export function transition(record, next, actor, role) {
  if (next === "submitted") return record.state === "open" && canWrite(role);
  if (next !== "approved" && next !== "rejected") return false;
  if (record.state !== "submitted" || (record.created_by === actor || record.submitted_by === actor)) return false;
  return record.kind === "reserved" ? role === "founder" : role === "approver" || role === "founder";
}

export function canCreate(kind, profile) {
  if (profile === "standard") return true;
  return ["article", "research", "processing-register", "privacy-request", "incident"].includes(kind);
}
