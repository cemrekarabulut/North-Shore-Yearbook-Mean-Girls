import { LeafFrame } from '../book/LeafFrame'
import './contents-v12.css'
import './pocket-objects.css'
import { spreadLink } from './chapters'
import { BookTitle } from '../extras/Title'
import { TimeMachine } from './CalendarPaper'
import { QualitySwitch } from '../groups/Quality'
import { Link } from 'react-router-dom'

const pocketLinks = [
  ['My notes', '/burn-book', 'envelope'],
  ['Which Plastic are you?', '/quiz', 'quiz'],
]

function PocketObject({ shape }) {
  return <i className={'pocket-object object-' + shape} aria-hidden="true" />
}

export default function Pocket() {
  return (
    <>
      <LeafFrame index={0} className="pocket-leaf pocket-dashboard pocket-v12">
        <BookTitle as="h1">Back Pocket</BookTitle>
        <div className="pocket-object-rack">
          {pocketLinks.map(([label, to, shape]) => (
            <Link key={to} to={to}>
              <PocketObject shape={shape} />
              <span>{label}</span>
            </Link>
          ))}
          <details>
            <summary>
              <PocketObject shape="clock" />
              <span>Time machine</span>
            </summary>
            <TimeMachine />
          </details>
          <details>
            <summary>
              <PocketObject shape="dial" />
              <span>Playback mode</span>
            </summary>
            <QualitySwitch />
          </details>
        </div>
      </LeafFrame>
      <LeafFrame index={1} className="pocket-leaf pocket-sources credits-ticket">
        <BookTitle as="h2">Behind the pages</BookTitle>
        <Link className="dvd-disc-link" to={spreadLink('end-credits')}>
          <PocketObject shape="disc" />
          <strong>Roll the credits</strong>
        </Link>
      </LeafFrame>
    </>
  )
}
