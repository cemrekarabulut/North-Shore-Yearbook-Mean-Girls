// The first two case cards are hypothetical. The last retells the film scene.
export const lunchCases = [
  {
    id: 'wednesday',
    clothes: ['cardigan','skirt'],
    title: 'Wednesday at the table',
    frame: 'pink/group',
    prompt: 'It’s Wednesday. A student turns up wearing pink.',
    answer: 'seat',
    explanation: 'Pink is the Wednesday dress code. This look follows it.',
  },
  {
    id: 'friday',
    clothes: ['tee'],
    title: 'The Friday exception',
    frame: 'lunch-invite/01',
    prompt: 'It’s Friday. A student arrives in jeans. Does the table object?',
    answer: 'seat',
    explanation: 'Friday is the day the Plastics allow jeans and track pants.',
  },
  {
    id: 'regina',
    clothes: ['tee'],
    title: 'Regina’s turn',
    frame: 'lunch-refusal/01',
    prompt: 'Regina shows up in sweatpants on a day other than Friday.',
    answer: 'rule',
    explanation:
      'In the film, Gretchen applies the dress code to Regina and turns her away.',
  },
]

export const trialScore = (answers) =>
  lunchCases.filter(({ id, answer }) => answers[id] === answer).length
