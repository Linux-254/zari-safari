import { ImageKey } from './types';

export interface MediaAsset {
  src?: string;
  alt: string;
  credit: string;
  coordinates?: string;
  caption?: string;
  isTopographic?: boolean;
  topoTheme?: 'savanna' | 'coast' | 'peak' | 'cape';
  contourLabel?: string;
}

export const MEDIA_ASSETS: Record<ImageKey, MediaAsset> = {
  'mara-hero': {
    src: '/src/assets/images/hero_maasai_mara_1797876271312.jpg',
    alt: 'Sweeping golden grasslands of the Maasai Mara beneath an acacia tree at late afternoon light',
    credit: 'Maasai Mara, Kenya',
    coordinates: '1.4061° S · 35.0085° E',
    caption: 'Late afternoon wind across the Mara grasslands below the Rift Valley escarpment.',
  },
  'mara-lion': {
    src: '/src/assets/images/tour_mara_lion_1797876271202.jpg',
    alt: 'Wild African lion resting alert in tall golden grass of the Maasai Mara at sunrise',
    credit: 'Maasai Mara National Reserve',
    coordinates: '1.4820° S · 35.1430° E',
    caption: 'First hour after sunrise in tall red-oat grass.',
  },
  serengeti: {
    src: '/src/assets/images/tour_serengeti_migration_1797876270351.jpg',
    alt: 'Wildebeest and plains zebra crossing the open Serengeti toward the misty rim of Ngorongoro Crater at dawn',
    credit: 'Serengeti & Ngorongoro, Tanzania',
    coordinates: '2.3333° S · 34.8333° E',
    caption: 'Wildebeest and zebra tracking east across the plains at dawn.',
  },
  kilimanjaro: {
    src: '/src/assets/images/tour_kilimanjaro_dawn_1797876273075.jpg',
    alt: 'Mount Kilimanjaro snow-dusted peak rising above a calm sea of clouds along the Machame ridge',
    credit: 'Machame Route, Mount Kilimanjaro',
    coordinates: '3.0674° S · 37.3556° E',
    caption: 'Above the cloud deck along the volcanic Machame ridge.',
  },
  'mombasa-dhow': {
    src: '/src/assets/images/coast_mombasa_dhow_1797876271180.jpg',
    alt: 'Traditional wooden Swahili dhow sailboat gliding across calm Indian Ocean water near Mombasa at sunset',
    credit: 'Mombasa Old Harbour, Kenya',
    coordinates: '4.0435° S · 39.6682° E',
    caption: 'Late breeze filling canvas across Mombasa harbor waters.',
  },
  'samburu-elephants': {
    src: '/src/assets/images/story_samburu_elephants_1797876273792.jpg',
    alt: 'Family herd of African elephants crossing a sandy riverbed lined with doum palms in Samburu at golden hour',
    credit: 'Samburu Reserve, Northern Kenya',
    coordinates: '0.5692° N · 37.5343° E',
    caption: 'Elephants moving quietly down the dry channel of the Ewaso Ng’iro.',
  },
  amboseli: {
    src: '/src/assets/images/bg_amboseli_kilimanjaro_1797879409041.jpg',
    alt: 'Family of elephants crossing shallow wetlands in Amboseli National Park beneath snow-capped Mount Kilimanjaro at dawn',
    credit: 'Amboseli, Kenya',
    coordinates: '2.6527° S · 37.2606° E',
    caption: 'Early spring wetlands reflecting the southern flank of Mount Kilimanjaro.',
  },
  ngorongoro: {
    src: '/src/assets/images/bg_ngorongoro_crater_1797879408126.jpg',
    alt: 'Panoramic view across the forested rim and sunlit floor of Ngorongoro Crater through morning mist',
    credit: 'Ngorongoro Conservation Area, Tanzania',
    coordinates: '3.1618° S · 35.5877° E',
    caption: 'Cloud lifting off the caldera rim onto the grassy crater floor.',
  },
  'diani-aerial': {
    src: '/src/assets/images/bg_diani_ocean_aerial_1797879406845.jpg',
    alt: 'Calm morning aerial view of clear turquoise Indian Ocean reef meeting pale sand and coastal palms at Diani Beach',
    credit: 'Diani Beach, South Coast Kenya',
    coordinates: '4.3168° S · 39.5764° E',
    caption: 'Low morning tide across the coral shelf off Kenya’s South Coast.',
  },
  'tsavo-red': {
    src: '/src/assets/images/bg_tsavo_red_elephants_1797879409483.jpg',
    alt: 'Two African elephants dusted in deep red iron-rich earth walking past thorn acacias in Tsavo East',
    credit: 'Tsavo East, Kenya',
    coordinates: '2.7796° S · 38.7654° E',
    caption: 'Iron-rich red soil giving Tsavo’s elephants their unmistakable coat.',
  },
  zanzibar: {
    src: '/src/assets/images/bg_zanzibar_stonetown_1797879407566.jpg',
    alt: 'Sunlit narrow alley in historic Stone Town Zanzibar with coral-stone walls and carved wooden doorway',
    credit: 'Stone Town, Zanzibar',
    coordinates: '6.1659° S · 39.2026° E',
    caption: 'Carved timber doors and cool shadow along coral-stone lanes.',
  },
  'cape-peninsula': {
    src: '/src/assets/images/bg_cape_peninsula_1797879408305.jpg',
    alt: 'Winding coastal highway carved into dark cliffs above Atlantic swells along Cape Peninsula at golden hour',
    credit: 'Cape Peninsula, South Africa',
    coordinates: '34.0833° S · 18.3500° E',
    caption: 'Where steep fynbos cliffs drop directly into the southern Atlantic.',
  },
  'buffalo-migration': {
    src: '/images/scrapbook/mara-buffalo-row.jpg',
    alt: 'Wild African Cape buffalo lined up across Maasai Mara grasslands in Kenya',
    credit: 'Maasai Mara National Reserve, Kenya',
    coordinates: '1.4622° S · 35.0278° E',
    caption: 'Wild Cape buffalo herd facing out across the Maasai Mara plains.',
  },
  'safari-cruiser': {
    src: '/images/scrapbook/mara-lioness-cruiser.jpg',
    alt: 'Pop-top 4x4 safari Land Cruiser watching a wild lioness in Maasai Mara National Reserve, Kenya',
    credit: 'Maasai Mara National Reserve, Kenya',
    coordinates: '1.4910° S · 35.1180° E',
    caption: 'Open-roof 4x4 Land Cruiser holding still on the Mara grasslands beside a young lioness.',
  },
  'dirt-road-ride': {
    src: '/videos/posters/hero-kenya-dirt-road.jpg',
    alt: 'View over the hood of a 4x4 safari cruiser moving along a red dirt game track in Kenya',
    credit: 'Savanna Dirt Track, Kenya',
    coordinates: '1.3566° S · 36.8296° E',
    caption: 'Morning game drive perspective rolling down an open Kenyan savanna dirt road.',
  },
  'safari-ride': {
    src: '/images/scrapbook/samburu-cruisers.jpg',
    alt: 'Kenyan safari Land Cruisers with open roofs along a red-earth track in Samburu National Reserve',
    credit: 'Samburu National Reserve, Kenya',
    coordinates: '0.5692° N · 37.5343° E',
    caption: 'Open-roof 4x4 cruisers rolling along red Samburu earth beneath rain clouds.',
  },
  'topo-cape': {
    alt: 'Cartographic elevation plate for Cape Town and the Garden Route peninsula',
    credit: 'Western Cape Field Plate',
    isTopographic: true,
    topoTheme: 'cape',
    contourLabel: '33.92° S · 18.42° E',
  },
  'topo-coast': {
    alt: 'Cartographic reef and tide line plate for the East African Indian Ocean coast',
    credit: 'Swahili Coast Chart',
    isTopographic: true,
    topoTheme: 'coast',
    contourLabel: 'Indian Ocean Littoral',
  },
  'topo-peak': {
    alt: 'Cartographic contour plate for highland volcanic ridges in East Africa',
    credit: 'Highland Contour Plate',
    isTopographic: true,
    topoTheme: 'peak',
    contourLabel: '5,199m · 5,895m',
  },
  'topo-savanna': {
    alt: 'Cartographic savanna drainage and rift escarpment plate for East Africa',
    credit: 'Rift Valley Field Plate',
    isTopographic: true,
    topoTheme: 'savanna',
    contourLabel: 'Great Rift Corridor',
  },
};

export const IMAGE_KEY_OPTIONS: { value: ImageKey; label: string }[] = [
  { value: 'mara-hero', label: 'Maasai Mara Acacia Horizon (Photo)' },
  { value: 'mara-lion', label: 'Maasai Mara Lion at Sunrise (Photo)' },
  { value: 'serengeti', label: 'Serengeti Migration Dawn (Photo)' },
  { value: 'ngorongoro', label: 'Ngorongoro Crater Rim (Photo)' },
  { value: 'amboseli', label: 'Amboseli Elephants & Kilimanjaro (Photo)' },
  { value: 'tsavo-red', label: 'Tsavo Red-Earth Elephants (Photo)' },
  { value: 'samburu-elephants', label: 'Samburu Riverbed Elephants (Photo)' },
  { value: 'kilimanjaro', label: 'Kilimanjaro Above the Clouds (Photo)' },
  { value: 'mombasa-dhow', label: 'Mombasa Sunset Dhow (Photo)' },
  { value: 'diani-aerial', label: 'Diani Coral Coast Aerial (Photo)' },
  { value: 'zanzibar', label: 'Zanzibar Stone Town Alley (Photo)' },
  { value: 'cape-peninsula', label: 'Cape Peninsula Coast Road (Photo)' },
  { value: 'buffalo-migration', label: 'Cape Buffalo River Migration (Photo)' },
  { value: 'safari-cruiser', label: 'Guests in Pop-Up 4×4 Safari Truck (Photo)' },
  { value: 'dirt-road-ride', label: 'Safari Cruiser on Dirt Road (Photo)' },
  { value: 'safari-ride', label: 'Travelers on Open Cruiser Drive (Photo)' },
];
