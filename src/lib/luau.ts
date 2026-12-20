import type { KitId, StudioOptions, Theme } from "../types";
import { hexToRgb } from "./color";

function luaString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
}

function color3(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `Color3.fromRGB(${r}, ${g}, ${b})`;
}

function header(kitName: string, theme: Theme, options: StudioOptions): string {
  return `-- KlarKit: ${kitName}
-- Indsæt som LocalScript under StarterPlayer > StarterPlayerScripts.
-- Tryk Play i Roblox Studio. Knapper printer deres navn i Output.
-- Erstat print-linjerne med din egen spil-logik.

local Players = game:GetService("Players")
local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local GUI_NAME = ${luaString(`KlarKit_${kitName}`)}
local old = playerGui:FindFirstChild(GUI_NAME)
if old then
	old:Destroy()
end

local THEME = {
	bg = ${color3(theme.bg)},
	panel = ${color3(theme.panel)},
	panelAlt = ${color3(theme.panelAlt)},
	text = ${color3(theme.text)},
	muted = ${color3(theme.muted)},
	accent = ${color3(options.accent)},
	accentText = ${color3(theme.accentText)},
	danger = ${color3(theme.danger)},
	success = ${color3(theme.success)},
	stroke = ${color3(theme.stroke)},
	radius = ${Math.round(options.radius)},
}

local FONT = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.Bold)
local FONT_REG = Font.new("rbxasset://fonts/families/BuilderSans.json", Enum.FontWeight.Medium)

local gui = Instance.new("ScreenGui")
gui.Name = GUI_NAME
gui.ResetOnSpawn = false
gui.IgnoreGuiInset = true
gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling
gui.Parent = playerGui

local function corner(parent, px)
	local ui = Instance.new("UICorner")
	ui.CornerRadius = UDim.new(0, px or THEME.radius)
	ui.Parent = parent
	return ui
end

local function stroke(parent, color, thickness)
	local ui = Instance.new("UIStroke")
	ui.Color = color or THEME.stroke
	ui.Thickness = thickness or 1.5
	ui.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
	ui.Parent = parent
	return ui
end

local function pad(parent, px)
	local ui = Instance.new("UIPadding")
	ui.PaddingTop = UDim.new(0, px)
	ui.PaddingBottom = UDim.new(0, px)
	ui.PaddingLeft = UDim.new(0, px)
	ui.PaddingRight = UDim.new(0, px)
	ui.Parent = parent
	return ui
end

local function frame(props)
	local f = Instance.new("Frame")
	f.BorderSizePixel = 0
	f.BackgroundColor3 = props.BackgroundColor3 or THEME.panel
	f.Size = props.Size or UDim2.fromScale(1, 1)
	f.Position = props.Position or UDim2.fromScale(0, 0)
	f.AnchorPoint = props.AnchorPoint or Vector2.new(0, 0)
	f.BackgroundTransparency = props.BackgroundTransparency or 0
	f.Name = props.Name or "Frame"
	f.Parent = props.Parent
	return f
end

local function textLabel(props)
	local t = Instance.new("TextLabel")
	t.BackgroundTransparency = 1
	t.BorderSizePixel = 0
	t.FontFace = props.FontFace or FONT
	t.TextColor3 = props.TextColor3 or THEME.text
	t.TextSize = props.TextSize or 18
	t.Text = props.Text or ""
	t.TextXAlignment = props.TextXAlignment or Enum.TextXAlignment.Center
	t.TextYAlignment = props.TextYAlignment or Enum.TextYAlignment.Center
	t.Size = props.Size or UDim2.new(1, 0, 0, 28)
	t.Position = props.Position or UDim2.fromScale(0, 0)
	t.AnchorPoint = props.AnchorPoint or Vector2.new(0, 0)
	t.TextWrapped = props.TextWrapped or false
	t.Name = props.Name or "Label"
	t.Parent = props.Parent
	return t
end

local function textButton(props)
	local b = Instance.new("TextButton")
	b.AutoButtonColor = true
	b.BorderSizePixel = 0
	b.FontFace = FONT
	b.TextColor3 = props.TextColor3 or THEME.accentText
	b.TextSize = props.TextSize or 18
	b.Text = props.Text or "Knap"
	b.BackgroundColor3 = props.BackgroundColor3 or THEME.accent
	b.Size = props.Size or UDim2.new(1, 0, 0, 44)
	b.Position = props.Position or UDim2.fromScale(0, 0)
	b.AnchorPoint = props.AnchorPoint or Vector2.new(0, 0)
	b.Name = props.Name or props.Text or "Button"
	b.Parent = props.Parent
	corner(b, props.Radius or THEME.radius)
	b.MouseButton1Click:Connect(function()
		print("[KlarKit]", b.Name)
		if props.OnClick then
			props.OnClick(b)
		end
	end)
	return b
end
`;
}

const bodies: Record<KitId, (gameName: string) => string> = {
  menu: (gameName) => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.35,
})

local panel = frame({
	Name = "Menu",
	Parent = overlay,
	Size = UDim2.fromOffset(360, 420),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)
pad(panel, 22)

local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 12)
layout.HorizontalAlignment = Enum.HorizontalAlignment.Center
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Parent = panel

textLabel({
	Parent = panel,
	Text = ${luaString(gameName.toUpperCase())},
	TextSize = 32,
	Size = UDim2.new(1, 0, 0, 48),
	Name = "Title",
}).LayoutOrder = 1

textLabel({
	Parent = panel,
	Text = "Vælg en handling",
	TextSize = 16,
	TextColor3 = THEME.muted,
	FontFace = FONT_REG,
	Size = UDim2.new(1, 0, 0, 22),
	Name = "Subtitle",
}).LayoutOrder = 2

textButton({ Parent = panel, Text = "SPIL", Name = "Play" }).LayoutOrder = 3
textButton({
	Parent = panel,
	Text = "BUTIK",
	Name = "Shop",
	BackgroundColor3 = THEME.panelAlt,
	TextColor3 = THEME.text,
}).LayoutOrder = 4
textButton({
	Parent = panel,
	Text = "INDSTILLINGER",
	Name = "Settings",
	BackgroundColor3 = THEME.panelAlt,
	TextColor3 = THEME.text,
}).LayoutOrder = 5
`,

  shop: () => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.4,
})

local panel = frame({
	Name = "Shop",
	Parent = overlay,
	Size = UDim2.fromOffset(720, 460),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)

textLabel({
	Parent = panel,
	Text = "BUTIK",
	TextSize = 26,
	Size = UDim2.new(1, -80, 0, 56),
	Position = UDim2.fromOffset(20, 8),
	TextXAlignment = Enum.TextXAlignment.Left,
})

textButton({
	Parent = panel,
	Text = "X",
	Name = "Close",
	Size = UDim2.fromOffset(40, 40),
	Position = UDim2.new(1, -52, 0, 14),
	BackgroundColor3 = THEME.danger,
	TextColor3 = Color3.new(1, 1, 1),
})

local gridHost = frame({
	Name = "Grid",
	Parent = panel,
	BackgroundTransparency = 1,
	Size = UDim2.new(1, -32, 1, -84),
	Position = UDim2.fromOffset(16, 68),
})

local grid = Instance.new("UIGridLayout")
grid.CellSize = UDim2.fromOffset(216, 170)
grid.CellPadding = UDim2.fromOffset(12, 12)
grid.SortOrder = Enum.SortOrder.LayoutOrder
grid.Parent = gridHost

local items = {
	{ "Hastighed", "150" },
	{ "Skjold", "220" },
	{ "Dobbelt mønt", "400" },
	{ "Pet-æg", "650" },
	{ "VIP", "999" },
	{ "Kiste", "120" },
}

for index, item in items do
	local card = frame({
		Name = item[1],
		Parent = gridHost,
		BackgroundColor3 = THEME.panelAlt,
	})
	card.LayoutOrder = index
	corner(card, math.max(8, THEME.radius - 4))
	stroke(card)

	textLabel({
		Parent = card,
		Text = item[1],
		TextSize = 18,
		Size = UDim2.new(1, -16, 0, 32),
		Position = UDim2.fromOffset(8, 16),
	})
	textLabel({
		Parent = card,
		Text = item[2] .. " mønter",
		TextSize = 15,
		TextColor3 = THEME.muted,
		FontFace = FONT_REG,
		Size = UDim2.new(1, -16, 0, 24),
		Position = UDim2.fromOffset(8, 52),
	})
	textButton({
		Parent = card,
		Text = "KØB",
		Name = "Buy_" .. item[1],
		Size = UDim2.new(1, -24, 0, 40),
		Position = UDim2.new(0, 12, 1, -52),
	})
end
`,

  inventory: () => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.4,
})

local panel = frame({
	Name = "Inventory",
	Parent = overlay,
	Size = UDim2.fromOffset(740, 440),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)

textLabel({
	Parent = panel,
	Text = "INVENTAR",
	TextSize = 26,
	Size = UDim2.new(1, -40, 0, 52),
	Position = UDim2.fromOffset(20, 8),
	TextXAlignment = Enum.TextXAlignment.Left,
})

local gridHost = frame({
	Name = "Slots",
	Parent = panel,
	BackgroundTransparency = 1,
	Size = UDim2.fromOffset(420, 340),
	Position = UDim2.fromOffset(20, 72),
})

local grid = Instance.new("UIGridLayout")
grid.CellSize = UDim2.fromOffset(92, 92)
grid.CellPadding = UDim2.fromOffset(10, 10)
grid.Parent = gridHost

local filled = {
	[1] = "Sværd",
	[2] = "Skjold",
	[5] = "Eliksir",
}

local detail = frame({
	Name = "Detail",
	Parent = panel,
	BackgroundColor3 = THEME.panelAlt,
	Size = UDim2.fromOffset(250, 340),
	Position = UDim2.fromOffset(460, 72),
})
corner(detail)
stroke(detail)

local detailTitle = textLabel({
	Parent = detail,
	Text = "Sværd",
	TextSize = 22,
	Size = UDim2.new(1, -24, 0, 36),
	Position = UDim2.fromOffset(12, 18),
})
local detailBody = textLabel({
	Parent = detail,
	Text = "Et almindeligt startvåben.\\nKlar til at blive skiftet ud.",
	TextSize = 15,
	TextColor3 = THEME.muted,
	FontFace = FONT_REG,
	TextWrapped = true,
	Size = UDim2.new(1, -24, 0, 90),
	Position = UDim2.fromOffset(12, 64),
})
detailBody.TextYAlignment = Enum.TextYAlignment.Top

textButton({
	Parent = detail,
	Text = "BRUG",
	Name = "UseItem",
	Size = UDim2.new(1, -24, 0, 42),
	Position = UDim2.new(0, 12, 1, -58),
})

for index = 1, 12 do
	local slot = textButton({
		Parent = gridHost,
		Text = filled[index] or "",
		Name = "Slot" .. index,
		TextSize = 14,
		BackgroundColor3 = filled[index] and THEME.panelAlt or THEME.panel,
		TextColor3 = THEME.text,
		Size = UDim2.fromOffset(92, 92),
		OnClick = function()
			if filled[index] then
				detailTitle.Text = filled[index]
				detailBody.Text = filled[index] .. " er valgt."
			end
		end,
	})
	stroke(slot)
end
`,

  settings: () => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.4,
})

local panel = frame({
	Name = "Settings",
	Parent = overlay,
	Size = UDim2.fromOffset(420, 400),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)
pad(panel, 20)

local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 10)
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Parent = panel

textLabel({
	Parent = panel,
	Text = "INDSTILLINGER",
	TextSize = 26,
	Size = UDim2.new(1, 0, 0, 40),
	TextXAlignment = Enum.TextXAlignment.Left,
}).LayoutOrder = 1

local rows = {
	{ "Musik", true },
	{ "Lydeffekter", true },
	{ "Skærmrystelser", false },
	{ "Høj grafik", true },
}

for index, row in rows do
	local line = frame({
		Name = row[1],
		Parent = panel,
		BackgroundColor3 = THEME.panelAlt,
		Size = UDim2.new(1, 0, 0, 56),
	})
	line.LayoutOrder = index + 1
	corner(line, math.max(8, THEME.radius - 4))

	textLabel({
		Parent = line,
		Text = row[1],
		TextSize = 18,
		Size = UDim2.new(1, -120, 1, 0),
		Position = UDim2.fromOffset(14, 0),
		TextXAlignment = Enum.TextXAlignment.Left,
	})

	local on = row[2]
	textButton({
		Parent = line,
		Text = on and "TIL" or "FRA",
		Name = "Toggle_" .. row[1],
		Size = UDim2.fromOffset(84, 36),
		Position = UDim2.new(1, -96, 0.5, 0),
		AnchorPoint = Vector2.new(0, 0.5),
		BackgroundColor3 = on and THEME.success or THEME.panel,
		TextColor3 = on and Color3.new(1, 1, 1) or THEME.text,
		OnClick = function(button)
			on = not on
			button.Text = on and "TIL" or "FRA"
			button.BackgroundColor3 = on and THEME.success or THEME.panel
			button.TextColor3 = on and Color3.new(1, 1, 1) or THEME.text
		end,
	})
end
`,

  hud: (gameName) => `
local healthBack = frame({
	Name = "HealthBack",
	Parent = gui,
	BackgroundColor3 = THEME.panel,
	Size = UDim2.fromOffset(240, 28),
	Position = UDim2.fromOffset(18, 18),
})
corner(healthBack, 8)
stroke(healthBack)

local healthFill = frame({
	Name = "HealthFill",
	Parent = healthBack,
	BackgroundColor3 = THEME.success,
	Size = UDim2.fromScale(0.78, 1),
})
corner(healthFill, 8)

textLabel({
	Parent = healthBack,
	Text = "LIV 78",
	TextSize = 14,
	TextColor3 = THEME.text,
	Size = UDim2.fromScale(1, 1),
})

local coins = frame({
	Name = "Coins",
	Parent = gui,
	BackgroundColor3 = THEME.panel,
	Size = UDim2.fromOffset(150, 36),
	Position = UDim2.new(1, -168, 0, 16),
})
corner(coins, 10)
stroke(coins)
textLabel({
	Parent = coins,
	Text = "1.250 mønter",
	TextSize = 16,
	Size = UDim2.fromScale(1, 1),
})

textLabel({
	Parent = gui,
	Text = ${luaString(gameName)},
	TextSize = 18,
	TextColor3 = Color3.new(1, 1, 1),
	Size = UDim2.fromOffset(240, 28),
	Position = UDim2.new(0.5, 0, 0, 56),
	AnchorPoint = Vector2.new(0.5, 0),
})

local hotbar = frame({
	Name = "Hotbar",
	Parent = gui,
	BackgroundTransparency = 1,
	Size = UDim2.fromOffset(340, 64),
	Position = UDim2.new(0.5, 0, 1, -84),
	AnchorPoint = Vector2.new(0.5, 0),
})

local list = Instance.new("UIListLayout")
list.FillDirection = Enum.FillDirection.Horizontal
list.Padding = UDim.new(0, 8)
list.HorizontalAlignment = Enum.HorizontalAlignment.Center
list.Parent = hotbar

local slots = { "1", "2", "3", "4", "5" }
for _, slot in slots do
	local button = textButton({
		Parent = hotbar,
		Text = slot,
		Name = "Hotbar" .. slot,
		Size = UDim2.fromOffset(60, 60),
		BackgroundColor3 = THEME.panel,
		TextColor3 = THEME.text,
	})
	stroke(button)
end
`,

  rewards: () => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.4,
})

local panel = frame({
	Name = "Rewards",
	Parent = overlay,
	Size = UDim2.fromOffset(760, 280),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)

textLabel({
	Parent = panel,
	Text = "DAGLIGE BELØNNINGER",
	TextSize = 24,
	Size = UDim2.new(1, -32, 0, 48),
	Position = UDim2.fromOffset(16, 10),
	TextXAlignment = Enum.TextXAlignment.Left,
})

local row = frame({
	Name = "Days",
	Parent = panel,
	BackgroundTransparency = 1,
	Size = UDim2.new(1, -32, 0, 180),
	Position = UDim2.fromOffset(16, 72),
})

local list = Instance.new("UIListLayout")
list.FillDirection = Enum.FillDirection.Horizontal
list.Padding = UDim.new(0, 10)
list.Parent = row

local prizes = { "50", "80", "120", "Kiste", "200", "Ædelsten", "500" }
for day, prize in prizes do
	local claimed = day == 1
	local current = day == 2
	local card = frame({
		Name = "Day" .. day,
		Parent = row,
		BackgroundColor3 = current and THEME.accent or THEME.panelAlt,
		Size = UDim2.fromOffset(92, 170),
	})
	corner(card, math.max(8, THEME.radius - 4))
	stroke(card, current and THEME.accent or THEME.stroke)

	textLabel({
		Parent = card,
		Text = "DAG " .. day,
		TextSize = 14,
		TextColor3 = current and THEME.accentText or THEME.muted,
		Size = UDim2.new(1, 0, 0, 28),
		Position = UDim2.fromOffset(0, 12),
	})
	textLabel({
		Parent = card,
		Text = prize,
		TextSize = 18,
		TextColor3 = current and THEME.accentText or THEME.text,
		Size = UDim2.new(1, -8, 0, 48),
		Position = UDim2.fromOffset(4, 52),
	})
	textButton({
		Parent = card,
		Text = claimed and "TAGET" or current and "HENT" or "LÅST",
		Name = "Reward" .. day,
		Size = UDim2.new(1, -12, 0, 34),
		Position = UDim2.new(0, 6, 1, -44),
		TextSize = 13,
		BackgroundColor3 = current and THEME.panel or THEME.panel,
		TextColor3 = THEME.text,
	})
end
`,

  leaderboard: () => `
local overlay = frame({
	Name = "Overlay",
	Parent = gui,
	BackgroundColor3 = Color3.new(0, 0, 0),
	BackgroundTransparency = 0.4,
})

local panel = frame({
	Name = "Leaderboard",
	Parent = overlay,
	Size = UDim2.fromOffset(460, 500),
	Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5),
})
corner(panel)
stroke(panel)

textLabel({
	Parent = panel,
	Text = "RANGLISTE",
	TextSize = 26,
	Size = UDim2.new(1, -32, 0, 52),
	Position = UDim2.fromOffset(16, 8),
	TextXAlignment = Enum.TextXAlignment.Left,
})

local listHost = frame({
	Name = "Rows",
	Parent = panel,
	BackgroundTransparency = 1,
	Size = UDim2.new(1, -32, 1, -80),
	Position = UDim2.fromOffset(16, 64),
})

local layout = Instance.new("UIListLayout")
layout.Padding = UDim.new(0, 8)
layout.SortOrder = Enum.SortOrder.LayoutOrder
layout.Parent = listHost

local players = {
	{ "Nova", "12.400" },
	{ "Pixel", "11.050" },
	{ "Mango", "9.870" },
	{ "Dig", "8.420" },
	{ "Kite", "7.110" },
	{ "Rune", "6.540" },
	{ "Sol", "5.200" },
	{ "Ask", "4.010" },
}

for index, entry in players do
	local row = frame({
		Name = entry[1],
		Parent = listHost,
		BackgroundColor3 = index == 4 and THEME.accent or THEME.panelAlt,
		Size = UDim2.new(1, 0, 0, 44),
	})
	row.LayoutOrder = index
	corner(row, 10)

	textLabel({
		Parent = row,
		Text = "#" .. index,
		TextSize = 16,
		TextColor3 = index == 4 and THEME.accentText or THEME.muted,
		Size = UDim2.fromOffset(48, 44),
		Position = UDim2.fromOffset(8, 0),
	})
	textLabel({
		Parent = row,
		Text = entry[1],
		TextSize = 18,
		TextColor3 = index == 4 and THEME.accentText or THEME.text,
		Size = UDim2.new(1, -140, 1, 0),
		Position = UDim2.fromOffset(56, 0),
		TextXAlignment = Enum.TextXAlignment.Left,
	})
	textLabel({
		Parent = row,
		Text = entry[2],
		TextSize = 16,
		TextColor3 = index == 4 and THEME.accentText or THEME.text,
		Size = UDim2.fromOffset(80, 44),
		Position = UDim2.new(1, -88, 0, 0),
	})
end
`,
};

const kitNames: Record<KitId, string> = {
  menu: "Hovedmenu",
  shop: "Butik",
  inventory: "Inventar",
  settings: "Indstillinger",
  hud: "HUD",
  rewards: "Belonninger",
  leaderboard: "Rangliste",
};

export function generateLuau(kit: KitId, theme: Theme, options: StudioOptions): string {
  const gameName = options.gameName.trim() || "MIT SPIL";
  return `${header(kitNames[kit], theme, { ...options, gameName })}\n${bodies[kit](gameName)}\n`;
}
