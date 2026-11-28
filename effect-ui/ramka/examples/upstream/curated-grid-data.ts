/* @license Ramka examples, MIT. Copyright (c) 2026 Artur Bień. */
import listing00 from './assets/curated-grid/listing-00.jpg?url'
import listing01 from './assets/curated-grid/listing-01.jpg?url'
import listing02 from './assets/curated-grid/listing-02.jpg?url'
import listing03 from './assets/curated-grid/listing-03.jpg?url'
import listing04 from './assets/curated-grid/listing-04.jpg?url'
import listing05 from './assets/curated-grid/listing-05.jpg?url'
import listing06 from './assets/curated-grid/listing-06.jpg?url'
import listing07 from './assets/curated-grid/listing-07.jpg?url'
import listing08 from './assets/curated-grid/listing-08.jpg?url'
import listing09 from './assets/curated-grid/listing-09.jpg?url'
import listing10 from './assets/curated-grid/listing-10.jpg?url'
import listing11 from './assets/curated-grid/listing-11.jpg?url'
import listing12 from './assets/curated-grid/listing-12.jpg?url'
import listing13 from './assets/curated-grid/listing-13.jpg?url'
import listing14 from './assets/curated-grid/listing-14.jpg?url'
import listing15 from './assets/curated-grid/listing-15.jpg?url'
import listing16 from './assets/curated-grid/listing-16.jpg?url'
import listing17 from './assets/curated-grid/listing-17.jpg?url'
import listing18 from './assets/curated-grid/listing-18.jpg?url'
import listing19 from './assets/curated-grid/listing-19.jpg?url'
import listing20 from './assets/curated-grid/listing-20.jpg?url'
export { default as hostAvatar } from './assets/curated-grid/agent-claire.jpg?url'

const assets = [
  { src: listing00, width: 1600, height: 1061 },
  { src: listing01, width: 1600, height: 1067 },
  { src: listing02, width: 1600, height: 2186 },
  { src: listing03, width: 1600, height: 1067 },
  { src: listing04, width: 1600, height: 1067 },
  { src: listing05, width: 1600, height: 1067 },
  { src: listing06, width: 1600, height: 1067 },
  { src: listing07, width: 1600, height: 1067 },
  { src: listing08, width: 1600, height: 1067 },
  { src: listing09, width: 1600, height: 2133 },
  { src: listing10, width: 1600, height: 1063 },
  { src: listing11, width: 1600, height: 900 },
  { src: listing12, width: 1600, height: 1088 },
  { src: listing13, width: 1600, height: 1067 },
  { src: listing14, width: 1600, height: 1600 },
  { src: listing15, width: 1600, height: 1067 },
  { src: listing16, width: 1600, height: 2400 },
  { src: listing17, width: 1600, height: 2399 },
  { src: listing18, width: 1600, height: 1412 },
  { src: listing19, width: 1600, height: 1067 },
  { src: listing20, width: 1600, height: 1172 },
] as const

const tour = [
  {
    id: 'pool-terrace',
    room: 'Outdoors',
    label: 'Pool terrace',
    alt: 'White villa with a pool terrace and sun loungers',
  },
  {
    id: 'front',
    room: 'Outdoors',
    label: 'Front elevation',
    alt: 'Two-storey white villa behind a long pool',
  },
  {
    id: 'garden-facade',
    room: 'Outdoors',
    label: 'Garden facade',
    alt: 'Villa facade over a lap pool and lawn',
  },
  {
    id: 'courtyard-pool',
    room: 'Outdoors',
    label: 'Courtyard pool',
    alt: 'Courtyard pool lined with palms',
  },
  {
    id: 'living',
    room: 'Living',
    label: 'Living room',
    alt: 'Open living room with sofas facing glass doors',
  },
  {
    id: 'lounge',
    room: 'Living',
    label: 'Double-height lounge',
    alt: 'Lounge under a floating staircase',
  },
  {
    id: 'open-plan',
    room: 'Living',
    label: 'Open-plan living',
    alt: 'Open-plan living and dining space',
  },
  {
    id: 'family-room',
    room: 'Living',
    label: 'Family room',
    alt: 'Family room with a grey sectional and TV wall',
  },
  {
    id: 'fireplace',
    room: 'Living',
    label: 'Fireplace lounge',
    alt: 'Lounge with a fireplace and built-in shelves',
  },
  {
    id: 'great-room',
    room: 'Living',
    label: 'Great room',
    alt: 'Great room with tall arched windows',
  },
  {
    id: 'kitchen',
    room: 'Kitchen & dining',
    label: 'Kitchen',
    alt: 'White kitchen with an island and pendant lights',
  },
  {
    id: 'dining',
    room: 'Kitchen & dining',
    label: 'Dining room',
    alt: 'Dining table with green chairs',
  },
  {
    id: 'kitchen-lounge',
    room: 'Kitchen & dining',
    label: 'Kitchen and lounge',
    alt: 'Kitchen opening onto a lounge',
  },
  {
    id: 'primary-bedroom',
    room: 'Bedrooms',
    label: 'Primary bedroom',
    alt: 'Bright primary bedroom with a king bed',
  },
  {
    id: 'guest-bedroom',
    room: 'Bedrooms',
    label: 'Guest bedroom',
    alt: 'Guest bedroom with a tufted headboard',
  },
  {
    id: 'primary-bath',
    room: 'Bathrooms',
    label: 'Primary bathroom',
    alt: 'Bathroom with a glass walk-in shower',
  },
  {
    id: 'soaking-tub',
    room: 'Bathrooms',
    label: 'Soaking tub',
    alt: 'Freestanding tub under a window',
  },
  {
    id: 'guest-bath',
    room: 'Bathrooms',
    label: 'Guest bathroom',
    alt: 'Guest bathroom with a pedestal sink and plants',
  },
  {
    id: 'reading-corner',
    room: 'Details',
    label: 'Reading corner',
    alt: 'Yellow armchair in a reading corner',
  },
  {
    id: 'stair-view',
    room: 'Details',
    label: 'Staircase view',
    alt: 'Glass staircase overlooking the pool',
  },
  {
    id: 'sitting-room',
    room: 'Details',
    label: 'Sitting room',
    alt: 'Sitting room with rattan mirrors',
  },
] as const

export const listingPhotos = tour.flatMap((photo, index) => {
  const asset = assets[index]
  return asset ? [{ ...photo, ...asset, caption: `${photo.room} · ${photo.label}` }] : []
})

export const coverPhotoIds = [
  'pool-terrace',
  'living',
  'kitchen',
  'primary-bedroom',
  'soaking-tub',
] as const
