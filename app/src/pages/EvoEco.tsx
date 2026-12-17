import { Link } from 'react-router-dom'
import { EVO_ECO_WIDGETS } from './widgetMaps'

export default function EvoEco() {
  return (
    <main className="page">
      <div className="container widgets-page">
        <h1 className="h1">Evo Eco</h1>
        {Object.keys(EVO_ECO_WIDGETS).length === 0 ? (
          <p>No projects yet.</p>
        ) : (
          <h2 className="h5 eyebrow" style={{ marginTop: '2rem' }}>Interactive Tools</h2>
        )}
        <div className="widgets-grid">
          {Object.entries(EVO_ECO_WIDGETS).map(([slug, widget]) => (
            <Link key={slug} className="widget-card" to={`/evo-eco/${slug}`}>
              <div className="title-row"><h3>{widget.title}</h3></div>
              <p>{widget.blurb}</p>
              <span className="button">Open</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
