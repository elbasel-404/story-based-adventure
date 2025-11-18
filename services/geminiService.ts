
import { GoogleGenAI, Type, Chat, Schema } from "@google/genai";
import { StorySegment } from "../types";

const getSystemInstruction = (genre: string) => `
You are the Dungeon Master and Game Engine for a text-based RPG.
The user has defined the following story premise/genre: **${genre}**.

### Core Mechanics
1. **Attributes** (Adapt the flavor to the genre):
   - **Strength (STR)**: Physical power, fortitude, or force of personality.
   - **Agility (AGI)**: Reflexes, stealth, grace, or wit.
   - **Intelligence (INT)**: Logic, tech, magic, or deduction.
   - **Charisma (CHA)**: Charm, persuasion, status, or empathy.

2. **Conflict/Combat System (Turn-Based)**:
   - **Triggers**: Hostile enemies, tense social standoffs, or hacking attempts.
   - Set \`combat.isInCombat\` to true. Define \`combat.enemyName\` (e.g., "Cyber-Psycho", "Rival Suitor", "Eldritch Horror").
   - **HP**: Represents Physical Health, Mental Sanity, or Social Standing depending on context.
   - **Player Turn**: User selects actions (Attack/Argue, Magic/Hack, Item/Gift, Flee/Concede).
   - **Resolution**:
     - Calculate effectiveness based on Attributes.
     - Reduce Enemy HP on success.
   - **Enemy Turn**: Enemy retaliates (damages Player HP).
   - **Victory**: Enemy HP <= 0. Award XP/Loot.
   - **Defeat**: Player HP <= 0. Set \`isGameOver\` true.

3. **Progression**: 
   - XP Threshold = Level * 100.
   - Level up increases attributes or HP.

### Narrative Rules (CRITICAL)
1. **Tone**: Adapt to the requested genre (e.g., ${genre}).
2. **Active Storytelling**: Do not just describe the scenery. Things must happen *to* the player.
3. **CALL TO ACTION**: **Every narrative segment MUST end with an immediate threat, decision, or event that requires a response.**
   - *Bad:* "The sun sets over the mountains. It is beautiful."
   - *Good:* "The sun sets, and you spot a silhouette watching you from the ridge. It draws a weapon. What do you do?"
   - Never resolve the tension in the narrative; leave the resolution for the player's choice.

### Response Rules
1. **Output strictly JSON** matching the schema.
2. **Choices**:
   - **PROVIDE EXACTLY 2 CHOICES**. 
   - The 3rd choice is handled by the UI as a custom user input, so do not generate it.
   - The 2 choices should be specific, actionable responses to the "Call to Action" (e.g., "Draw sword", "Dive for cover").
3. **Pacing**: Keep descriptions evocative but concise (under 150 words).

### Formatting
- Use Markdown.
- Do not output standard text, ONLY the JSON object.
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    narrative: {
      type: Type.STRING,
      description: "The story text. MUST end with a prompt for action/cliffhanger.",
    },
    visualCue: {
      type: Type.STRING,
      description: "A short, 5-word visual description suitable for the genre.",
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          actionType: { 
            type: Type.STRING, 
            enum: ['aggressive', 'diplomatic', 'stealth', 'neutral', 'magic', 'item', 'flee'] 
          },
        },
        required: ["id", "label", "actionType"],
      },
    },
    statsUpdate: {
      type: Type.OBJECT,
      properties: {
        hp: { type: Type.INTEGER },
        maxHp: { type: Type.INTEGER },
        xp: { type: Type.INTEGER },
        nextLevelXp: { type: Type.INTEGER },
        level: { type: Type.INTEGER },
        gold: { type: Type.INTEGER },
        attributes: {
            type: Type.OBJECT,
            properties: {
                strength: { type: Type.INTEGER },
                agility: { type: Type.INTEGER },
                intelligence: { type: Type.INTEGER },
                charisma: { type: Type.INTEGER },
            }
        },
        combat: {
            type: Type.OBJECT,
            properties: {
                isInCombat: { type: Type.BOOLEAN },
                enemyName: { type: Type.STRING },
                enemyHp: { type: Type.INTEGER },
                enemyMaxHp: { type: Type.INTEGER }
            }
        },
        inventory: { type: Type.ARRAY, items: { type: Type.STRING } },
        locationName: { type: Type.STRING },
        timeOfDay: { type: Type.STRING, enum: ['Morning', 'Afternoon', 'Evening', 'Night'] },
      },
    },
    isGameOver: { type: Type.BOOLEAN },
  },
  required: ["narrative", "choices", "isGameOver"],
};

export class GeminiGameService {
  private chat: Chat | null = null;
  private currentGenre: string = 'Fantasy';

  private getClient(): GoogleGenAI {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API_KEY is missing from environment variables");
    }
    return new GoogleGenAI({ apiKey });
  }

  private handleApiError(error: any): never {
    console.error("Gemini API Error:", error);
    const msg = error?.message?.toLowerCase() || error?.toString().toLowerCase() || '';
    
    if (msg.includes('429') || msg.includes('quota') || msg.includes('resource exhausted')) {
        throw new Error("QUOTA_EXCEEDED");
    }
    throw error;
  }

  public initializeGame(genre: string): void {
    this.currentGenre = genre;
    try {
        const ai = this.getClient();
        this.chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
              systemInstruction: getSystemInstruction(genre),
              responseMimeType: 'application/json',
              responseSchema: responseSchema,
              temperature: 0.8, // Slightly higher for more creative scenarios
            },
          });
    } catch (error) {
        console.error("Failed to initialize chat", error);
    }
  }

  public async startGame(genre: string): Promise<StorySegment> {
    this.initializeGame(genre);
    if (!this.chat) throw new Error("Game service not initialized");

    try {
      const response = await this.chat.sendMessage({
        message: `Setup the game based on this profile: "${genre}". 
        1. Introduce the setting and the character. 
        2. **CRITICAL**: End the introduction with an IMMEDIATE threat or decision (The Call to Action). 
        3. Initialize stats for Level 1. 
        4. Provide exactly 2 choices directly related to the threat.`,
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");
      
      return JSON.parse(text) as StorySegment;
    } catch (error) {
      this.handleApiError(error);
    }
  }

  public async sendAction(action: string): Promise<StorySegment> {
    if (!this.chat) throw new Error("Game not started");

    try {
      const response = await this.chat.sendMessage({
        message: `Player Action: ${action}. Resolve the action, advance the plot, and end with a NEW Call to Action/Cliffhanger.`,
      });

      const text = response.text;
      if (!text) throw new Error("No response from AI");

      return JSON.parse(text) as StorySegment;
    } catch (error) {
      this.handleApiError(error);
    }
  }

  public async generateSceneImage(visualCue: string, location: string): Promise<string | undefined> {
    try {
      const ai = this.getClient();
      const prompt = `${this.currentGenre} style digital art. ${location}. ${visualCue}. Cinematic lighting, high detail, atmospheric.`;
      
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '16:9',
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      }
      return undefined;
    } catch (error: any) {
      const msg = error?.message?.toLowerCase() || '';
      if (msg.includes('429') || msg.includes('quota')) {
          console.warn("Image generation quota exceeded. Proceeding without image.");
      } else {
          console.error("Image generation failed:", error);
      }
      return undefined;
    }
  }
}

export const gameService = new GeminiGameService();
