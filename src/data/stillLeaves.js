// Each turn has a paper preview with the headings and principal prints of one leaf.
const previews = {
  contents: [['Contents'], ['Class Index']],
  plastics: [
    ['The Plastics', 'plastics/group'],
    ['At the table', 'regina-george/portrait'],
  ],
  'art-freaks': [
    ['The Art Freaks', 'art-freaks/group'],
    ['In the margins', 'janis-ian/portrait'],
  ],
  faculty: [
    ['Faculty Lounge', 'faculty/group'],
    ['Staff desk', 'sharon-norbury/portrait'],
  ],
  'george-house': [
    ['At the George House', 'george-house/group'],
    ['Family album', 'june-george/portrait'],
  ],
  aaron: [
    ['Aaron Samuels', 'aaron/group'],
    ['One row ahead', 'aaron-samuels/portrait'],
  ],
  'the-guys': [
    ['After the Bell', 'the-guys/group'],
    ['Two entries, one flyer', 'kevin-gnapoor/portrait'],
  ],
  friendship: [['Friendship Threads'], ['The fallout']],
  'lunch-table': [
    ['The Lunch Table', 'lunch-invite/01'],
    ['You can’t sit with us!', 'lunch-refusal/01'],
  ],
  halloween: [
    ['Halloween Party', 'halloween/arrival'],
    ['Costume snapshots', 'halloween/karen-mouse'],
  ],
  'passing-notes': [['Wear Pink', 'pink/group'], ['The Fitting Room']],
  rulebook: [['Lunch Table Trial'], ['The verdict']],
  forecast: [['Karen’s Forecast', 'lunch-invite/06'], ['Four-day outlook']],
  'winter-show': [
    ['Winter Talent Show', 'winter/stage'],
    ['Through Mom’s lens', 'winter/audience'],
  ],
  'spring-fling': [
    ['Spring Fling', 'spring-fling/on-stage'],
    ['Share the spotlight', 'spring-fling/crowd'],
  ],
  'film-reel': [['The Film Reel'], ['Where to watch']],
  'back-pocket': [['Back Pocket'], ['Behind the pages']],
  'end-credits': [['End credits'], ['Behind the film strip']],
}

export function stillLeafContent(spread, leafIndex) {
  const [title, photo] = previews[spread.id]?.[leafIndex] ?? [spread.title]
  return { title, photo }
}
