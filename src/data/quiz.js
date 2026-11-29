export const names = ['Regina George', 'Gretchen Wieners', 'Karen Smith', 'Cady Heron']
export const portraits = ['regina-george','gretchen-wieners','karen-smith','cady-heron']
export function sharedResult(value) {
  return /^[0-3]$/.test(value ?? '') ? Number(value) : null
}
export function scoreQuiz(choices) {
  const scores = names.map((_, i) => choices.filter(v => v === i).length)
  // Break ties using the most recent choice among the tied characters.
  return [...choices].reverse().find(i => scores[i] === Math.max(...scores)) ?? null
}
export const questions = [
 ['The cafeteria','A new student arrives. What do you do?', ['Offer the best seat','Explain the table rules','Share your snacks','Ask them to join you']],
 ['The talent show','Your group needs an act. Your role?', ['Direct the show','Organize rehearsals','Design the costumes','Try a new talent']],
 ['Locker inspection','Choose your signature locker item.', ['A compact mirror','A pocket planner','Mouse-ear headband','A math notebook']],
 ['Wednesday morning','Your outfit is missing something. What now?', ['Set a new trend','Check the dress code','Add a pink accessory','Borrow a shirt']],
 ['Spring Fling','What makes the perfect ending?', ['A memorable entrance','A night with friends','A spontaneous dance','Sharing the spotlight']],
]
