import type { KitId, Theme } from "../types";

type Props = {
  kit: KitId;
  theme: Theme;
  gameName: string;
  radius: number;
};

export function KitPreview({ kit, theme, gameName, radius }: Props) {
  const title = gameName.trim() || "MIT SPIL";

  return (
    <div className="stage" style={{ background: theme.bg }}>
      <div className="stage-sky" />
      <div className="stage-hill stage-hill-a" />
      <div className="stage-hill stage-hill-b" />
      {kit === "hud" ? (
        <Hud theme={theme} title={title} radius={radius} />
      ) : (
        <div className="stage-overlay" style={{ background: theme.overlay }}>
          {kit === "menu" && <Menu theme={theme} title={title} radius={radius} />}
          {kit === "shop" && <Shop theme={theme} radius={radius} />}
          {kit === "inventory" && <Inventory theme={theme} radius={radius} />}
          {kit === "settings" && <Settings theme={theme} radius={radius} />}
          {kit === "rewards" && <Rewards theme={theme} radius={radius} />}
          {kit === "leaderboard" && <Leaderboard theme={theme} radius={radius} />}
        </div>
      )}
    </div>
  );
}

function panelStyle(theme: Theme, radius: number) {
  return {
    background: theme.panel,
    color: theme.text,
    borderColor: theme.stroke,
    borderRadius: radius,
  };
}

function Menu({ theme, title, radius }: { theme: Theme; title: string; radius: number }) {
  return (
    <div className="kit-panel menu-panel" style={panelStyle(theme, radius)}>
      <h3>{title.toUpperCase()}</h3>
      <p style={{ color: theme.muted }}>Vælg en handling</p>
      <button type="button" style={{ background: theme.accent, color: theme.accentText, borderRadius: radius }}>
        SPIL
      </button>
      <button type="button" style={{ background: theme.panelAlt, color: theme.text, borderRadius: radius }}>
        BUTIK
      </button>
      <button type="button" style={{ background: theme.panelAlt, color: theme.text, borderRadius: radius }}>
        INDSTILLINGER
      </button>
    </div>
  );
}

function Shop({ theme, radius }: { theme: Theme; radius: number }) {
  const items = [
    ["Hastighed", "150"],
    ["Skjold", "220"],
    ["Dobbelt mønt", "400"],
    ["Pet-æg", "650"],
    ["VIP", "999"],
    ["Kiste", "120"],
  ];
  return (
    <div className="kit-panel shop-panel" style={panelStyle(theme, radius)}>
      <div className="kit-head">
        <h3>BUTIK</h3>
        <span className="kit-close" style={{ background: theme.danger }}>
          X
        </span>
      </div>
      <div className="shop-grid">
        {items.map(([name, price]) => (
          <div
            key={name}
            className="shop-card"
            style={{ background: theme.panelAlt, borderColor: theme.stroke, borderRadius: Math.max(8, radius - 4) }}
          >
            <strong>{name}</strong>
            <span style={{ color: theme.muted }}>{price} mønter</span>
            <button type="button" style={{ background: theme.accent, color: theme.accentText, borderRadius: radius }}>
              KØB
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Inventory({ theme, radius }: { theme: Theme; radius: number }) {
  const filled: Record<number, string> = { 0: "Sværd", 1: "Skjold", 4: "Eliksir" };
  return (
    <div className="kit-panel inventory-panel" style={panelStyle(theme, radius)}>
      <div className="kit-head">
        <h3>INVENTAR</h3>
      </div>
      <div className="inventory-body">
        <div className="slot-grid">
          {Array.from({ length: 12 }, (_, index) => (
            <div
              key={index}
              className="slot"
              style={{
                background: filled[index] ? theme.panelAlt : theme.panel,
                borderColor: theme.stroke,
                borderRadius: Math.max(8, radius - 4),
              }}
            >
              {filled[index] ?? ""}
            </div>
          ))}
        </div>
        <div
          className="detail-card"
          style={{ background: theme.panelAlt, borderColor: theme.stroke, borderRadius: radius }}
        >
          <strong>Sværd</strong>
          <p style={{ color: theme.muted }}>Et almindeligt startvåben. Klar til at blive skiftet ud.</p>
          <button type="button" style={{ background: theme.accent, color: theme.accentText, borderRadius: radius }}>
            BRUG
          </button>
        </div>
      </div>
    </div>
  );
}

function Settings({ theme, radius }: { theme: Theme; radius: number }) {
  const rows = [
    ["Musik", true],
    ["Lydeffekter", true],
    ["Skærmrystelser", false],
    ["Høj grafik", true],
  ] as const;
  return (
    <div className="kit-panel settings-panel" style={panelStyle(theme, radius)}>
      <h3>INDSTILLINGER</h3>
      {rows.map(([label, on]) => (
        <div
          key={label}
          className="setting-row"
          style={{ background: theme.panelAlt, borderRadius: Math.max(8, radius - 4) }}
        >
          <span>{label}</span>
          <span
            className="toggle"
            style={{
              background: on ? theme.success : theme.panel,
              color: on ? "#fff" : theme.text,
              borderRadius: 8,
            }}
          >
            {on ? "TIL" : "FRA"}
          </span>
        </div>
      ))}
    </div>
  );
}

function Hud({ theme, title, radius }: { theme: Theme; title: string; radius: number }) {
  return (
    <div className="hud">
      <div className="hud-health" style={{ background: theme.panel, borderColor: theme.stroke, color: theme.text }}>
        <div className="hud-health-fill" style={{ background: theme.success }} />
        <span>LIV 78</span>
      </div>
      <div className="hud-title">{title}</div>
      <div
        className="hud-coins"
        style={{ background: theme.panel, color: theme.text, borderColor: theme.stroke, borderRadius: radius }}
      >
        1.250 mønter
      </div>
      <div className="hud-hotbar">
        {["1", "2", "3", "4", "5"].map((slot) => (
          <div
            key={slot}
            className="hot-slot"
            style={{ background: theme.panel, color: theme.text, borderColor: theme.stroke, borderRadius: radius }}
          >
            {slot}
          </div>
        ))}
      </div>
    </div>
  );
}

function Rewards({ theme, radius }: { theme: Theme; radius: number }) {
  const prizes = ["50", "80", "120", "Kiste", "200", "Ædelsten", "500"];
  return (
    <div className="kit-panel rewards-panel" style={panelStyle(theme, radius)}>
      <div className="kit-head">
        <h3>DAGLIGE BELØNNINGER</h3>
      </div>
      <div className="reward-row">
        {prizes.map((prize, index) => {
          const day = index + 1;
          const current = day === 2;
          const claimed = day === 1;
          return (
            <div
              key={prize + day}
              className="reward-card"
              style={{
                background: current ? theme.accent : theme.panelAlt,
                color: current ? theme.accentText : theme.text,
                borderColor: current ? theme.accent : theme.stroke,
                borderRadius: Math.max(8, radius - 4),
              }}
            >
              <span>DAG {day}</span>
              <strong>{prize}</strong>
              <em style={{ background: theme.panel, color: theme.text }}>
                {claimed ? "TAGET" : current ? "HENT" : "LÅST"}
              </em>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Leaderboard({ theme, radius }: { theme: Theme; radius: number }) {
  const players = [
    ["Nova", "12.400"],
    ["Pixel", "11.050"],
    ["Mango", "9.870"],
    ["Dig", "8.420"],
    ["Kite", "7.110"],
    ["Rune", "6.540"],
    ["Sol", "5.200"],
    ["Ask", "4.010"],
  ];
  return (
    <div className="kit-panel board-panel" style={panelStyle(theme, radius)}>
      <div className="kit-head">
        <h3>RANGLISTE</h3>
      </div>
      <div className="board-list">
        {players.map(([name, score], index) => {
          const you = name === "Dig";
          return (
            <div
              key={name}
              className="board-row"
              style={{
                background: you ? theme.accent : theme.panelAlt,
                color: you ? theme.accentText : theme.text,
                borderRadius: 10,
              }}
            >
              <span>#{index + 1}</span>
              <strong>{name}</strong>
              <em>{score}</em>
            </div>
          );
        })}
      </div>
    </div>
  );
}
