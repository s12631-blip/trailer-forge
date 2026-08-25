import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import type { TrailerData, SceneShot, Character } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy GoogleGenAI client
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Fallback high quality cinematic generator if Gemini key is missing or offline
function generateFallbackTrailer(
  idea: string,
  genre: string = "Sci-Fi",
  tone: string = "Epic",
  length: string = "60s",
  directorStyle: string = "Hollywood Blockbuster"
): TrailerData {
  const isHorror = genre.toLowerCase().includes("horror") || tone.toLowerCase().includes("dark");
  const isComedy = genre.toLowerCase().includes("comedy") || tone.toLowerCase().includes("funny");

  const title = isHorror
    ? "THE SUB-RED SHADOW"
    : isComedy
    ? "OPERATION: RED DUST DILEMMA"
    : "ECHOES OF THE RED VOID";

  const tagline = isHorror
    ? "Some depths were never meant to be awakened."
    : isComedy
    ? "First contact was supposed to be diplomatic. Nobody told the aliens."
    : "Beneath the red sands lies the secret to humanity's future.";

  const scenesCount = length === "30s" ? 4 : length === "90s" ? 8 : 6;

  const scenes: SceneShot[] = [
    {
      sceneNumber: 1,
      timestamp: "0:00 - 0:10",
      shotType: "Extreme Wide Aerial Tracking Shot",
      setting: "EXT. MARS HORIZON - OLYMPUS MONS - DUSK",
      visualDescription:
        "Vast crimson dust storm swirling across the martian craters. A solitary rover's headlights pierce the ochre haze, revealing a colossal subterranean fissure glowing with bioluminescent cobalt light.",
      voiceoverOrDialogue:
        '"VOICEOVER: For two centuries, we looked up at the stars... searching for signs of intelligent life."',
      speaker: "NARRATOR",
      musicCue: "Low atmospheric analog synth pad oscillating with distant wind hum",
      sfxCue: "[HEAVY WIND WHIP] transitioning into faint rhythmic harmonic hum from the abyss",
      imagePrompt:
        "Cinematic movie still, wide shot of Mars desert with glowing futuristic cavern entrance, lone astronaut rover, dramatic twilight lighting, atmospheric dust, anamorphic lens flare, 8k render, photorealistic cinematic concept art",
      pacing: "slow_build",
    },
    {
      sceneNumber: 2,
      timestamp: "0:10 - 0:22",
      shotType: "Slow Push-In Medium Shot",
      setting: "INT. EXPEDITION COMMAND MODULE - TENSION",
      visualDescription:
        "Astronaut in reflective gold visor helmet stares at seismic telemetry monitors rapidly spiraling out of control. Reflections of ancient glyphs appear on the visor.",
      voiceoverOrDialogue:
        '"DR. ELENA VANCE: Command, whatever is down there... it\'s not geological. It\'s breathing."',
      speaker: "DR. ELENA VANCE",
      musicCue: "Tension riser: solo cello melody joined by distorted bass heartbeat",
      sfxCue: "[RAPID STATIC CRACKLE] on comms, followed by deep hydraulic metallic shudder",
      imagePrompt:
        "Cinematic film still, close-up of astronaut face through gold reflective visor showing alien glowing city reflection, high tension, moody dark sci-fi lighting, 35mm film grain, Blade Runner 2049 aesthetic",
      pacing: "rising_tension",
    },
    {
      sceneNumber: 3,
      timestamp: "0:22 - 0:35",
      shotType: "Steadicam Tracking Through Grand Architecture",
      setting: "INT. THE UNDERGROUND METROPOLIS - THE NEXUS",
      visualDescription:
        "The exploration team steps onto a zero-gravity glass bridge suspended over an impossible subterranean alien city spanning miles, with architecture defying known physics.",
      voiceoverOrDialogue:
        '"CAPTAIN MILLER: This metropolis wasn\'t abandoned. It was sealed. To keep something inside."',
      speaker: "CAPTAIN MILLER",
      musicCue: "Full orchestral strings swell with majestic brass choir and metallic percussion",
      sfxCue: "[MASSIVE BRAAAM HORN BLAST] as towering monoliths activate in sequence",
      imagePrompt:
        "Cinematic movie shot, immense subterranean alien metropolis under Mars, towering monolithic architecture, glowing alien conduits, astronauts in suits standing on glass precipice, awe-inspiring, IMAX scale",
      pacing: "rising_tension",
    },
    {
      sceneNumber: 4,
      timestamp: "0:35 - 0:48",
      shotType: "Rapid Action Whip-Pan Montage",
      setting: "INT. COLLAPSING ARCHIVE / AIRLOCK BREACH",
      visualDescription:
        "Furious action cuts: gravity shifts 90 degrees; ancient guardian constructs awaken with crimson optics; the rover speeds across collapsing subterranean bridges as shockwaves ripple through the dust.",
      voiceoverOrDialogue:
        '"DR. ELENA VANCE: If they breach the surface... Earth is next!"',
      speaker: "DR. ELENA VANCE",
      musicCue: "Furious Hans Zimmer style percussion, driving electronic pulses and aggressive brass hits",
      sfxCue: "[RAPID SUB-BASS BOOMS], energy blast shockwaves, tearing metal, alarms blaring",
      imagePrompt:
        "Action movie cinematic frame, astronaut running from glowing alien energy shockwave in ancient subterranean temple, debris floating in zero-g, intense kinetic motion blur, high contrast cinematic lighting",
      pacing: "rapid_montage",
    },
    {
      sceneNumber: 5,
      timestamp: "0:48 - 0:54",
      shotType: "Extreme Close-Up Cut to Black",
      setting: "EXT. AIRLOCK DOOR - TOTAL SILENCE",
      visualDescription:
        "The airlock slams shut. Outside the reinforced viewport, a colossal silhouette slowly opens eyes of burning white starfire. Cut to black.",
      voiceoverOrDialogue: '"VOICEOVER: ...And now it has found us."',
      speaker: "NARRATOR",
      musicCue: "Abrupt silence drop. Only the sound of an agonizingly slow human heartbeat",
      sfxCue: "[TOTAL AUDIO DROP] -> [DEVASTATING SUBWOOFER THUD HIT]",
      imagePrompt:
        "Dramatic movie trailer climax shot, glowing colossal mysterious alien eye reflected in spaceship airlock viewport, absolute darkness, stark contrast, terrifying cinematic scale",
      pacing: "silence_drop",
    },
    {
      sceneNumber: 6,
      timestamp: "0:54 - 1:00",
      shotType: "Post-Credits Stinger",
      setting: "INT. EARTH MISSION CONTROL - NIGHT",
      visualDescription:
        "A lone operator at Houston receives an incoming transmission. On the screen, thousands of underground signals on Earth begin lighting up identically to Mars.",
      voiceoverOrDialogue: '"MISSION OPERATOR: Sir... it wasn\'t just Mars."',
      speaker: "MISSION OPERATOR",
      musicCue: "Dissonant synth swell crescendo leading directly into the Title Card slam",
      sfxCue: "[GLITCH STINGER SOUND] followed by deafening cinematic anvil strike",
      imagePrompt:
        "Dark thriller scene, mission control room with glowing blue map of Earth showing hundreds of subterranean red warning beacons lighting up, tense operator silhouette, cinematic 4k",
      pacing: "stinger",
    },
  ];

  return {
    id: `trailer-${Date.now()}`,
    title,
    tagline,
    genre: genre as any,
    tone: tone as any,
    length: length as any,
    directorStyle,
    originalIdea: idea,
    synopsis:
      "When a routine geological survey under Mars' highest volcano collapses into a lost billion-year-old metropolis, a divided crew of astro-archaeologists must uncover why the civilization went dark—before the cataclysmic mechanism that destroyed it restarts on Earth.",
    marketingHook:
      "A thrilling collision of Interstellar and Prometheus with the visceral suspense of Alien.",
    characters: [
      {
        name: "Dr. Elena Vance",
        role: "Chief Astro-Archaeologist",
        description:
          "Brilliant, obsessive xenologist who spent 15 years deciphering theoretical alien scripts. Now faces the reality that her life's work is a warning.",
        suggestedCast: "Florence Pugh / Rebecca Ferguson archetype",
        keyQuote: "We weren't invited. We broke in.",
      },
      {
        name: "Captain Marcus Miller",
        role: "Expedition Commander",
        description:
          "Decorated veteran pilot balancing military containment protocols against the survival of his six-person crew.",
        suggestedCast: "Idris Elba / Oscar Isaac archetype",
        keyQuote: "Protocol ended the second the gravity went sideways.",
      },
      {
        name: "KAI-9",
        role: "Synthetic Deep-Core Specialist",
        description:
          "Advanced Android whose neural matrix begins syncing uncontrollably with the alien city's central mainframe.",
        suggestedCast: "Paul Bettany / Tilda Swinton archetype",
        keyQuote: "I am experiencing something new. It is called reverence... and terror.",
      },
    ],
    scenes: scenes.slice(0, scenesCount),
    musicTheme: {
      trackTitle: "Resonance of the Crimson Abyss",
      style: "Hybrid Orchestral & Industrial Dark Ambient",
      tempo: "Slow building 72 BPM up to a thunderous 145 BPM climax",
      instruments: [
        "Distorted Moog Sub-Bass",
        "80-Piece Sotto Voce String Ensemble",
        "Taiko & Anvil Cinematic Percussion",
        "Anamorphic Brass Horn Blasts (BRAAAMS)",
      ],
      climaxMoment:
        "The scene 4 action montage where string staccatos collide with rapid synth pulses and deafening anvil hits.",
      audioVibeDescription:
        "Hans Zimmer meets Jóhann Jóhannsson with bone-rattling low-end sub drops and eerie vocal chants.",
    },
    endingTitleCard: {
      mainText: title,
      subText: "ONLY IN THEATERS AND IMAX 70MM",
      releaseWindow: "THIS HALLOWEEN",
      stingerVoiceover: "They were never alone. And neither are we.",
      stingerShot: "The final transmission signal pulsing across the globe.",
    },
    posterPrompt:
      "Theatrical movie poster for a blockbuster sci-fi thriller, giant glowing alien architecture beneath Mars, solitary astronaut silhouette, bold title typography, high contrast, award-winning cinematic movie poster design",
    createdAt: new Date().toISOString(),
  };
}

// Generate Trailer Concept endpoint
app.post("/api/generate-trailer", async (req: Request, res: Response) => {
  try {
    const { idea, genre = "Sci-Fi", tone = "Epic", length = "60s", directorStyle = "Hollywood Blockbuster" } = req.body;

    if (!idea || typeof idea !== "string" || idea.trim().length === 0) {
      return res.status(400).json({ error: "Please provide a movie idea." });
    }

    const ai = getGenAI();
    if (!ai) {
      console.log("No GEMINI_API_KEY detected, using intelligent fallback trailer concept.");
      const fallback = generateFallbackTrailer(idea, genre, tone, length, directorStyle);
      return res.json(fallback);
    }

    const sceneCountTarget = length === "30s" ? 4 : length === "90s" ? 8 : 6;

    const systemInstruction = `You are a world-class Hollywood Movie Trailer Director and Master Pitch Producer (working with the caliber of Christopher Nolan, Denis Villeneuve, Jordan Peele, and Guillermo del Toro).
Your mission is to take a simple movie idea and forge it into an electrifying, jaw-dropping, high-concept theatrical movie trailer pitch.

Structure requirements:
1. Catchy, memorable, market-tested movie title.
2. Punchy, viral-grade tagline.
3. Compelling 2-3 sentence high-stakes movie synopsis.
4. Main characters with deep archetypes, famous casting archetypes, and killer key quotes.
5. Exactly ${sceneCountTarget} cinematic trailer shots/scenes that follow strict trailer pacing:
   - Scene 1: Hook / atmospheric cold open (slow_build)
   - Scene 2: Inciting incident / question raised (rising_tension)
   - Middle Scenes: Stakes escalation / world reveal / intense character dialogue
   - Penultimate Scene: Rapid montage / action climax with massive audio BRAAAMS (rapid_montage / climax)
   - Final scene before title card: Dramatic blackout / silence drop / chilling final line (silence_drop)
   - Final scene or post-credits: Stinger shot (stinger)
6. Every scene MUST have:
   - Precise timestamp range within the ${length} runtime
   - Specific camera shot type (e.g. Extreme Wide Anamorphic, Dutch Angle Tracking, Macro Close-Up)
   - Visually rich descriptions of lighting, color grading, set design, and motion
   - Specific dramatic Voiceover or Dialogue (e.g. 'NARRATOR: ...' or 'CHARACTER NAME: ...')
   - Exact Music cue description (instruments, mood, tempo)
   - Exact SFX cue description (e.g. [DEEP SUB BASS DROP], [METALLIC SCREECH], [ANVIL SLAM])
   - Detailed image prompt ready for photorealistic cinematic generation.
7. Dynamic Sound Design & Music theme specifications (Hans Zimmer / Ludwig Göransson level).
8. Theatrical Ending title card and release window.`;

    const prompt = `Movie Idea: "${idea.trim()}"
Genre: ${genre}
Tone: ${tone}
Trailer Runtime Length: ${length}
Director Style Reference: ${directorStyle}

Generate the complete Hollywood trailer concept in structured JSON adhering to the specified schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.85,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Punchy, dramatic movie title" },
            tagline: { type: Type.STRING, description: "Cinematic marketing tagline" },
            synopsis: { type: Type.STRING, description: "2-3 sentence movie synopsis" },
            marketingHook: { type: Type.STRING, description: "Comparisons and commercial selling point" },
            characters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  description: { type: Type.STRING },
                  suggestedCast: { type: Type.STRING },
                  keyQuote: { type: Type.STRING },
                },
                required: ["name", "role", "description", "suggestedCast", "keyQuote"],
              },
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  timestamp: { type: Type.STRING, description: "e.g. 0:00 - 0:10" },
                  shotType: { type: Type.STRING, description: "e.g. Extreme Wide Drone Push, Macro Close-Up" },
                  setting: { type: Type.STRING, description: "e.g. EXT. DESERT RUNWAY - DUSK" },
                  visualDescription: { type: Type.STRING, description: "Vivid cinematic visuals, lighting, camera movement" },
                  voiceoverOrDialogue: { type: Type.STRING, description: "Dramatic line with speaker attribution" },
                  speaker: { type: Type.STRING, description: "Name of speaker or NARRATOR" },
                  musicCue: { type: Type.STRING, description: "Music score instrumentation and mood" },
                  sfxCue: { type: Type.STRING, description: "Sound effects like [SUB BASS DROP], [BRAAAM]" },
                  imagePrompt: { type: Type.STRING, description: "Photorealistic prompt for scene image generator" },
                  pacing: {
                    type: Type.STRING,
                    enum: ["slow_build", "rising_tension", "rapid_montage", "climax", "silence_drop", "stinger"],
                  },
                },
                required: [
                  "sceneNumber",
                  "timestamp",
                  "shotType",
                  "setting",
                  "visualDescription",
                  "voiceoverOrDialogue",
                  "speaker",
                  "musicCue",
                  "sfxCue",
                  "imagePrompt",
                  "pacing",
                ],
              },
            },
            musicTheme: {
              type: Type.OBJECT,
              properties: {
                trackTitle: { type: Type.STRING },
                style: { type: Type.STRING },
                tempo: { type: Type.STRING },
                instruments: { type: Type.ARRAY, items: { type: Type.STRING } },
                climaxMoment: { type: Type.STRING },
                audioVibeDescription: { type: Type.STRING },
              },
              required: ["trackTitle", "style", "tempo", "instruments", "climaxMoment", "audioVibeDescription"],
            },
            endingTitleCard: {
              type: Type.OBJECT,
              properties: {
                mainText: { type: Type.STRING },
                subText: { type: Type.STRING },
                releaseWindow: { type: Type.STRING },
                stingerVoiceover: { type: Type.STRING },
                stingerShot: { type: Type.STRING },
              },
              required: ["mainText", "subText", "releaseWindow", "stingerVoiceover", "stingerShot"],
            },
            posterPrompt: { type: Type.STRING, description: "Prompt for theatrical movie poster" },
          },
          required: [
            "title",
            "tagline",
            "synopsis",
            "marketingHook",
            "characters",
            "scenes",
            "musicTheme",
            "endingTitleCard",
            "posterPrompt",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    const result: TrailerData = {
      id: `trailer-${Date.now()}`,
      title: parsed.title || "UNTITLED CINEMATIC PROJECT",
      tagline: parsed.tagline || "Prepare yourself.",
      genre: genre as any,
      tone: tone as any,
      length: length as any,
      directorStyle,
      originalIdea: idea,
      synopsis: parsed.synopsis || "",
      marketingHook: parsed.marketingHook || "",
      characters: parsed.characters || [],
      scenes: parsed.scenes || [],
      musicTheme: parsed.musicTheme || {
        trackTitle: "Cinematic Symphony",
        style: "Hybrid Orchestral",
        tempo: "Dynamic",
        instruments: ["Brass", "Strings", "Sub Bass"],
        climaxMoment: "Final sequence",
        audioVibeDescription: "Dramatic crescendo",
      },
      endingTitleCard: parsed.endingTitleCard || {
        mainText: parsed.title || "COMING SOON",
        subText: "EXPERIENCE IT IN IMAX",
        releaseWindow: "SUMMER 2026",
        stingerVoiceover: "",
        stingerShot: "",
      },
      posterPrompt: parsed.posterPrompt || `Cinematic movie poster for ${parsed.title}`,
      createdAt: new Date().toISOString(),
    };

    res.json(result);
  } catch (error: any) {
    console.error("Error generating trailer with Gemini:", error);
    // Gracefully fallback
    const { idea, genre, tone, length, directorStyle } = req.body;
    const fallback = generateFallbackTrailer(idea || "A mysterious discovery", genre, tone, length, directorStyle);
    res.json(fallback);
  }
});

// Tweak / Modify Trailer endpoint
app.post("/api/tweak-trailer", async (req: Request, res: Response) => {
  try {
    const { trailer, modifier, customInstructions } = req.body;

    if (!trailer) {
      return res.status(400).json({ error: "Missing trailer data to tweak." });
    }

    const ai = getGenAI();
    if (!ai) {
      // Local modification fallback
      const modified = { ...trailer, id: `trailer-${Date.now()}` };
      if (modifier === "scarier") {
        modified.tone = "Dark";
        modified.tagline = "In the dark, nightmares remember your name.";
      } else if (modifier === "funnier") {
        modified.tone = "Funny";
        modified.tagline = "The world is ending. Try to act surprised.";
      } else if (modifier === "more_epic") {
        modified.tone = "Epic";
        modified.tagline = "When empires fall, legends rise.";
      }
      return res.json(modified);
    }

    let tweakInstruction = "";
    if (modifier === "scarier") {
      tweakInstruction =
        "Ramp up psychological dread, uncanny body horror or jump scares, chilling silence drops, and disturbing sound design cues.";
    } else if (modifier === "funnier") {
      tweakInstruction =
        "Infuse sharp comedic timing, hilarious character banter, ironic needle-drops, record scratches, and punchy awkward reactions while keeping the plot intact.";
    } else if (modifier === "more_epic") {
      tweakInstruction =
        "Amplify massive cosmic or mythological stakes, thunderous Hans Zimmer brass BRAAAMS, soaring IMAX-scale aerial shots, and legendary monologue voiceovers.";
    } else if (modifier === "more_emotional") {
      tweakInstruction =
        "Deepen the tragic, heartwarming, or profound human relationship at the center of the story with intimate close-ups and swelling string themes.";
    } else if (modifier === "more_suspenseful") {
      tweakInstruction =
        "Add relentless ticking-clock tension, rapid pulse-pounding rhythm, countdown timers, and sudden twists.";
    } else if (customInstructions) {
      tweakInstruction = `Apply the following custom director adjustment: ${customInstructions}`;
    }

    const prompt = `Here is the current trailer pitch:
Title: "${trailer.title}"
Genre: ${trailer.genre}
Current Tone: ${trailer.tone}
Synopsis: ${trailer.synopsis}
Original Concept: ${trailer.originalIdea}

Current Scenes: ${JSON.stringify(trailer.scenes)}

TWEAK GOAL:
${tweakInstruction}

Update the title, tagline, synopsis, characters, scenes (keeping same number of scenes), and sound design to match this new creative direction! Return in the same structured JSON format.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        temperature: 0.9,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            synopsis: { type: Type.STRING },
            marketingHook: { type: Type.STRING },
            characters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  description: { type: Type.STRING },
                  suggestedCast: { type: Type.STRING },
                  keyQuote: { type: Type.STRING },
                },
                required: ["name", "role", "description", "suggestedCast", "keyQuote"],
              },
            },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  timestamp: { type: Type.STRING },
                  shotType: { type: Type.STRING },
                  setting: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  voiceoverOrDialogue: { type: Type.STRING },
                  speaker: { type: Type.STRING },
                  musicCue: { type: Type.STRING },
                  sfxCue: { type: Type.STRING },
                  imagePrompt: { type: Type.STRING },
                  pacing: {
                    type: Type.STRING,
                    enum: ["slow_build", "rising_tension", "rapid_montage", "climax", "silence_drop", "stinger"],
                  },
                },
                required: [
                  "sceneNumber",
                  "timestamp",
                  "shotType",
                  "setting",
                  "visualDescription",
                  "voiceoverOrDialogue",
                  "speaker",
                  "musicCue",
                  "sfxCue",
                  "imagePrompt",
                  "pacing",
                ],
              },
            },
            musicTheme: {
              type: Type.OBJECT,
              properties: {
                trackTitle: { type: Type.STRING },
                style: { type: Type.STRING },
                tempo: { type: Type.STRING },
                instruments: { type: Type.ARRAY, items: { type: Type.STRING } },
                climaxMoment: { type: Type.STRING },
                audioVibeDescription: { type: Type.STRING },
              },
              required: ["trackTitle", "style", "tempo", "instruments", "climaxMoment", "audioVibeDescription"],
            },
            endingTitleCard: {
              type: Type.OBJECT,
              properties: {
                mainText: { type: Type.STRING },
                subText: { type: Type.STRING },
                releaseWindow: { type: Type.STRING },
                stingerVoiceover: { type: Type.STRING },
                stingerShot: { type: Type.STRING },
              },
              required: ["mainText", "subText", "releaseWindow", "stingerVoiceover", "stingerShot"],
            },
            posterPrompt: { type: Type.STRING },
          },
          required: [
            "title",
            "tagline",
            "synopsis",
            "marketingHook",
            "characters",
            "scenes",
            "musicTheme",
            "endingTitleCard",
            "posterPrompt",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    const result: TrailerData = {
      ...trailer,
      id: `trailer-${Date.now()}`,
      title: parsed.title || trailer.title,
      tagline: parsed.tagline || trailer.tagline,
      synopsis: parsed.synopsis || trailer.synopsis,
      marketingHook: parsed.marketingHook || trailer.marketingHook,
      characters: parsed.characters || trailer.characters,
      scenes: parsed.scenes || trailer.scenes,
      musicTheme: parsed.musicTheme || trailer.musicTheme,
      endingTitleCard: parsed.endingTitleCard || trailer.endingTitleCard,
      posterPrompt: parsed.posterPrompt || trailer.posterPrompt,
      createdAt: new Date().toISOString(),
    };

    res.json(result);
  } catch (error: any) {
    console.error("Error tweaking trailer:", error);
    res.status(500).json({ error: "Failed to tweak trailer", details: error.message });
  }
});

// Scene / Poster image generation endpoint
app.post("/api/generate-image", async (req: Request, res: Response) => {
  try {
    const { prompt, aspectRatio = "16:9" } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const ai = getGenAI();
    if (!ai) {
      // Return high quality curated SVG / SVG Data URI or fallback placeholder
      return res.json({
        imageUrl: `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80`,
      });
    }

    // Try Gemini image generation model
    try {
      const imgResponse = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: {
          parts: [{ text: `${prompt}, cinematic movie still, 8k resolution, 35mm film grain, masterpiece, cinematic color grading` }],
        },
        config: {
          imageConfig: {
            aspectRatio: (aspectRatio as any) || "16:9",
          },
        },
      });

      let foundImage: string | null = null;
      if (imgResponse.candidates?.[0]?.content?.parts) {
        for (const part of imgResponse.candidates[0].content.parts) {
          if (part.inlineData && part.inlineData.data) {
            const mime = part.inlineData.mimeType || "image/png";
            foundImage = `data:${mime};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (foundImage) {
        return res.json({ imageUrl: foundImage });
      }
    } catch (imgErr) {
      console.warn("Gemini image generation unavailable or paid tier required. Using high-res cinematic fallbacks.", imgErr);
    }

    // Return dynamic fallback
    res.json({
      imageUrl: `https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80`,
    });
  } catch (error: any) {
    console.error("Error in generate-image:", error);
    res.json({
      imageUrl: `https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80`,
    });
  }
});

// Setup server and Vite middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🎬 TrailerForge AI Studio server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
