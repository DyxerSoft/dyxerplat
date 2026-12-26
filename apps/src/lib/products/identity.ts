// Brand assets supplied by Dyxersoft. Keep product accents consistent across public pages.
export const identities: Record<string, { primary: string; secondary: string; hero: string }> = {
  dyxercrm: { hero: "#0c053e", primary: "#3217af", secondary: "#b7a1ff" },
  dyxersales: { hero: "#4a2d22", primary: "#915035", secondary: "#e9c8ac" },
  dyxerfinance: { hero: "#011c38", primary: "#0e2e47", secondary: "#d4ba8e" },
  dyxerflow: { hero: "#3e0109", primary: "#a50420", secondary: "#ffb3bf" },
  dyxeranalytics: { hero: "#540913", primary: "#ac0724", secondary: "#ffb6c3" },
  pigim: { hero: "#093b13", primary: "#146b24", secondary: "#96d26a" },
  bespa: { hero: "#121212", primary: "#6d4d0b", secondary: "#e9b849" },
  dyxersignature: { hero: "#041f63", primary: "#560cc9", secondary: "#c6adff" },
  bespaerp: { hero: "#080808", primary: "#735416", secondary: "#e0cca2" }
};
export function productIdentity(slug: string, logoUrl?: string | null) {
  return { ...(identities[slug] ?? identities.dyxercrm), logo: logoUrl || (identities[slug] ? `/brand/${slug}.webp` : null) };
}
