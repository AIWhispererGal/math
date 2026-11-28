/**
 * The sticker book. A sticker is won by finishing a lesson for the first
 * time; a shiny one by mastering a lesson (every problem with no help).
 * Which sticker you get is a surprise, so the book fills in a different
 * order for every player.
 */
export type Sticker = { id: string; art: string; name: string; set: string; shiny?: boolean };

const pack = (set: string, items: [string, string][], shiny = false): Sticker[] =>
  items.map(([art, name]) => ({ id: `${set}:${name}`.toLowerCase().replace(/\s+/g, "-"), art, name, set, shiny }));

export const STICKER_SETS: { id: string; title: string; note: string }[] = [
  { id: "Animals", title: "Animals", note: "finish lessons to find them" },
  { id: "Space", title: "Space", note: "finish lessons to find them" },
  { id: "Snacks", title: "Snacks", note: "finish lessons to find them" },
  { id: "Play", title: "Play", note: "finish lessons to find them" },
  { id: "Outdoors", title: "Outdoors", note: "finish lessons to find them" },
  { id: "Shiny", title: "Shiny", note: "master a lesson to win one" },
];

export const STICKERS: Sticker[] = [
  ...pack("Animals", [
    ["🦊", "Fox"], ["🐙", "Octopus"], ["🦉", "Owl"], ["🐢", "Turtle"], ["🦖", "T-Rex"], ["🐧", "Penguin"],
    ["🦋", "Butterfly"], ["🐸", "Frog"], ["🦄", "Unicorn"], ["🐝", "Bee"], ["🦥", "Sloth"], ["🐳", "Whale"],
    ["🦔", "Hedgehog"], ["🐼", "Panda"], ["🦜", "Parrot"], ["🐌", "Snail"],
  ]),
  ...pack("Space", [
    ["🚀", "Rocket"], ["🪐", "Ringed planet"], ["🌙", "Moon"], ["☄️", "Comet"], ["🛸", "Saucer"], ["👽", "Alien"],
    ["🌍", "Earth"], ["🔭", "Telescope"], ["🛰️", "Satellite"], ["🌠", "Shooting star"], ["👩‍🚀", "Astronaut"], ["🌞", "Sun"],
  ]),
  ...pack("Snacks", [
    ["🍕", "Pizza"], ["🍩", "Donut"], ["🍉", "Watermelon"], ["🌮", "Taco"], ["🍪", "Cookie"], ["🍓", "Strawberry"],
    ["🧁", "Cupcake"], ["🥨", "Pretzel"], ["🍦", "Ice cream"], ["🥑", "Avocado"], ["🍿", "Popcorn"], ["🧇", "Waffle"],
  ]),
  ...pack("Play", [
    ["🎮", "Controller"], ["🛹", "Skateboard"], ["🎸", "Guitar"], ["⚽", "Soccer ball"], ["🎨", "Paint"], ["🧩", "Puzzle"],
    ["🪁", "Kite"], ["🎧", "Headphones"], ["🏀", "Basketball"], ["🎲", "Dice"], ["🥁", "Drum"], ["🛼", "Roller skate"],
  ]),
  ...pack("Outdoors", [
    ["🌵", "Cactus"], ["🌈", "Rainbow"], ["🍄", "Mushroom"], ["🌻", "Sunflower"], ["⛰️", "Mountain"], ["🌊", "Wave"],
    ["🍁", "Leaf"], ["⛺", "Tent"], ["🔥", "Campfire"], ["❄️", "Snowflake"], ["🌴", "Palm tree"], ["⚡", "Lightning"],
  ]),
  ...pack(
    "Shiny",
    [
      ["🏆", "Trophy"], ["👑", "Crown"], ["💎", "Gem"], ["🐉", "Dragon"], ["🦁", "Lion"], ["🦅", "Eagle"],
      ["🧙", "Wizard"], ["🦸", "Hero"], ["🥇", "Gold medal"], ["🔮", "Crystal ball"], ["🦚", "Peacock"], ["🐯", "Tiger"],
      ["🌋", "Volcano"], ["🎆", "Fireworks"], ["🧠", "Big brain"], ["🪄", "Magic wand"], ["🦈", "Shark"], ["🏰", "Castle"],
      ["🗝️", "Golden key"], ["🧭", "Compass"], ["🎯", "Bullseye"], ["💡", "Bright idea"], ["🦾", "Robot arm"], ["⭐", "Star"],
    ],
    true
  ),
];

export const stickerById = (id: string) => STICKERS.find((s) => s.id === id);

/** A sticker of the right kind that the player does not have yet, or null when the book is full. */
export function drawSticker(owned: string[], shiny: boolean): Sticker | null {
  const left = STICKERS.filter((s) => !!s.shiny === shiny && !owned.includes(s.id));
  return left.length ? left[Math.floor(Math.random() * left.length)] : null;
}
