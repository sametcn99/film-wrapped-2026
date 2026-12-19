import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { Topology, GeometryCollection } from 'topojson-specification'
import map from 'world-atlas/countries-110m.json'
import { countries } from './model'
import { useStory } from './context'

const data = map as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>
const land = feature(data, data.objects.countries)
const projection = geoNaturalEarth1().fitSize([782, 382], land)
const path = geoPath(projection)
const aliases: Record<string, string> = {
  'United States of America': 'USA',
  'United Kingdom': 'UK',
  Palestine: 'State of Palestine',
}
const entries = new Map(countries)
const shapes = land.features.map((region) => {
  const name = aliases[region.properties.name] || region.properties.name
  return { name, shape: path(region) ?? '', count: entries.get(name)?.length || 0 }
})
// Singapore is below the resolution of the 110m atlas.
const [sgX, sgY] = projection([103.82, 1.35])!
export default function World() {
  const { t, country, browse } = useStory()
  const open = (name: string) => browse(entries.get(name), country(name))
  return (
    <svg
      className="world"
      viewBox="-5 -4 792 382"
      role="group"
      aria-label={t('Yapım ülkeleri', 'Production countries')}
    >
      {shapes.map(({ name, shape, count }) => (
        <path
          key={name}
          d={shape}
          fill={count ? 'var(--accent)' : '#40494a'}
          opacity={count ? 0.56 + Math.min(0.44, count * 0.032) : 0.61}
          stroke="#121619"
          strokeWidth=".85"
          onClick={count ? () => open(name) : undefined}
          role={count ? 'button' : undefined}
          tabIndex={count ? 0 : undefined}
          onKeyDown={
            count
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    e.stopPropagation()
                    open(name)
                  }
                }
              : undefined
          }
        >
          {count > 0 && (
            <title>
              {country(name)} · {count}
            </title>
          )}
        </path>
      ))}
      <circle
        cx={sgX}
        cy={sgY}
        r="4"
        fill="var(--accent)"
        role="button"
        tabIndex={0}
        onClick={() => open('Singapore')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            open('Singapore')
          }
        }}
      >
        <title>
          {country('Singapore')} · {entries.get('Singapore')?.length}
        </title>
      </circle>
    </svg>
  )
}
