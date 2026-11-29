import { World } from '../../design/World'
import { Doodle } from '../../design/ornaments'
import { stillLeafContent } from '../../data/stillLeaves'
import { FilmImage } from './FilmImage'

const promFaces = [
  'regina-george',
  'gretchen-wieners',
  'karen-smith',
  'janis-ian',
  'damian-leigh',
]

// The still path never mounts a live spread. Every instance owns one article.
export function StillLeaf({ face, debug, role }) {
  const { spread, spreadId, leafIndex } = face
  const { title, photo } = stillLeafContent(spread, leafIndex)
  const spring = spreadId === 'spring-fling'
  const forecast = spreadId === 'forecast'
  return (
    <World
      className="leaf-set still-set"
      worldId={spreadId}
      data-chapter={spreadId}
      data-mood={spread.theme}
      data-still="true"
      data-flip-face={
        debug ? [role, spreadId, leafIndex].join(' · ') : undefined
      }
    >
      <article className="leaf still-print" data-leaf-index={leafIndex}>
        {spring && leafIndex === 0 && (
          <div className="still-dance">
            <Doodle name="disco-ball" />
          </div>
        )}
        <h2 className="printed-title">{title}</h2>
        {forecast && leafIndex === 0 && (
          <div className="still-tv">
            {photo && <FilmImage id={photo} priority />}
            <span>Evanston · Weather Studio</span>
          </div>
        )}
        {!forecast && photo && (
          <FilmImage className="still-photo" id={photo} priority />
        )}
        {spring &&
          (leafIndex === 0 ? (
            <div className="still-crown">
              <Doodle name="tiara" />
            </div>
          ) : (
            <div className="still-prom-prints">
              {promFaces.map((id) => (
                <FilmImage key={id} id={id + '/portrait'} alt="" sizes="72px" />
              ))}
            </div>
          ))}
        {forecast && leafIndex === 1 && (
          <div className="still-outlook">
            <Doodle name="cloud" />
          </div>
        )}
      </article>
    </World>
  )
}
