const BLOCKED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /\bexploits?\b/i, reason: "exploits" },
  { pattern: /\bexploitere?\b/i, reason: "exploits" },
  { pattern: /\binjectors?\b/i, reason: "injectors" },
  { pattern: /\bexecutors?\b/i, reason: "executors" },
  { pattern: /\bsynapse\b/i, reason: "executors" },
  { pattern: /\bkrnl\b/i, reason: "executors" },
  { pattern: /\bfluxus\b/i, reason: "executors" },
  { pattern: /\bscript[\s-]?ware\b/i, reason: "executors" },
  { pattern: /\bremote[\s-]?spy\b/i, reason: "remote spies" },
  { pattern: /\banti[\s-]?cheat\s*(bypass|disable|skip)/i, reason: "anticheat bypass" },
  { pattern: /\bbypass\s*(anti[\s-]?cheat|roblox|filter|ban)/i, reason: "protection bypass" },
  { pattern: /\bomgå\s*(roblox|beskyttelse|anti[\s-]?cheat)/i, reason: "protection bypass" },
  { pattern: /\bhack(e|ing)?\s+(andre|other|players|spillere)/i, reason: "hacking other players" },
  { pattern: /\bsteal\s+(accounts?|cookies?|passwords?)/i, reason: "credential theft" },
  { pattern: /\bstjæl\s+(konto|cookie|adgangskode)/i, reason: "credential theft" },
  { pattern: /\bgetgenv\b/i, reason: "executor APIs" },
  { pattern: /\bhookfunction\b/i, reason: "executor APIs" },
  { pattern: /\bhookmetamethod\b/i, reason: "executor APIs" },
  { pattern: /\bfiresignal\b/i, reason: "executor APIs" },
  { pattern: /\bdex\s*explorer\b/i, reason: "exploit tools" },
  { pattern: /\binfinite\s*yield\b/i, reason: "admin exploits" },
  { pattern: /\bloadstring\s*\(/i, reason: "dynamic code loading" },
];

export const REFUSAL_MESSAGE =
  "Jeg kan ikke hjælpe med exploits, injectors eller noget, der omgår Roblox’ beskyttelse. Beskriv i stedet en mekanik til dit eget spil i Roblox Studio.";

export function findSafetyIssue(text: string): string | null {
  const sample = text.slice(0, 20_000);
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.pattern.test(sample)) {
      return rule.reason;
    }
  }
  return null;
}

export function proposalLooksUnsafe(parts: string[]): boolean {
  return parts.some((part) => findSafetyIssue(part) !== null);
}
