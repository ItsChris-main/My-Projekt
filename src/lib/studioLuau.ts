import type { StudioNode, StudioProject } from "../types";
import { hexToRgb } from "./color";

function luaString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
}

function color3(hex: string): string {
  if (hex === "transparent") return "Color3.new(1, 1, 1)";
  const { r, g, b } = hexToRgb(hex);
  return `Color3.fromRGB(${r}, ${g}, ${b})`;
}

function className(node: StudioNode): string {
  if (node.kind === "button") return "TextButton";
  if (node.kind === "label" || node.kind === "logo") return "TextLabel";
  return "Frame";
}

export function generateStudioLuau(project: StudioProject): string {
  const lines = [
    `-- KlarKit Studio: ${project.name}`,
    `-- Logo: ${project.logo.text}`,
    "-- Indsæt som LocalScript under StarterPlayer > StarterPlayerScripts.",
    "",
    'local Players = game:GetService("Players")',
    "local player = Players.LocalPlayer",
    'local playerGui = player:WaitForChild("PlayerGui")',
    "",
    'local old = playerGui:FindFirstChild("KlarKitStudio")',
    "if old then old:Destroy() end",
    "",
    'local gui = Instance.new("ScreenGui")',
    'gui.Name = "KlarKitStudio"',
    "gui.ResetOnSpawn = false",
    "gui.IgnoreGuiInset = true",
    "gui.Parent = playerGui",
    "",
  ];

  project.nodes.forEach((node, index) => {
    const varName = `node${index + 1}`;
    lines.push(`local ${varName} = Instance.new("${className(node)}")`);
    lines.push(`${varName}.Name = ${luaString(node.name)}`);
    lines.push(`${varName}.BackgroundColor3 = ${color3(node.bg === "transparent" ? "#000000" : node.bg)}`);
    lines.push(`${varName}.BackgroundTransparency = ${node.bg === "transparent" || node.kind === "label" ? 1 : 0}`);
    lines.push(`${varName}.BorderSizePixel = 0`);
    lines.push(`${varName}.Position = UDim2.fromOffset(${Math.round(node.x)}, ${Math.round(node.y)})`);
    lines.push(`${varName}.Size = UDim2.fromOffset(${Math.round(node.w)}, ${Math.round(node.h)})`);
    if (node.kind !== "frame") {
      lines.push(`${varName}.Text = ${luaString(node.kind === "logo" ? project.logo.text : node.text)}`);
      lines.push(`${varName}.TextColor3 = ${color3(node.color)}`);
      lines.push(`${varName}.TextScaled = true`);
      lines.push(`${varName}.Font = Enum.Font.GothamBold`);
    }
    if (node.kind === "button") {
      lines.push(`${varName}.AutoButtonColor = true`);
      lines.push(`${varName}.MouseButton1Click:Connect(function()`);
      lines.push(`\tprint("[KlarKit]", ${luaString(node.name)})`);
      lines.push("end)");
    }
    lines.push(`${varName}.Parent = gui`);
    lines.push(`local corner${index + 1} = Instance.new("UICorner")`);
    lines.push(`corner${index + 1}.CornerRadius = UDim.new(0, ${Math.round(node.radius)})`);
    lines.push(`corner${index + 1}.Parent = ${varName}`);
    lines.push("");
  });

  return lines.join("\n");
}
