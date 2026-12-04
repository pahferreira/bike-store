export type Category = 'road' | 'MTB' | 'gravel' | 'e-bike';

export interface Colour {
  /** What the shopper reads, e.g. "Signal Red". */
  name: string;
  /** CSS colour the Bike's picture is tinted with. */
  css: string;
}

export interface Bike {
  id: string;
  name: string;
  category: Category;
  /** Price in USD, integer cents. */
  priceCents: number;
  colour: Colour;
}

/** The Catalog: complete Bikes, bundled with the Catalog Remote (no API). */
export const bikes: Bike[] = [
  {
    id: 'aero-r1',
    name: 'Aero R1',
    category: 'road',
    priceCents: 289_900,
    colour: { name: 'Signal Red', css: '#c92a2a' },
  },
  {
    id: 'domane-classic',
    name: 'Domane Classic',
    category: 'road',
    priceCents: 149_500,
    colour: { name: 'Midnight Blue', css: '#1c3d6e' },
  },
  {
    id: 'ridge-trail-29',
    name: 'Ridge Trail 29',
    category: 'MTB',
    priceCents: 219_000,
    colour: { name: 'Forest Green', css: '#2b8a3e' },
  },
  {
    id: 'rockhopper-xc',
    name: 'Rockhopper XC',
    category: 'MTB',
    priceCents: 99_900,
    colour: { name: 'Graphite', css: '#495057' },
  },
  {
    id: 'gravel-king',
    name: 'Gravel King',
    category: 'gravel',
    priceCents: 179_900,
    colour: { name: 'Sand', css: '#c08a3e' },
  },
  {
    id: 'dirt-road-explorer',
    name: 'Dirt Road Explorer',
    category: 'gravel',
    priceCents: 124_900,
    colour: { name: 'Olive', css: '#6b7a1f' },
  },
  {
    id: 'volt-city',
    name: 'Volt City',
    category: 'e-bike',
    priceCents: 259_000,
    colour: { name: 'Electric Teal', css: '#0c8599' },
  },
  {
    id: 'volt-cargo',
    name: 'Volt Cargo',
    category: 'e-bike',
    priceCents: 349_900,
    colour: { name: 'Sunflower', css: '#e8a400' },
  },
];

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(priceCents: number): string {
  return usd.format(priceCents / 100);
}
