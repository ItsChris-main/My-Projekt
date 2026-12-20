import { createId } from "./ids";
import type { GenerateRequest, Proposal, ScriptFile } from "./types";

function script(
  name: string,
  container: string,
  kind: ScriptFile["kind"],
  source: string,
): ScriptFile {
  return { id: createId("script"), name, container, kind, source };
}

const COIN_SERVER = `-- CoinPickup.server.lua
-- Indsæt som Script i ServerScriptService.
-- Giv hver mønt-part tagget "MekaniklabCoin" i Studio (Tag Editor).

local CollectionService = game:GetService("CollectionService")
local Players = game:GetService("Players")

local COIN_TAG = "MekaniklabCoin"
local REWARD = 1
local RESPAWN_SECONDS = 8

local function getCoins(player: Player): IntValue
	local leaderstats = player:FindFirstChild("leaderstats")
	if not leaderstats then
		leaderstats = Instance.new("Folder")
		leaderstats.Name = "leaderstats"
		leaderstats.Parent = player
	end

	local coins = leaderstats:FindFirstChild("Coins")
	if not coins then
		coins = Instance.new("IntValue")
		coins.Name = "Coins"
		coins.Value = 0
		coins.Parent = leaderstats
	end

	return coins :: IntValue
end

local function hookCoin(coin: Instance)
	if not coin:IsA("BasePart") then
		return
	end

	coin.Touched:Connect(function(hit)
		local character = hit.Parent
		if not character then
			return
		end
		local player = Players:GetPlayerFromCharacter(character)
		if not player then
			return
		end
		if coin:GetAttribute("Collected") then
			return
		end

		coin:SetAttribute("Collected", true)
		getCoins(player).Value += REWARD
		coin.Transparency = 1
		coin.CanCollide = false

		task.delay(RESPAWN_SECONDS, function()
			if coin.Parent then
				coin:SetAttribute("Collected", false)
				coin.Transparency = 0
				coin.CanCollide = true
			end
		end)
	end)
end

Players.PlayerAdded:Connect(getCoins)

for _, coin in CollectionService:GetTagged(COIN_TAG) do
	hookCoin(coin)
end

CollectionService:GetInstanceAddedSignal(COIN_TAG):Connect(hookCoin)
`;

const ROUND_TIMER_SERVER = `-- RoundTimer.server.lua
-- Indsæt som Script i ServerScriptService.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local ROUND_SECONDS = 60
local INTERMISSION_SECONDS = 8

local folder = ReplicatedStorage:FindFirstChild("Mekaniklab")
if not folder then
	folder = Instance.new("Folder")
	folder.Name = "Mekaniklab"
	folder.Parent = ReplicatedStorage
end

local statusValue = folder:FindFirstChild("RoundStatus")
if not statusValue then
	statusValue = Instance.new("StringValue")
	statusValue.Name = "RoundStatus"
	statusValue.Parent = folder
end

local timeValue = folder:FindFirstChild("RoundTime")
if not timeValue then
	timeValue = Instance.new("IntValue")
	timeValue.Name = "RoundTime"
	timeValue.Parent = folder
end

local function setStatus(status: string, seconds: number)
	(statusValue :: StringValue).Value = status
	(timeValue :: IntValue).Value = seconds
end

task.spawn(function()
	while true do
		setStatus("Pause", INTERMISSION_SECONDS)
		for remaining = INTERMISSION_SECONDS, 1, -1 do
			(timeValue :: IntValue).Value = remaining
			task.wait(1)
		end

		setStatus("Runde", ROUND_SECONDS)
		for remaining = ROUND_SECONDS, 1, -1 do
			(timeValue :: IntValue).Value = remaining
			task.wait(1)
		end

		for _, player in Players:GetPlayers() do
			local character = player.Character
			local humanoid = character and character:FindFirstChildOfClass("Humanoid")
			if humanoid then
				humanoid.Health = humanoid.MaxHealth
			end
		end
	end
end)
`;

const ROUND_TIMER_CLIENT = `-- RoundHud.client.lua
-- Indsæt som LocalScript i StarterPlayer > StarterPlayerScripts.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local folder = ReplicatedStorage:WaitForChild("Mekaniklab")
local statusValue = folder:WaitForChild("RoundStatus") :: StringValue
local timeValue = folder:WaitForChild("RoundTime") :: IntValue

local gui = Instance.new("ScreenGui")
gui.Name = "RoundHud"
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")

local label = Instance.new("TextLabel")
label.Name = "Status"
label.AnchorPoint = Vector2.new(0.5, 0)
label.Position = UDim2.fromScale(0.5, 0.04)
label.Size = UDim2.fromOffset(280, 42)
label.BackgroundColor3 = Color3.fromRGB(28, 36, 32)
label.TextColor3 = Color3.fromRGB(244, 239, 230)
label.Font = Enum.Font.GothamBold
label.TextSize = 20
label.Parent = gui

local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 10)
corner.Parent = label

local function refresh()
	label.Text = string.format("%s  ·  %ds", statusValue.Value, timeValue.Value)
end

statusValue.Changed:Connect(refresh)
timeValue.Changed:Connect(refresh)
refresh()
`;

const SHOP_SERVER = `-- CoinShop.server.lua
-- Indsæt som Script i ServerScriptService.
-- Opret en RemoteEvent i ReplicatedStorage ved navn "BuyItem".

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local ITEMS = {
	SpeedBoost = { price = 10, walkSpeed = 24 },
}

local remote = ReplicatedStorage:FindFirstChild("BuyItem")
if not remote then
	remote = Instance.new("RemoteEvent")
	remote.Name = "BuyItem"
	remote.Parent = ReplicatedStorage
end

local function getCoins(player: Player): IntValue?
	local leaderstats = player:FindFirstChild("leaderstats")
	local coins = leaderstats and leaderstats:FindFirstChild("Coins")
	if coins and coins:IsA("IntValue") then
		return coins
	end
	return nil
end

(remote :: RemoteEvent).OnServerEvent:Connect(function(player, itemId)
	if typeof(itemId) ~= "string" then
		return
	end

	local item = ITEMS[itemId]
	if not item then
		return
	end

	local coins = getCoins(player)
	if not coins or coins.Value < item.price then
		return
	end

	coins.Value -= item.price

	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	if humanoid and item.walkSpeed then
		humanoid.WalkSpeed = item.walkSpeed
	end
end)
`;

const SHOP_CLIENT = `-- CoinShop.client.lua
-- Indsæt som LocalScript i StarterPlayer > StarterPlayerScripts.

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local player = Players.LocalPlayer
local remote = ReplicatedStorage:WaitForChild("BuyItem") :: RemoteEvent

local gui = Instance.new("ScreenGui")
gui.Name = "CoinShop"
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")

local button = Instance.new("TextButton")
button.Name = "BuySpeed"
button.AnchorPoint = Vector2.new(1, 1)
button.Position = UDim2.new(1, -24, 1, -24)
button.Size = UDim2.fromOffset(180, 44)
button.BackgroundColor3 = Color3.fromRGB(46, 107, 82)
button.TextColor3 = Color3.fromRGB(255, 255, 255)
button.Font = Enum.Font.GothamBold
button.TextSize = 16
button.Text = "Køb fart (10)"
button.Parent = gui

local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 10)
corner.Parent = button

button.MouseButton1Click:Connect(function()
	remote:FireServer("SpeedBoost")
end)
`;

const CHECKPOINT_SERVER = `-- Checkpoint.server.lua
-- Indsæt som Script i ServerScriptService.
-- Giv checkpoint-parts tagget "MekaniklabCheckpoint".

local CollectionService = game:GetService("CollectionService")
local Players = game:GetService("Players")

local TAG = "MekaniklabCheckpoint"
local lastCheckpoint: { [Player]: CFrame } = {}

local function hookCheckpoint(part: Instance)
	if not part:IsA("BasePart") then
		return
	end

	part.Touched:Connect(function(hit)
		local character = hit.Parent
		if not character then
			return
		end
		local player = Players:GetPlayerFromCharacter(character)
		if not player then
			return
		end
		lastCheckpoint[player] = part.CFrame + Vector3.new(0, 3, 0)
	end)
end

Players.PlayerAdded:Connect(function(player)
	player.CharacterAdded:Connect(function(character)
		local root = character:WaitForChild("HumanoidRootPart") :: BasePart
		local saved = lastCheckpoint[player]
		if saved then
			root.CFrame = saved
		end
	end)
end)

Players.PlayerRemoving:Connect(function(player)
	lastCheckpoint[player] = nil
end)

for _, part in CollectionService:GetTagged(TAG) do
	hookCheckpoint(part)
end

CollectionService:GetInstanceAddedSignal(TAG):Connect(hookCheckpoint)
`;

function genericProposal(prompt: string): Proposal {
  const title = prompt.trim().slice(0, 48) || "Ny mekanik";
  return {
    title,
    plan: [
      "Beskriv mekanikken som én ting, der kan testes i Play-tilstand.",
      "Opret de parts eller UI-elementer, scriptet forventer.",
      "Indsæt server-scriptet i ServerScriptService.",
      "Playtest, og send en opfølgning, hvis noget skal rettes.",
    ],
    scripts: [
      script(
        "Mechanic.server.lua",
        "ServerScriptService",
        "server",
        `-- Mechanic.server.lua
-- Indsæt som Script i ServerScriptService.
-- Demo-udkast ud fra din beskrivelse. Tilpas navne og værdier i Studio.

local Players = game:GetService("Players")

local MECHANIC_NAME = ${JSON.stringify(title)}

local function onCharacter(player: Player, character: Model)
	local humanoid = character:WaitForChild("Humanoid") :: Humanoid
	print(player.Name .. " er klar til: " .. MECHANIC_NAME)
	-- Erstat denne linje med din mekanik, fx en Touch-handler eller ProximityPrompt.
	humanoid:SetAttribute("MekaniklabReady", true)
end

Players.PlayerAdded:Connect(function(player)
	player.CharacterAdded:Connect(function(character)
		onCharacter(player, character)
	end)
end)
`,
      ),
    ],
    uiGuidance:
      "Demo-tilstanden laver kun et simpelt udkast. Hvis din idé har knapper eller en HUD, så bed om det i en opfølgning, når en modelnøgle er sat op.",
    studioNotes:
      "Dette er sample-output fra demo-tilstand, ikke et modelsvar. Indsæt scriptet i ServerScriptService og tjek Output-vinduet i Play.",
  };
}

function coinProposal(): Proposal {
  return {
    title: "Mønter der giver point",
    plan: [
      "Opret en IntValue under leaderstats, så point vises på listen.",
      "Tag mønt-parts med MekaniklabCoin.",
      "Når en spiller rører en mønt, giv 1 point på serveren og skjul mønten.",
      "Lad mønten komme tilbage efter 8 sekunder.",
    ],
    scripts: [script("CoinPickup.server.lua", "ServerScriptService", "server", COIN_SERVER)],
    uiGuidance:
      "Ingen egen HUD er nødvendig. Roblox viser leaderstats automatisk øverst til højre, når mappen hedder leaderstats.",
    studioNotes:
      "Lav en Part, sæt Anchored, og giv den tagget MekaniklabCoin. Dupliker den rundt på banen. Test i Play og se Coins stige.",
  };
}

function timerProposal(): Proposal {
  return {
    title: "Rundetimer med HUD",
    plan: [
      "Kør en løkke på serveren: pause, derefter runde.",
      "Gem status og resterende sekunder i ReplicatedStorage.",
      "Vis tiden i en lille ScreenGui hos hver spiller.",
      "Når runden slutter, nulstil spillernes liv.",
    ],
    scripts: [
      script("RoundTimer.server.lua", "ServerScriptService", "server", ROUND_TIMER_SERVER),
      script(
        "RoundHud.client.lua",
        "StarterPlayerScripts",
        "client",
        ROUND_TIMER_CLIENT,
      ),
    ],
    uiGuidance:
      "Klient-scriptet opretter selv en ScreenGui med et TextLabel øverst på skærmen. Du kan også bygge den manuelt i StarterGui og lade scriptet finde den.",
    studioNotes:
      "Indsæt server-scriptet i ServerScriptService og LocalScriptet i StarterPlayerScripts. Start Play og se timeren skifte mellem Pause og Runde.",
  };
}

function shopProposal(): Proposal {
  return {
    title: "Simpel møntbutik",
    plan: [
      "Lad serveren eje priser og saldo, så klienten ikke kan snyde.",
      "Opret RemoteEvent BuyItem i ReplicatedStorage.",
      "Vis en knap, der beder serveren om at købe SpeedBoost for 10 mønter.",
      "Hvis spilleren har råd, træk mønter og sæt WalkSpeed.",
    ],
    scripts: [
      script("CoinShop.server.lua", "ServerScriptService", "server", SHOP_SERVER),
      script("CoinShop.client.lua", "StarterPlayerScripts", "client", SHOP_CLIENT),
    ],
    uiGuidance:
      "Klient-scriptet laver en knap nederst til højre. Du kan flytte den eller bygge din egen knap og stadig FireServer med \"SpeedBoost\".",
    studioNotes:
      "Butikken forventer, at spilleren allerede har leaderstats.Coins, fx fra mønt-mekanikken. Test køb både med og uden nok mønter.",
  };
}

function checkpointProposal(): Proposal {
  return {
    title: "Checkpoints på banen",
    plan: [
      "Tag checkpoint-parts med MekaniklabCheckpoint.",
      "Gem den seneste CFrame på serveren, når spilleren rører et checkpoint.",
      "Når karakteren spawner igen, flyt den til det gemte punkt.",
    ],
    scripts: [
      script("Checkpoint.server.lua", "ServerScriptService", "server", CHECKPOINT_SERVER),
    ],
    uiGuidance: "Ingen UI er nødvendig. Checkpoints er usynlige for HUD'en og virker via Touch.",
    studioNotes:
      "Lav Parts langs banen, Anchored, og tag dem. Første spawn bruger Studio's SpawnLocation, indtil et checkpoint er rørt.",
  };
}

function extendShop(existing: ScriptFile[]): Proposal {
  const hasCoins = existing.some((item) => item.name.includes("Coin"));
  const proposal = shopProposal();
  if (!hasCoins) {
    proposal.plan.unshift(
      "Projektet har endnu ingen mønter. Tilføj mønt-scriptet, ellers har butikken ingen saldo at trække fra.",
    );
    proposal.scripts.unshift(
      script("CoinPickup.server.lua", "ServerScriptService", "server", COIN_SERVER),
    );
  }
  proposal.title = "Tilføj en møntbutik";
  return proposal;
}

function detectKind(prompt: string): "coin" | "timer" | "shop" | "checkpoint" | "generic" {
  const text = prompt.toLowerCase();
  if (/(butik|shop|køb|buy|pris)/.test(text)) return "shop";
  if (/(timer|runde|round|nedtælling|countdown)/.test(text)) return "timer";
  if (/(checkpoint|tjekpoint|respawn)/.test(text)) return "checkpoint";
  if (/(mønt|coin|point|leaderstat)/.test(text)) return "coin";
  return "generic";
}

export function buildDemoProposal(request: GenerateRequest): Proposal {
  const kind = detectKind(request.prompt);
  const existing = request.project?.scripts ?? [];

  if (existing.length > 0 && kind === "shop") {
    return extendShop(existing);
  }
  if (kind === "coin") return coinProposal();
  if (kind === "timer") return timerProposal();
  if (kind === "shop") return shopProposal();
  if (kind === "checkpoint") return checkpointProposal();

  if (existing.length > 0) {
    const followUp = genericProposal(request.prompt);
    followUp.title = `Opfølgning: ${followUp.title}`;
    followUp.plan = [
      "Behold de scripts, du allerede har accepteret.",
      "Tilføj et lille ekstra script til den nye anmodning.",
      "Playtest begge dele sammen i Studio.",
    ];
    followUp.studioNotes =
      "Demo-opfølgningen tilføjer et ekstra udkast. En modelnøgle giver mere præcise rettelser af de eksisterende scripts.";
    return followUp;
  }

  return genericProposal(request.prompt);
}
