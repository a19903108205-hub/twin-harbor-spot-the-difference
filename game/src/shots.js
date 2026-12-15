// Deterministic poses for the entry screenshots. Each one is a state a
// player can reach in normal play: mid-hunt with markers down and several
// differences still hiding, a later wave at night, a hint ring showing,
// and the settlement screen at the end of a run.

export function shotSetup(name) {
  switch (name) {
    case "play":
      return { wave: 0, found: 2, score: 1240, lives: 3, time: 47, hints: 3, mode: "playing",
               message: "Nice eye! 3 differences are still hiding." };
    case "night":
      return { wave: 4, found: 4, score: 3860, lives: 2, time: 38, hints: 2, mode: "playing",
               message: "Night Market: the lamps make every color lie a little." };
    case "hint":
      return { wave: 2, found: 3, score: 2150, lives: 3, time: 52, hints: 2, mode: "playing",
               hint: true, message: "Hint ring: one difference is inside the pulsing circle." };
    case "end":
      return { wave: 5, found: 7, score: 6420, lives: 1, time: 0, hints: 0, mode: "over",
               totalFound: 41, clicks: 48,
               message: "Time! The harbor keeps its last secrets tonight." };
    default:
      return null;
  }
}
