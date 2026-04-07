import { db, dreamsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SEED_USER_ID = "seed_demo_user";

const dreams = [
  {
    title: "The Glass Tower",
    content: "I stood at the base of an impossibly tall tower made entirely of glass. Every floor reflected a different version of myself — younger, older, wiser, afraid. I climbed until the air grew thin and the city below dissolved into stars. At the top, a door opened onto nothing but light.",
    dreamedAt: "2026-03-31",
    mood: "Awe",
    lucid: false,
    emotions: ["Awe", "Wonder", "Vertigo"],
    archetypes: ["The Hero", "The Self"],
    symbols: ["Tower", "Glass", "Reflection", "Light", "Door"],
    interpretation: "The glass tower represents the self's ascent toward individuation — each reflected floor a different persona worn throughout life. Jung would recognize the climb as the hero's journey inward, confronting facets of the shadow on each level. The door opening onto light is a classic threshold symbol: the boundary between the known ego and the vast unconscious. The dissolving city below signals release from the persona — the social mask is falling away as you approach the Self.",
    imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "glass-tower-demo-001",
    analysisStatus: "complete" as const,
  },
  {
    title: "Ocean of Clocks",
    content: "The sea was made of clocks — thousands of them, ticking in rhythm with the waves. I swam through them, their hands spinning backward. A lighthouse in the distance was shaped like an hourglass, and the keeper inside had no face, only a ticking mechanism where eyes should be.",
    dreamedAt: "2026-04-01",
    mood: "Anxiety",
    lucid: false,
    emotions: ["Anxiety", "Urgency", "Curiosity"],
    archetypes: ["The Shadow", "The Keeper"],
    symbols: ["Clock", "Ocean", "Lighthouse", "Hourglass", "Time"],
    interpretation: "Water in Jungian psychology represents the unconscious — here it is made of time itself, suggesting a deep preoccupation with mortality or missed opportunities. The backward-spinning hands indicate the dreamer's desire to reverse past decisions. The faceless lighthouse keeper is a shadow figure: the part of the psyche that governs time and responsibility, but remains unseen and unacknowledged. This dream speaks to a confrontation with finite time and the anxiety of choices unmade.",
    imageUrl: "https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "ocean-clocks-demo-002",
    analysisStatus: "complete" as const,
  },
  {
    title: "The Silver Forest",
    content: "I walked barefoot through a forest where every tree was made of silver. The leaves rang like bells in a wind I couldn't feel. An old woman sat weaving between the roots, weaving something from moonlight. She didn't look up but said: 'You already know the way.'",
    dreamedAt: "2026-04-02",
    mood: "Peace",
    lucid: false,
    emotions: ["Peace", "Longing", "Clarity"],
    archetypes: ["The Sage", "The Great Mother"],
    symbols: ["Silver", "Forest", "Moon", "Weaving", "Path"],
    interpretation: "Silver is the alchemical metal of the moon — a symbol of intuition, reflection, and the feminine principle. The bell-like forest suggests sacred space: a place beyond ordinary consciousness. The weaving old woman is the Great Mother archetype, specifically the Moira — weaving the threads of fate. Her words 'You already know the way' are the unconscious speaking directly: the dreamer already possesses the inner wisdom they seek. This is an anima dream of deep reassurance.",
    imageUrl: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "silver-forest-demo-003",
    analysisStatus: "complete" as const,
  },
  {
    title: "Falling Through Stars",
    content: "I fell upward — or maybe the stars fell downward around me. I wasn't afraid. Each star I passed through felt warm, like a memory I'd forgotten. One was my grandmother's kitchen. One was the smell of summer rain. Eventually I landed softly in a field of phosphorescent grass that hummed.",
    dreamedAt: "2026-04-03",
    mood: "Wonder",
    lucid: true,
    emotions: ["Wonder", "Nostalgia", "Peace"],
    archetypes: ["The Child", "The Self"],
    symbols: ["Stars", "Falling", "Memory", "Light", "Field"],
    interpretation: "The reversal of gravity — falling upward — is a classic lucid dream marker and signals the dissolution of normal ego constraints. Each star containing a memory suggests the unconscious is mapping the dreamer's emotional biography through cosmic metaphor. Phosphorescent grass represents the living, glowing nature of the unconscious when approached without fear. This is one of Jung's most valued dream types: the numinous experience, where the dreamer touches something larger than themselves and returns transformed.",
    imageUrl: "https://images.unsplash.com/photo-1517999144091-3d9dca6d1e43?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: false,
    shareToken: "falling-stars-demo-004",
    analysisStatus: "complete" as const,
  },
  {
    title: "The Library of Forgotten Names",
    content: "An infinite library where every book contained only one word: a name. I searched desperately for a specific book but couldn't remember whose name I was looking for. A librarian with moth wings told me the book I sought was the one I was standing on. I looked down — I was the floor.",
    dreamedAt: "2026-04-01",
    mood: "Curiosity",
    lucid: false,
    emotions: ["Curiosity", "Urgency", "Revelation"],
    archetypes: ["The Scholar", "The Trickster"],
    symbols: ["Library", "Names", "Book", "Floor", "Wings"],
    interpretation: "Libraries are repositories of the collective unconscious — accumulated human knowledge and story. Books of names suggest identity itself is what the dreamer seeks. The moth-winged librarian is a trickster figure: the archetype that reveals truth through paradox and riddle. The revelation that the dreamer IS the floor — the foundation others walk upon — points to a deeply unacknowledged self-worth or support role in life. The name they've forgotten is their own.",
    imageUrl: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "library-names-demo-005",
    analysisStatus: "complete" as const,
  },
  {
    title: "The River That Remembered",
    content: "I swam in a river that played memories like a film — not my own memories, but my mother's. I watched her as a child, fearless and laughing. The water grew colder as the memories grew older until I reached a scene I had never seen: her standing at a door I recognized as mine.",
    dreamedAt: "2026-04-02",
    mood: "Melancholy",
    lucid: false,
    emotions: ["Melancholy", "Tenderness", "Recognition"],
    archetypes: ["The Great Mother", "The Child"],
    symbols: ["River", "Memory", "Water", "Door", "Child"],
    interpretation: "Water flowing backward through ancestral memory is a profound symbol of the personal and collective unconscious merging. Seeing a parent's childhood is the psyche's attempt to understand the wounds inherited across generations — what Jung called the 'family unconscious.' Your mother standing at your door is a reconciliation image: the lineage coming forward to meet the present self. This dream suggests important intergenerational healing work is occurring, possibly beneath waking awareness.",
    imageUrl: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "river-memory-demo-006",
    analysisStatus: "complete" as const,
  },
  {
    title: "Eclipse Over the Desert",
    content: "I stood in an endless red desert as the moon crossed the sun. Instead of darkness, the eclipse produced a third light — violet and humming. Animals from different eras walked toward it: a mammoth, a tiger, something with wings I had no name for. I followed.",
    dreamedAt: "2026-04-03",
    mood: "Transcendence",
    lucid: false,
    emotions: ["Awe", "Reverence", "Courage"],
    archetypes: ["The Hero", "The Animal"],
    symbols: ["Eclipse", "Desert", "Animals", "Violet", "Journey"],
    interpretation: "The eclipse is one of humanity's most powerful archetypal symbols — the union of solar (conscious, masculine) and lunar (unconscious, feminine) principles. The tertium non datur — the violet third light produced by their union — is Jung's concept of the transcendent function: something new arising from the synthesis of opposites. The procession of animals across geological time represents the vast depth of the collective unconscious, stretching beyond human history into instinct itself. Following them is an act of great psychic courage.",
    imageUrl: "https://images.unsplash.com/photo-1479502806991-251c94be6f15?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: false,
    shareToken: "eclipse-desert-demo-007",
    analysisStatus: "complete" as const,
  },
  {
    title: "The Room That Breathed",
    content: "My childhood bedroom was alive — the walls expanded and contracted slowly like lungs. My old toys were watching me, not with menace but with grief. Under my childhood bed was a door to a room I had never seen but felt I had always lived in. It smelled like the first day of autumn.",
    dreamedAt: "2026-03-30",
    mood: "Nostalgia",
    lucid: false,
    emotions: ["Nostalgia", "Grief", "Recognition"],
    archetypes: ["The Child", "The Shadow"],
    symbols: ["Room", "Breath", "Toys", "Door", "Autumn"],
    interpretation: "A breathing room is the dreamer's inner world made literal — the psyche itself breathing, alive and animate. Childhood toys watching with grief are the abandoned aspects of the inner child: creative impulses, playfulness, and wonder that were set aside as the persona developed. The door beneath the childhood bed is the entrance to the personal unconscious: it smells of autumn because the psyche is registering a time of harvest, of gathering what was left behind. This is an invitation to reclaim something essential.",
    imageUrl: "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "breathing-room-demo-008",
    analysisStatus: "complete" as const,
  },
  {
    title: "Voices in the Crystal",
    content: "I held a crystal that contained entire cities — not tiny, but somehow vast within its facets. The people inside spoke in languages I'd never heard but fully understood. One of them pressed their hand to the crystal wall from the inside and I pressed mine from the outside. The warmth was real.",
    dreamedAt: "2026-04-04",
    mood: "Mystery",
    lucid: false,
    emotions: ["Wonder", "Connection", "Longing"],
    archetypes: ["The Oracle", "The Anima"],
    symbols: ["Crystal", "Cities", "Language", "Touch", "Glass"],
    interpretation: "The crystal is one of the oldest symbols of the transpersonal — a vessel for vision and the numinous. Containing whole cities suggests the dreamer holds the collective within them: they are more expansive inside than their waking self admits. The unknown languages understood completely is a symbol of the deeper mind, which speaks in image and feeling rather than words. The shared touch through glass is the contact between the personal self and the anima — the inner figure that bridges the personal and collective unconscious. This dream radiates the hunger for authentic connection.",
    imageUrl: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: false,
    shareToken: "crystal-voices-demo-009",
    analysisStatus: "complete" as const,
  },
  {
    title: "The Garden at the End of Language",
    content: "A garden where every flower was a word I'd forgotten how to say. I walked through sentences in bloom, past a metaphor growing up a trellis, past a silence shaped like a willow. A child I recognized as myself at age seven handed me a flower. When I took it, I remembered something I've never known.",
    dreamedAt: "2026-04-05",
    mood: "Peace",
    lucid: false,
    emotions: ["Peace", "Clarity", "Longing"],
    archetypes: ["The Child", "The Self"],
    symbols: ["Garden", "Flowers", "Language", "Child", "Memory"],
    interpretation: "Language and nature merging in a garden suggests the dreamer's creative or expressive life is flowering — or yearning to. Forgotten words as flowers indicates latent gifts waiting to be recovered. The silence shaped like a willow is the negative space of expression: what hasn't been said holds its own beauty. The seven-year-old self offering a flower is a profound individuation image. Seven is the age of reason, the first threshold of selfhood. What you receive from that child is a piece of your original nature — pre-conditioning, pre-persona — that has been waiting to be welcomed home.",
    imageUrl: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&h=400&fit=crop",
    isPublic: true,
    isAnonymous: true,
    shareToken: "garden-language-demo-010",
    analysisStatus: "complete" as const,
  },
];

async function seed() {
  console.log("🌙 Seeding NightLog demo dreams...\n");

  let inserted = 0;
  let skipped = 0;

  for (const dream of dreams) {
    const existing = await db
      .select({ id: dreamsTable.id })
      .from(dreamsTable)
      .where(eq(dreamsTable.shareToken, dream.shareToken));

    if (existing.length > 0) {
      console.log(`  ⏭  Skipped "${dream.title}" (already exists)`);
      skipped++;
      continue;
    }

    await db.insert(dreamsTable).values({
      userId: SEED_USER_ID,
      title: dream.title,
      content: dream.content,
      dreamedAt: dream.dreamedAt,
      mood: dream.mood,
      lucid: dream.lucid,
      emotions: dream.emotions,
      archetypes: dream.archetypes,
      symbols: dream.symbols,
      interpretation: dream.interpretation,
      imageUrl: dream.imageUrl,
      isPublic: dream.isPublic,
      isAnonymous: dream.isAnonymous,
      shareToken: dream.shareToken,
      analysisStatus: dream.analysisStatus,
    });

    console.log(`  ✓  Inserted "${dream.title}"`);
    inserted++;
  }

  console.log(`\n✨ Done! ${inserted} inserted, ${skipped} skipped.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
