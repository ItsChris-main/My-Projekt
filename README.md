# Mekaniklab

Mekaniklab er et lille web-arbejdsrum til Roblox-mekanikker. Du beskriver et spil eller én mekanik med almindelige ord. Assistenten svarer med en kort plan, Luau-scripts og simpel UI-vejledning. Du kan acceptere, redigere eller afvise forslaget, sende opfølgninger til det samme projekt og kopiere eller eksportere scriptene til Roblox Studio.

Dette er en første arbejdende version. Den kører i browseren og gemmer det aktuelle projekt i browsersessionen. Den åbner ikke Roblox Studio, bygger ikke maps og udgiver ikke spil.

## Kør lokalt

```bash
npm install
npm run dev
```

Åbn [http://localhost:3000](http://localhost:3000).

## Model og demo-tilstand

Hvis miljøet har en modelnøgle, bruger serveren den. Appen kigger efter disse miljøvariabler, i denne rækkefølge:

- `OPENAI_API_KEY`
- `XAI_API_KEY`
- `GROQ_API_KEY`
- `OPENROUTER_API_KEY`
- `ANTHROPIC_API_KEY`
- `GEMINI_API_KEY` eller `GOOGLE_API_KEY`

Valgfrit: `MEKANIKLAB_MODEL` overstyrer modelnavnet.

Sæt nøglen som miljøvariabel på den maskine eller host, der kører appen. Indsæt den ikke i chatten, og commit den ikke.

Hvis ingen nøgle findes, starter Mekaniklab i **demo-tilstand**. Flowet virker stadig: prompt, plan, scripts, acceptér/rediger/afvis, opfølgning og eksport. Outputtet er sample-scripts til kendte mekanikker som mønter, rundetimer, butik og checkpoints, ikke et live modelsvar.

## Sådan bruges det

1. Skriv en mekanik, fx mønter der giver point.
2. Gennemgå planen og scriptene.
3. Acceptér, rediger eller afvis.
4. Send en opfølgning for at rette eller udvide det samme projekt.
5. Kopiér et script, kopiér alle, eller eksportér en zip med en Studio-vejledning.
6. Indsæt scriptene i de containere, der står ved hvert script, og test i Play.

## Afgrænsning

Mekaniklab hjælper kun med scripts til dit eget sted i Roblox Studio. Den skriver ikke exploits, injectors eller noget, der omgår Roblox’ beskyttelse.
