// The string board expresses editorial interpretations of relationships on screen.
// Every connection points to another entry so a reader can follow the thread.
export const profiles = {
  'regina-george': {
    label: 'Queen bee',
    group: 'The Plastics',
    bio: 'Regina can turn a lunch invitation into a promotion. She keeps her friends close enough to watch them, then discovers how quickly their rules can be turned against her.',
    threads: [
      [
        'gretchen-wieners',
        'Inner circle',
        'Regina relies on Gretchen to remember the rules.',
      ],
      ['cady-heron', 'Rival', 'Cady challenges the person who invited her.'],
    ],
  },
  'cady-heron': {
    label: 'The new girl',
    group: 'North Shore',
    bio: 'Cady enters public school with a mathematician’s eye for patterns. Learning how the Plastics operate is easy. Recognizing when she has started to think like them takes longer.',
    threads: [
      ['janis-ian', 'First friend', 'Janis gives Cady a map and a seat.'],
      [
        'aaron-samuels',
        'Crush',
        'Cady hides her calculus skills around Aaron.',
      ],
    ],
  },
  'karen-smith': {
    label: 'The weather girl',
    group: 'The Plastics',
    bio: 'Karen takes things at face value, even when everybody else is calculating the social cost. At Halloween, a pair of mouse ears is all the explanation she thinks anyone needs.',
    threads: [
      [
        'gretchen-wieners',
        'Lunch partners',
        'They enforce the dress code together.',
      ],
      [
        'regina-george',
        'Uneasy loyalty',
        'The sweatpants incident tests Karen’s loyalty.',
      ],
    ],
  },
  'gretchen-wieners': {
    label: 'Keeper of secrets',
    group: 'The Plastics',
    bio: 'Knowing everybody’s business makes Gretchen indispensable and anxious. Even a tiny change in the order of a dance routine can feel like a demotion.',
    threads: [
      [
        'regina-george',
        'Frenemy',
        'Regina’s approval comes with changing conditions.',
      ],
      [
        'jason',
        'Uncertain crush',
        'Jason’s attention makes Gretchen uncertain.',
      ],
    ],
  },
  'sharon-norbury': {
    label: 'Mathletes adviser',
    group: 'Faculty',
    bio: 'Ms. Norbury spots Cady’s talent before Cady is ready to own it. When rumors escape the Burn Book, she asks the students to take responsibility for the harm their words have caused.',
    threads: [
      ['cady-heron', 'Mentor', 'Norbury notices Cady’s talent for maths.'],
      [
        'ron-duvall',
        'Colleague',
        'Duvall asks Norbury to guide the gym discussion.',
      ],
    ],
  },
  'aaron-samuels': {
    label: 'October third',
    group: 'North Shore',
    bio: 'A casual question about the date makes Aaron unforgettable to Cady. His history with Regina complicates a connection that begins one desk apart.',
    threads: [
      ['cady-heron', 'Chemistry', 'Aaron and Cady start one desk apart.'],
      [
        'regina-george',
        'Exes',
        'Halloween brings Aaron and Regina back together.',
      ],
    ],
  },
  'janis-ian': {
    label: 'Art-room strategist',
    group: 'North Shore',
    bio: 'Janis draws the map of North Shore and knows exactly where everyone sits. Her friendship with Cady starts with an open seat and grows complicated when an old grievance becomes a shared project.',
    threads: [
      [
        'damian-leigh',
        'Best friend',
        'Damian stays close through the fallout.',
      ],
      [
        'regina-george',
        'Old wound',
        'Their history shapes Janis’s view of the Plastics.',
      ],
    ],
  },
  'damian-leigh': {
    label: 'In the spotlight',
    group: 'North Shore',
    bio: 'Damian has a performer’s timing and a friend’s instinct for noticing discomfort. He welcomes Cady, sticks by Janis and steps into the winter-show spotlight on his own terms.',
    threads: [
      ['janis-ian', 'Best friend', 'Janis and Damian welcome Cady together.'],
      [
        'cady-heron',
        'Growing distance',
        'He notices Cady spending more time with the Plastics.',
      ],
    ],
  },
  'kylie-george': {
    label: 'Living-room dancer',
    group: 'George family',
    bio: 'Regina’s little sister dances along with the television at home. Her brief appearance offers a glimpse of the household beyond the school’s social hierarchy.',
    threads: [
      ['regina-george', 'Big sister', 'They share a home.'],
      ['june-george', 'Mother', 'June welcomes friends while Kylie dances.'],
    ],
  },
  jason: {
    label: 'The lunch-table flirt',
    group: 'North Shore',
    bio: 'Jason moves in the same social circle as Gretchen. His attempt to get Cady’s attention at lunch gives Regina a chance to demonstrate who controls the conversation.',
    threads: [
      [
        'gretchen-wieners',
        'Complicated',
        'Jason’s flirting draws attention at lunch.',
      ],
      [
        'regina-george',
        'Checked at lunch',
        'Regina shuts down his flirtation at lunch.',
      ],
    ],
  },
  'june-george': {
    label: 'The camcorder mom',
    group: 'George family',
    bio: 'June George wants to be included in her daughter’s world. Her camcorder at the winter show catches her enthusiasm for the performance and for being seen enjoying it.',
    threads: [
      ['regina-george', 'Daughter', 'June wants a place in Regina’s world.'],
      ['kylie-george', 'Daughter', 'Kylie dances in the Georges’ living room.'],
    ],
  },
  'kevin-gnapoor': {
    label: 'Mathletes captain',
    group: 'North Shore',
    bio: 'Kevin takes both the math team and his music seriously. He invites Cady to compete and takes his own turn at the microphone during the winter talent show.',
    threads: [
      ['cady-heron', 'Teammate', 'He sees what Cady can do at competition.'],
      ['sharon-norbury', 'Team adviser', 'Norbury advises the Mathletes.'],
    ],
  },
  'ron-duvall': {
    label: 'Principal’s office',
    group: 'Faculty',
    bio: 'Principal Duvall has to deal with the very public aftermath of a private notebook. Getting everyone into the gym is only the first step toward restoring order.',
    threads: [
      [
        'sharon-norbury',
        'Trusted colleague',
        'He turns to Norbury during the assembly.',
      ],
      [
        'regina-george',
        'Student',
        'Regina’s notebook becomes a problem for the whole school.',
      ],
    ],
  },
}

// Short verified excerpts only. See QUOTES_TO_VERIFY.md for speakers and scenes.
export const quotations = {
  'regina-george': 'What is fetch?', // Regina, discussing Gretchen’s new word.
  'karen-smith': 'I’m a mouse, duh.', // Karen, Halloween party.
  'gretchen-wieners': 'You can’t sit with us!', // Gretchen, sweatpants at lunch.
  'damian-leigh': 'She doesn’t even go here!', // Damian, gym assembly.
  'cady-heron': 'The limit does not exist!', // Cady, Mathletes final.
}
