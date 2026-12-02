export type Family = 'Green' | 'Floral' | 'Woody' | 'Resinous' | 'Mineral'

export type Fragrance = {
  id: string
  number: string
  name: string
  family: Family
  line: string
  top: string[]
  heart: string[]
  base: string[]
  juice: string
  batch: { number: number; bottles: number; left: number }
}

export const SIZES = [
  { ml: 50, price: 145 },
  { ml: 10, price: 38 },
] as const

export const FRAGRANCES: Fragrance[] = [
  {
    id: 'low-tide',
    number: '01',
    name: 'Low Tide',
    family: 'Mineral',
    line: 'Wet shingle, a fennel stalk snapped on the walk down, the cold coming off the water.',
    top: ['Sea fennel', 'Bergamot'],
    heart: ['Samphire', 'Orris'],
    base: ['Driftwood', 'Ambrette seed'],
    juice: '#b8c4b6',
    batch: { number: 9, bottles: 240, left: 61 },
  },
  {
    id: 'hedge-school',
    number: '02',
    name: 'Hedge School',
    family: 'Green',
    line: 'Blackcurrant leaves rubbed between the fingers. Nettles. A lane in June after rain.',
    top: ['Blackcurrant bud', 'Galbanum'],
    heart: ['Violet leaf', 'Nettle'],
    base: ['Oakmoss', 'Vetiver'],
    juice: '#9aa25e',
    batch: { number: 12, bottles: 300, left: 148 },
  },
  {
    id: 'smoke-room',
    number: '03',
    name: 'Smoke Room',
    family: 'Resinous',
    line: 'A leather armchair, a fire that went out an hour ago, someone’s pipe still on the mantel.',
    top: ['Pink pepper', 'Clove'],
    heart: ['Birch tar', 'Labdanum'],
    base: ['Benzoin', 'Tobacco absolute'],
    juice: '#7a3f22',
    batch: { number: 7, bottles: 180, left: 12 },
  },
  {
    id: 'orchard-wall',
    number: '04',
    name: 'Orchard Wall',
    family: 'Floral',
    line: 'Quince ripening against warm brick. Honeysuckle climbing the wrong way up the trellis.',
    top: ['Quince', 'Pear skin'],
    heart: ['Orange blossom', 'Honeysuckle'],
    base: ['Sun-warmed brick accord', 'White musk'],
    juice: '#ddb871',
    batch: { number: 11, bottles: 260, left: 94 },
  },
  {
    id: 'vestry',
    number: '05',
    name: 'Vestry',
    family: 'Woody',
    line: 'The cupboard behind the altar: cold stone, cedar drawers, hymn books, a little incense.',
    top: ['Elemi', 'Cardamom'],
    heart: ['Frankincense', 'Atlas cedar'],
    base: ['Sandalwood', 'Old paper accord'],
    juice: '#c2a17d',
    batch: { number: 10, bottles: 220, left: 37 },
  },
  {
    id: 'night-garden',
    number: '06',
    name: 'Night Garden',
    family: 'Floral',
    line: 'Tuberose that only opens after dark, turned soil, the neighbour’s jasmine over the fence.',
    top: ['Black pepper', 'Mandarin'],
    heart: ['Tuberose', 'Jasmine sambac'],
    base: ['Patchouli', 'Damp earth accord'],
    juice: '#5c4a63',
    batch: { number: 6, bottles: 200, left: 0 },
  },
]

export const FAMILIES: Family[] = ['Green', 'Floral', 'Woody', 'Resinous', 'Mineral']
