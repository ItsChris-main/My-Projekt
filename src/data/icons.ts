import type { IconCategory, IconDef } from "../types";

export const iconCategories: { id: IconCategory; label: string }[] = [
  { id: "alle", label: "Alle" },
  { id: "kamp", label: "Kamp" },
  { id: "økonomi", label: "Økonomi" },
  { id: "ui", label: "UI" },
  { id: "genstande", label: "Genstande" },
  { id: "social", label: "Social" },
];

export const icons: IconDef[] = [
  { id: "sword", name: "Sværd", category: "kamp", body: '<path d="M18.8 3.4 20.4 5 10.2 15.2 8.6 13.6 Z"/><path d="M6.6 12.8 12.2 18.4"/><path d="M8.8 16.6 5.2 20.2"/><path d="M4.2 18.6 6.4 20.8"/>' },
  { id: "shield", name: "Skjold", category: "kamp", body: '<path d="M12 3.2 19.2 6v5.4c0 4.4-2.9 7.4-7.2 9.4-4.3-2-7.2-5-7.2-9.4V6L12 3.2z"/>' },
  { id: "bow", name: "Bue", category: "kamp", body: '<path d="M8.2 3.8c6.8 1.8 9.2 4.8 9.2 8.2s-2.4 6.4-9.2 8.2"/><path d="M8.2 3.8v16.4"/><path d="M4.4 12h13.2"/><path d="m14.8 9.4 3.4 2.6-3.4 2.6"/>' },
  { id: "axe", name: "Økse", category: "kamp", body: '<path d="M6.8 20.8 12.6 9.4"/><path d="M12.2 4.6c4.6-.2 8 2.2 8.2 6.2-3.4.2-5.8 1.2-7.2 3.2L11 10.2c.4-2.2.8-4 1.2-5.6z"/>' },
  { id: "helmet", name: "Hjelm", category: "kamp", body: '<path d="M5 13.2c0-4.4 3-7.6 7-7.6s7 3.2 7 7.6v2.2H5v-2.2z"/><path d="M8.2 15.4v3.2h7.6v-3.2"/><path d="M12 5.6V3.6"/>' },
  { id: "heart", name: "Hjerte", category: "kamp", body: '<path d="M12 20.2S4.4 15.4 4.4 9.8A3.8 3.8 0 0 1 12 7.6a3.8 3.8 0 0 1 7.6 2.2c0 5.6-7.6 10.4-7.6 10.4z"/>' },
  { id: "skull", name: "Kranie", category: "kamp", body: '<path d="M12 3.6c4.2 0 7.2 3 7.2 7 0 2.4-1.1 4-2.6 5.1V19H7.4v-3.3C5.9 14.6 4.8 13 4.8 10.6c0-4 3-7 7.2-7z"/><path d="M9.2 11.2h.2M14.6 11.2h.2"/><path d="M10.2 19v1.6M13.8 19v1.6"/>' },
  { id: "coin", name: "Mønt", category: "økonomi", body: '<circle cx="12" cy="12" r="8"/><path d="M12 7.6v8.8"/><path d="M9.4 9.4c.6-1 1.6-1.5 2.6-1.5 1.5 0 2.6.8 2.6 2s-1 1.8-2.6 2.1-2.6.9-2.6 2.1 1.2 2 2.7 2c1.1 0 2-.5 2.6-1.4"/>' },
  { id: "gem", name: "Ædelsten", category: "økonomi", body: '<path d="M7.2 4.4h9.6L20.4 9 12 20.2 3.6 9z"/><path d="M3.6 9h16.8"/><path d="m7.2 4.4 4.8 4.6 4.8-4.6"/><path d="M12 9v11.2"/>' },
  { id: "cash", name: "Seddel", category: "økonomi", body: '<rect x="3.2" y="6.2" width="17.6" height="11.6" rx="1.6"/><circle cx="12" cy="12" r="2.4"/><path d="M6.2 9.2v5.6M17.8 9.2v5.6"/>' },
  { id: "chest", name: "Kiste", category: "økonomi", body: '<path d="M4 10.2h16V19H4z"/><path d="M4 10.2c0-3.2 3.4-5.6 8-5.6s8 2.4 8 5.6"/><path d="M4 13.4h16"/><rect x="10.6" y="12.2" width="2.8" height="3.2" rx="0.4"/>' },
  { id: "bag", name: "Taske", category: "økonomi", body: '<path d="M6.2 8.4h11.6l1 11.2H5.2z"/><path d="M9 8.4V6.8a3 3 0 0 1 6 0v1.6"/>' },
  { id: "cart", name: "Kurv", category: "økonomi", body: '<path d="M3.4 5h2.2l1.8 9.4h10.4l1.8-6.6H7"/><circle cx="9.2" cy="18.4" r="1.3"/><circle cx="16.4" cy="18.4" r="1.3"/>' },
  { id: "tag", name: "Prismærke", category: "økonomi", body: '<path d="M3.6 12.2 12.2 3.6H20v7.8l-8.6 8.6z"/><circle cx="16.2" cy="7.8" r="1.1"/>' },
  { id: "home", name: "Hjem", category: "ui", body: '<path d="m4 11.2 8-7.2 8 7.2"/><path d="M6.4 10.2V19h11.2v-8.8"/><path d="M10 19v-5.2h4V19"/>' },
  { id: "play", name: "Afspil", category: "ui", body: '<path d="M8.2 5.6v12.8L18.6 12z"/>' },
  { id: "pause", name: "Pause", category: "ui", body: '<path d="M8 6h2.6v12H8zM13.4 6H16v12h-2.6z"/>' },
  { id: "settings", name: "Indstillinger", category: "ui", body: '<circle cx="12" cy="12" r="2.6"/><path d="M12 3.6v2.2M12 18.2v2.2M3.6 12h2.2M18.2 12h2.2M6.1 6.1l1.6 1.6M16.3 16.3l1.6 1.6M17.9 6.1l-1.6 1.6M7.7 16.3l-1.6 1.6"/>' },
  { id: "close", name: "Luk", category: "ui", body: '<path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6"/>' },
  { id: "search", name: "Søg", category: "ui", body: '<circle cx="11" cy="11" r="5.6"/><path d="m15.4 15.4 4 4"/>' },
  { id: "menu", name: "Menu", category: "ui", body: '<path d="M5 7.2h14M5 12h14M5 16.8h14"/>' },
  { id: "bell", name: "Klokke", category: "ui", body: '<path d="M6.4 16.2h11.2l-1.2-2.1V10a4.4 4.4 0 0 0-8.8 0v4.1z"/><path d="M10.2 16.2a1.8 1.8 0 0 0 3.6 0"/><path d="M12 4.2v1.4"/>' },
  { id: "check", name: "Flueben", category: "ui", body: '<path d="m5.4 12.4 4.2 4.2 9-9.2"/>' },
  { id: "plus", name: "Plus", category: "ui", body: '<path d="M12 5.2v13.6M5.2 12h13.6"/>' },
  { id: "lock", name: "Lås", category: "ui", body: '<rect x="5.4" y="10.4" width="13.2" height="9" rx="1.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>' },
  { id: "unlock", name: "Åben lås", category: "ui", body: '<rect x="5.4" y="10.4" width="13.2" height="9" rx="1.4"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 6.8-1.5"/>' },
  { id: "potion", name: "Eliksir", category: "genstande", body: '<path d="M9.2 3.6h5.6"/><path d="M10.2 3.6v4.2L6.4 16.2A3.4 3.4 0 0 0 9.4 21h5.2a3.4 3.4 0 0 0 3-4.8L13.8 7.8V3.6"/><path d="M8 14.4h8"/>' },
  { id: "key", name: "Nøgle", category: "genstande", body: '<circle cx="8.2" cy="12" r="3.4"/><path d="M11.4 12H20v2.4h-2.2V12"/><path d="M16.2 12v2.2"/>' },
  { id: "star", name: "Stjerne", category: "genstande", body: '<path d="m12 3.6 2.3 5.1 5.6.6-4.2 3.8 1.2 5.5L12 15.8 7.1 18.6l1.2-5.5-4.2-3.8 5.6-.6z"/>' },
  { id: "crown", name: "Krone", category: "genstande", body: '<path d="m4.2 16.6 1.4-8.2 3.8 3.4L12 5.4l2.6 6.4 3.8-3.4 1.4 8.2z"/><path d="M5 18.8h14"/>' },
  { id: "map", name: "Kort", category: "genstande", body: '<path d="m4 6.4 5.2-2 5.6 2 5.2-2v13.2l-5.2 2-5.6-2-5.2 2z"/><path d="M9.2 4.4v13.2M14.8 6.4v13.2"/>' },
  { id: "scroll", name: "Rulle", category: "genstande", body: '<path d="M7.2 5.2h9.2a2.2 2.2 0 0 1 0 4.4H8.4"/><path d="M7.4 5.2A2.2 2.2 0 0 0 5.2 7.4v9.2A2.2 2.2 0 0 0 7.4 19h9.4"/><path d="M16.8 19a2.2 2.2 0 0 0 0-4.4H8.6"/>' },
  { id: "apple", name: "Æble", category: "genstande", body: '<path d="M12 8.2c-3.6 0-6 2.6-6 6.2 0 3.4 2.4 6 6 6s6-2.6 6-6c0-3.6-2.4-6.2-6-6.2z"/><path d="M12 8.2c.4-2.2 1.8-3.4 3.6-3.8"/><path d="M12.4 4.6c-.8.2-1.6.8-2 1.8"/>' },
  { id: "pickaxe", name: "Hakke", category: "genstande", body: '<path d="M4.4 8.2c3.6-3.4 8.2-4.2 12.4-2.2"/><path d="m14.6 6.4 5 5"/><path d="m11.2 9.2-6.6 11"/>' },
  { id: "flame", name: "Flamme", category: "genstande", body: '<path d="M12 3.6c1.2 3.2-.6 4.4-.4 6.4.2 1.4 1.6 2 1.6 2s2.6-1.6 2.2-4.6c2.6 2.2 3.8 4.6 3.8 7 0 3.6-2.8 6-7.2 6s-7.2-2.4-7.2-6c0-3.8 3.2-6.4 7.2-10.8z"/>' },
  { id: "bolt", name: "Lyn", category: "genstande", body: '<path d="M13.2 3.4 6.4 13.2h5.2L10.6 20.6l7-10.2h-5.2z"/>' },
  { id: "user", name: "Spiller", category: "social", body: '<circle cx="12" cy="8.2" r="3.2"/><path d="M5.4 19.2c.8-3.2 3.2-4.8 6.6-4.8s5.8 1.6 6.6 4.8"/>' },
  { id: "users", name: "Hold", category: "social", body: '<circle cx="9" cy="8.4" r="2.6"/><path d="M3.8 18.6c.6-2.6 2.4-4 5.2-4s4.6 1.4 5.2 4"/><circle cx="16.2" cy="9" r="2.2"/><path d="M15 14.8c2.2.2 3.8 1.4 4.4 3.8"/>' },
  { id: "chat", name: "Chat", category: "social", body: '<path d="M5 6.2h14v9.2H9.2L5 18.6z"/>' },
  { id: "trophy", name: "Pokal", category: "social", body: '<path d="M8 4.4h8v4.4a4 4 0 0 1-8 0z"/><path d="M8 6.2H5.4A2.4 2.4 0 0 0 7.8 9"/><path d="M16 6.2h2.6A2.4 2.4 0 0 1 16.2 9"/><path d="M12 12.8v2.6"/><path d="M8.6 19.2h6.8l-.8-3.8H9.4z"/>' },
  { id: "medal", name: "Medalje", category: "social", body: '<circle cx="12" cy="14.2" r="4.4"/><path d="m8.4 10.6-2-7h4.2L12 7.4 13.4 3.6H17.6l-2 7"/><path d="M12 12.4v3.6"/>' },
  { id: "flag", name: "Flag", category: "social", body: '<path d="M6 4.2v16"/><path d="M6 5.2h11.2l-2.2 3.4 2.2 3.4H6"/>' },
];

export function iconById(id: string): IconDef {
  return icons.find((icon) => icon.id === id) ?? icons[0];
}
