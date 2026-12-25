# Design 3, upgraded · Walk into the haveli: Three.js outline (v1)

Status: **waiting for approval. Nothing is built yet.**

**Pitch:** the guest pulls the brass ring, pushes the two peacock doors open with a finger, and walks into the lit courtyard. Scrolling is walking. Each part of the courtyard holds one part of the invitation, and the sky goes from afternoon to night on the way.

**Who it is for:** couples who live in a big city and marry in a heritage haveli over one weekend. Their guests fly in, read on a phone in the office lift, and want five answers fast: when, where, what do I wear, where do I stay, how do I reply.

**What stays from today's design:** the peacock door, lime plaster, indigo, sindoor and brass, Bodoni Moda and Spectral, and the courtyard photo. You called this the best one, so its look is kept.

---

## 1. Three directions considered

| | A. Walk through the haveli (recommended) | B. Doll's-house haveli | C. 3D door only |
|---|---|---|---|
| Idea | Enter by the door, walk the courtyard | A small model palace you turn with a finger | Real 3D door, then today's flat page |
| Signature moment | Pushing the doors open yourself | Opening little windows | The door |
| Weak point | Most work | Small on a phone, feels like a toy | Little change after ten seconds |

## 2. The walk

| Stop | What the guest sees | What they can do |
|---|---|---|
| 1. **Door** | The carved doors with real thickness, studs and brass that catches light. "For the Mehta family" on the plaque | Pull the ring to knock, then drag the doors apart. A tap also opens them |
| 2. **Names** | The doorway passes the camera. Large names stand in the courtyard, partly behind a pillar | Look around by dragging or moving the mouse |
| 3. **Invitation** | The parents' lines on a plain plaster wall. Short, no bordered card | Read |
| 4. **Four functions** | One courtyard, set four ways: mehendi cushions, haldi bowls in morning sun, mandap at night, brunch tables | Pick a function; light, flowers and furniture change. Time, dress colours and directions stay beside it as text |
| 5. **Photos** | An arcade with the six photos hanging between the arches | Walk past, tap one to see it full screen |
| 6. **Getting there** | The photo of the courtyard from the terrace | Flight, train, rooms and map, in one short list |
| 7. **Reply** | A plain form over a dimmed courtyard | Each guest added lights one more diya. Sends on WhatsApp |
| Close | Looking back through the open doors at every lit diya | Share |

The date and a small countdown sit with the names and the calendar button. Normal page scrolling throughout, and nothing important is hidden behind a gesture.

## 3. Changes for city couples

| Now | Proposed |
|---|---|
| Devraj & Gauri, Thakur families, Jamnagar, 4 days | **Arjun & Saanvi**, from Mumbai and Delhi, marrying in **Jaipur**, Fri 19 – Sun 21 November 2027 |
| 5 functions on separate scrolls | 4 over a weekend: Mehendi & sangeet (Fri), Haldi (Sat morning), Baraat & phere (Sat evening), Brunch (Sun) |
| English with Hindi under each heading | English first, with a full Hindi switch |
| "Zenana court", "poshak" | Plain words anyone in the office understands |
| Airport distance only | Which airport, how long by cab, room block, whom to call |

All names, places and times remain dummy data. The Hindi needs a read by a Hindi speaker before a client sees it.

## 4. Overlap check

| Already used | How this stays different |
|---|---|
| Door opener (today's design 3) | Same family on purpose: this is its upgrade. The door becomes solid and follows the finger |
| Three.js cloth (1), toy viewer (2) | Architecture you walk through. No cloth, no held object |
| Guest count adds discs to a stack (2) | **Closest overlap.** Here it lights diyas in the room, which are seen again at the end |

Removed: wooden scroll rods, bordered cards with corner ornaments, arch-shaped photo frames, small labels above headings, fade-up on every section.

## 5. How it is built

- New folder `invitation-3-rajwada/`. Today's Rajwada and its live Vercel site stay untouched until you say to replace them.
- Three.js bundled into the page, as in designs 1 and 2, so the single file still opens from WhatsApp.
- Doors, arches, pillars and diyas are modelled in code. Your existing door and plaster photos supply the surfaces.
- All facts are ordinary page text. Without 3D, or with reduced motion, guests get still pictures and the same information.
- `?g=Mehta-Family` and `?lang=` work as in the other designs.
- Targets, to be measured before I call it done: smooth on a mid-range Android phone, single file under 4 MB, drawing stops when off screen.
- New couple photos would be needed only if you want different faces. The current six can be used.

Skills: `walk-in` (Ghost Gallery approach, a real 3D room walked by scroll), `creative-web-design`, `design-taste-frontend`, `animate`, `choreograph`, `break-ui`.

## 6. Order of work after approval

1. Door and names only, for you to try on your phone.
2. The other stops.
3. Hindi, still version, single file, checks at 390, 768 and 1440 px.

Not done yet: a study of live reference sites. That comes before step 1.

## Update, 25 December 2026
- Functions: each scene now has the real celebration in the courtyard (henna, haldi, pheras, brunch), then a close-up opens through the door's arch. A tap throws petals or haldi.
- Invitation: a curtain of marigold strings lifts into an arch; the strings sway when touched. Travel: lamps light the way from Mumbai and Delhi to the haveli's gate.
- Code for these is in `src/festive.js`; the tap labels and city names are in `src/config.js`.
