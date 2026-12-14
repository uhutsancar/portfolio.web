// Every photograph on the site that is not my own work, with its author,
// licence and Wikimedia Commons page. The credits page lists them all.
export interface PhotoCredit {
  image: string
  title: string
  author: string
  license: string
  source: string
}

export const PHOTO_CREDITS: PhotoCredit[] = [
  {
    image: '/images/photos/data-center.jpg',
    title: 'BalticServers data center',
    author: 'BalticServers.com',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg',
  },
  {
    image: '/images/photos/gym-plates.jpg',
    title: '2025 Skelton Gym Powerlifting Competition',
    author: 'Senior Airman Haiden Morris, U.S. Air Force',
    license: 'Public domain',
    source: 'https://commons.wikimedia.org/wiki/File:2025_Skelton_Gym_Powerlifting_Competition_(9326219).jpg',
  },
  {
    image: '/images/photos/laptop-phone.jpg',
    title: 'Man with smartphone and laptop',
    author: 'Alejandro Escamilla (Unsplash)',
    license: 'CC0',
    source: 'https://commons.wikimedia.org/wiki/File:Man_with_smartphone_and_laptop_(Unsplash).jpg',
  },
  {
    image: '/images/photos/prism.jpg',
    title: 'Dichroitisches Prisma, 2020',
    author: 'Dietmar Rabich',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Dichroitisches_Prisma_--_2020_--_5123.jpg',
  },
  {
    image: '/images/photos/bursa-night.jpg',
    title: 'Bursa, view from a terrace at night',
    author: 'Francesco Bini',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Bursa,_hotel_kitap_evi,_terrazza,_vista_09.jpg',
  },
  {
    image: '/images/projects/ryde-welcome.jpg',
    title: 'Foggy street at night (Ryde onboarding)',
    author: 'Bruno BD (Unsplash)',
    license: 'Unsplash License',
    source: 'https://unsplash.com/license',
  },
  {
    image: '/images/projects/ryde-map.svg',
    title: 'Street map of central Bursa (Ryde live trip)',
    author: 'OpenStreetMap contributors',
    license: 'ODbL 1.0',
    source: 'https://www.openstreetmap.org/copyright',
  },
]
