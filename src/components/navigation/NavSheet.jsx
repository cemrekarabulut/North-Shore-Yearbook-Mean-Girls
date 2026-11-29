import { useStyle } from '../extras/Style'
import { secretCount } from '../../utils/eggs'
import { secretIds } from '../../data/eggs'
import { Link, useNavigate } from 'react-router-dom'
import { sections, randomChapter } from '../../data/navigation'
import { chapters } from '../book/chapters'
import { FilmImage } from '../book/FilmImage'
import manifest from '../../data/film-manifest.json'

export default function NavSheet({ chapter, pathname, close }) {
  const navigate = useNavigate()
  const { found } = useStyle()
  return (
    <nav aria-label="Yearbook pages">
      <button
        type="button"
        className="menu-random"
        onClick={() => {
          close()
          navigate(randomChapter(chapter))
        }}
      >
        Random page
      </button>
      <p className="menu-secrets">
        <span aria-hidden="true">★</span> Secrets {secretCount(found)}/
        {secretIds.length}
      </p>
      <div className="menu-sections">
        {sections.map(({ name, links }) => (
          <section key={name}>
            <h3>{name}</h3>
            <ul>
              {links.map(({ label, href, chapter: id }) => {
                const frame = chapters
                  .find((entry) => entry.id === id)
                  ?.media?.find((key) => manifest[key])
                return (
                  <li key={href}>
                    <Link
                      to={href}
                      aria-current={
                        (id ? id === chapter : pathname === href)
                          ? 'page'
                          : undefined
                      }
                      onClick={close}
                    >
                      {frame ? (
                        <FilmImage id={frame} sizes="40px" alt="" />
                      ) : (
                        <span className="menu-label-icon" aria-hidden="true">
                          ▤
                        </span>
                      )}
                      <span>{label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  )
}
