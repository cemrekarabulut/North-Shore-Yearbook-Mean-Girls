// Tiny moving props stay outside the reading and keyboard order.
function Plastics() {
  return (
    <div className="wand-trail">
      <i>✧</i>
      <i>✦</i>
      <i>✧</i>
      <b>🦋</b>
    </div>
  )
}
function Zine() {
  return (
    <div className="zine-stroke">
      <i />
      <b>✂</b>
    </div>
  )
}
function Faculty() {
  return (
    <div className="chalk-memo">
      <span>y = mx + b</span>
      <b>✓</b>
      <i className="school-bell">♢</i>
      <i className="wall-clock" />
    </div>
  )
}
function House() {
  return (
    <div className="fridge-note">
      <i />♡<span className="home-curtain" />
    </div>
  )
}
function Aaron() {
  return (
    <div className="date-prop">
      <i>OCT</i>
      <b>03</b>
      <span>♡ → x²</span>
      <small className="calc-screen">
        <em>
          01
          <br />
          02
          <br />
          03
        </em>
      </small>
      <svg className="graph-line" viewBox="0 0 60 20">
        <path pathLength="1" d="M0 18 Q30 22 60 2" />
      </svg>
    </div>
  )
}
function Guys() {
  return (
    <div className="equalizer">
      <b className="trophy">🏆</b>
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <i key={n} style={{ animationDelay: -n * 0.23 + 's' }} />
      ))}
    </div>
  )
}
export const signatures = {
  plastics: Plastics,
  'art-freaks': Zine,
  faculty: Faculty,
  'george-house': House,
  aaron: Aaron,
  'the-guys': Guys,
}
