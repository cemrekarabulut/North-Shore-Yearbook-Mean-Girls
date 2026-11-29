// Original marginalia in Regina, Janis, Gretchen and Karen's handwriting, in that order.
export const voices = ['regina', 'janis', 'gretchen', 'karen']
const lines = {
  'film-reel': [
    'Save me the aisle seat.',
    'I kept the torn ticket for my sketchbook.',
    'I wrote down who composed the music.',
    'Does the projectionist get popcorn too?',
  ],
  forecast: [
    'Give sunshine the front page.',
    'Clouds never ask permission to change outfits.',
    'I packed another layer just in case.',
    'Which cloud takes attendance?',
  ],
  'spring-fling': [
    'Gold goes with every invitation.',
    'That crown finally found a practical use.',
    'I kept the program flat so the glitter would stay.',
    'A tiny crown would fit a pencil.',
  ],
  plastics: [
    'Leave a little space around the crown.',
    'Four people and somehow a whole dress code.',
    'I can explain the seating order if anyone asks.',
    'Does a queen bee bring her own honey?',
  ],
  'art-freaks': [
    'The uneven edges look deliberate. I respect that.',
    'Scissors beat a straightedge every single time.',
    'Can I borrow that marker without joining anything?',
    'I like the bits that go outside the lines.',
  ],
  faculty: [
    'Give the chalkboard its own spotlight.',
    'Finally, a board where showing your work is encouraged.',
    'I wrote down the equation twice, just in case.',
    'Do negative numbers get cold?',
  ],
  'george-house': [
    'Guest list first. Snacks second.',
    'Even the fridge has a supporting role.',
    'Should we leave a thank-you note on the counter?',
    'A fridge magnet is a sticker you can move.',
  ],
  aaron: [
    'A memorable date needs no introduction.',
    'Some calendars come with a romantic subplot.',
    'I circled the third. Then I circled the circle.',
    'October has a third every year. That’s convenient.',
  ],
  'the-guys': [
    'I’ll allow a little volume on this page.',
    'Look, the margins have their own backing band.',
    'Wait, are we supposed to clap on this part?',
    'A trophy is like a shiny permanent high five.',
  ],
  'winter-show': [
    'Hold your pose. Even the silence gets an entrance.',
    'When the track quits, the room finds a voice.',
    'If the music stops, look at Cady.',
    'Snow indoors seems much easier on your shoes.',
  ],
  'winter-show/1': [
    'Black gloves make the red look sharper.',
    'The camcorder deserves a credit for attendance.',
    'I checked the trim. Yes, all four match.',
    'Santa must have a very good wardrobe department.',
  ],
  halloween: [
    'Ears do a surprising amount of styling work.',
    'Someone finally dressed for the scary part.',
    'I hope everyone agreed which kind of costume party this was.',
    'Ears on a headband are very easy to feed.',
  ],
  'halloween/1': [
    'That headband earns its close-up.',
    'The veil gets more interesting the longer you look.',
    'I’m keeping these costume labels for next October.',
    'If you take the ears off, where does the mouse go?',
  ],
  'passing-notes': [
    'Pink has an appointment on Wednesday.',
    'Apparently the calendar has a wardrobe budget.',
    'I keep a pink option ready. For scheduling reasons.',
    'Do pink socks know what day it is?',
  ],
  'lunch-table': [
    'Watch the chairs. They tell the story first.',
    'A cafeteria seat with an admissions policy. Naturally.',
    'A spare chair requires more explanation than you’d think.',
    'Does the table get a vote too?',
  ],
  'end-credits': [
    'Someone save the last frame.',
    'I stayed for the glue marks.',
    'Every name belongs on this roll.',
    'Can the projector have a sticker?',
  ],
  rulebook: [
    'A fair verdict deserves a stamp.',
    'Interesting how fast the rules change when the chair is yours.',
    'I put the Friday exception on its own card.',
    'If I wear two ponytails, is that two days?',
  ],
  'lunch-map': [
    'The best table is very easy to locate.',
    'My kind of cartography comes with lunch.',
    'I labelled the seats before anybody could switch.',
    'Maps are nicer when the destination has snacks.',
  ],
  friendship: [
    'A straight line can still carry a lot of history.',
    'Thread is cheaper than explaining every connection aloud.',
    'Please tell me before you move one of these pins.',
    'What happens if two strings become friends?',
  ],
  'back-pocket': [
    'There’s always room for one more good sticker.',
    'Found the pocket where all the side quests live.',
    'I kept the little slips in case we need them later.',
    'A pocket inside a book is a book purse.',
  ],
  contents: [
    'Pick your entrance. Make it count.',
    'An index is just a map wearing nicer shoes.',
    'I saved the page numbers so nobody gets lost.',
    'First page, first choice. Start where you like.',
  ],
}
export const annotations = Object.fromEntries(
  Object.entries(lines).map(([spread, notes]) => [
    spread,
    Object.fromEntries(voices.map((voice, i) => [voice, notes[i]])),
  ]),
)
