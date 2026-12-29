// Facts below come from Niki's own public pages (Threads, YouTube, Instagram), read on 30 Dec 2026.
export const EMAIL = 'Revera.designstudio@gmail.com'
export const LINKS = {
  niki: 'https://www.instagram.com/niki_kapoor_taneja/',
  revera: 'https://www.instagram.com/revera.designs/',
  dm: 'https://ig.me/m/niki_kapoor_taneja',
  threads: 'https://www.threads.com/@niki_kapoor_taneja',
  youtube: 'https://www.youtube.com/channel/UCVwNvXm_NMHu8sCVesMvSrQ',
}
/** Posted on Threads at the end of December 2026. Update or empty this when it is out of date. */
export const SLOTS = 'New slots open from the first week of January 2027.'

export type Project = { id: string; name: string; kind: string; date: string; length: string }
export const PROJECTS: Project[] = [
  { id: '752QRVhAdbQ', name: 'Villa, first floor', kind: 'Raw house to villa, episode 1', date: 'April 2023', length: '8:52' },
  { id: '1oP8sNKTL_M', name: 'Villa, second floor', kind: 'Raw house to villa, episode 2', date: 'May 2023', length: '6:02' },
  { id: 'Oj-e9xz9ZBM', name: 'Party terrace', kind: 'Raw house to villa, episode 3', date: 'May 2023', length: '6:04' },
  { id: 'OB516GifvP8', name: 'Rubal Dhankar’s house', kind: 'House makeover', date: 'June 2023', length: '11:01' },
  { id: 'D3_dbXZGpPk', name: 'RK Fitness', kind: 'Gym in Paschim Vihar, Delhi', date: 'June 2024', length: '11:20' },
  { id: '2GbbqlJfCbM', name: 'Yash Sharma’s office', kind: 'Office tour', date: 'October 2022', length: '8:43' },
]

export type Paint = { name: string; hex: string }
export const PAINTS: Paint[] = [
  { name: 'Peacock', hex: '#17494D' },
  { name: 'Brick', hex: '#7E2F22' },
  { name: 'Haldi', hex: '#C28A2C' },
  { name: 'Indigo', hex: '#2A3866' },
  { name: 'Neem', hex: '#4E5A33' },
  { name: 'Rani', hex: '#A33A5A' },
]
