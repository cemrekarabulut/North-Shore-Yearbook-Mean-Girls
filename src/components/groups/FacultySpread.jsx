import { useStill } from '../book/stillMode'
import { LeafFrame } from '../book/LeafFrame'
import { Link } from 'react-router-dom'
import { BookTitle } from '../extras/Title'
import { Calculator } from '../extras/Calculator'
import { MediaSlot } from '../book/MediaSlot'
import { FilmImage } from '../book/FilmImage'
import { Doodle, Tape } from '../../design/ornaments'
import './faculty.css'

export function FacultySpread() {
  const still = useStill()
  return (
    <>
      <LeafFrame index={0} className="faculty-room faculty-chalk">
        <BookTitle>Faculty Lounge</BookTitle>
        <div className="staff-board">
          <Doodle name="chalk" />
          <svg
            viewBox="0 0 310 115"
            role="img"
            aria-label="Chalk sketch of a quadratic graph"
          >
            <path d="M38 94H285m-217 13V11m0 0-7 9m7-9 7 9m210 74-10-7m10 7-10 7" />
            <path
              className="staff-curve" data-enter=""
              pathLength="1"
              d="M79 28Q159 139 249 28"
            />
            <text x="89" y="24">
              y = x²
            </text>
          </svg>
        </div>
        <MediaSlot
          id="faculty/group"
          caption="Ms. Norbury and Principal Duvall"
          priority
          sizes="(max-width: 690px) 72vw, 365px"
        />
      </LeafFrame>
      <LeafFrame index={1} className="faculty-room faculty-cork">
        <BookTitle as="h2">Staff desk</BookTitle>
        <div className="faculty-pins">
          <Link to="/characters/sharon-norbury">
            <Tape />
            <FilmImage id="sharon-norbury/portrait" sizes="105px" alt="" />
            <strong>Ms. Norbury</strong>
            <small>Mathletes adviser</small>
          </Link>
          <Link to="/characters/ron-duvall">
            <Tape />
            <FilmImage id="ron-duvall/portrait" sizes="105px" alt="" />
            <strong>Mr. Duvall</strong>
            <small>Principal</small>
          </Link>
        </div>
        <Calculator still={still} />
      </LeafFrame>
    </>
  )
}
