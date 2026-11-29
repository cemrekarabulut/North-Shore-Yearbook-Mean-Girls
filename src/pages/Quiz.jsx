import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MediaSlot } from '../components/book/MediaSlot'
import { names, portraits, questions, sharedResult, scoreQuiz } from '../data/quiz'
import './quiz-v12.css'
import '../living-book.css'
const traits = ['Confident · decisive · ambitious','Organized · loyal · observant','Playful · spontaneous · optimistic','Curious · adaptable · welcoming']
const notes = ['You bring a plan and a strong presence.','You remember the details that everyone else misses.','You find fun in unexpected places.','You make room for new people and new ideas.']
export function Quiz() {
  const [params,setParams] = useSearchParams()
  const result = sharedResult(params.get('result'))
  const [started,setStarted] = useState(false)
  const [choices,setChoices] = useState([])
  const [copied,setCopied] = useState(false)
  const step = choices.length
  function choose(i) {
    const next = [...choices,i]
    if(next.length === questions.length) { setParams({result:String(scoreQuiz(next))}); setChoices([]) }
    else setChoices(next)
  }
  function reset() { setParams({}); setChoices([]); setStarted(true); setCopied(false) }
  return <section className="plastic-magazine">
    <header className="mag-masthead"><span>NORTH SHORE • SPECIAL ISSUE</span><span>2004 / PERSONALITY FILE</span></header>
    <h1>Which Plastic are you?</h1>
    {result !== null ? <div className="mag-result collectible-pass" data-plastic={result} aria-live="polite">
      <MediaSlot id={portraits[result]+'/portrait'} caption={names[result]} />
      <div><span className="collection-number">COLLECTOR CARD 0{result+1} / 04</span><span className="mag-stamp">MATCH FOUND ★</span><span className="quiz-pass">NORTH SHORE / PERSONALITY PASS</span><h2>{names[result]}</h2><p>{traits[result]}</p><p>{notes[result]}</p><button className="paper-link" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setCopied(true)}catch{setCopied(false)}}}>{copied?'Copied!':'Copy result link'}</button> <button className="mag-secondary" onClick={reset}>Try again</button> <button className="mag-secondary" onClick={()=>window.print()}>Print collector card</button></div>
    </div> : !started ? <div className="mag-cover"><div><p className="mag-stamp">5 QUESTIONS • JUST FOR FUN</p><h2>Find your seat at the table.</h2><p>Five school-day dilemmas. Four possible matches. No wrong answers.</p><button className="paper-link" onClick={()=>setStarted(true)}>Start the quiz →</button></div><div className="mag-portraits">{portraits.map((id,i)=><MediaSlot key={id} id={id+'/portrait'} caption={names[i]} />)}</div></div> : <div className="mag-question" key={step}>
      <div className="lip-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={step}><i aria-hidden="true"/><div><b style={{width: `${step / questions.length * 100}%`}}/></div><strong>{step+1} / {questions.length}</strong></div>
      <p className="mag-stamp">SCENE {step+1} / {questions[step][0]}</p><h2>{questions[step][1]}</h2>
      <div className="mag-answers">{questions[step][2].map((a,i)=><button key={a} onClick={()=>choose(i)}><b aria-hidden="true">{String.fromCharCode(65+i)}</b>{a}<span aria-hidden="true">→</span></button>)}</div>
      {step>0 && <button className="mag-secondary" onClick={()=>setChoices(choices.slice(0,-1))}>← Previous question</button>}
    </div>}
    <footer>North Shore Yearbook • Fan-made personality game</footer>
  </section>
}
