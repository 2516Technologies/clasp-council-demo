export type Channel = 'Website' | 'Shopify' | 'Etsy' | 'Meta' | 'In person'

export type Product = {
  id: string
  name: string
  price: number
  fabric: string
  fit: string
  care: string
  image: string
  tagline: string
}

export type Order = {
  id: string
  productId: string
  channelId: Channel
  week: number // 1..12
  qty: number
}

export type ContactType = 'Retail' | 'Wholesale' | 'Press/Collab'

export type Source = 'Instagram' | 'Event' | 'Referral' | 'Website'

export type Pipeline =
  | 'wholesale'
  | 'press'
  | 'custom'

export const PIPELINE_STAGES: Record<Pipeline, string[]> = {
  wholesale: ['Inquiry', 'Lookbook sent', 'Sample or call', 'Order placed', 'Reorder due'],
  press: ['Idea', 'Pitched', 'In conversation', 'Published or booked'],
  custom: ['Request', 'Quote', 'Deposit paid', 'Made', 'Delivered'],
}

export const PIPELINE_LABELS: Record<Pipeline, string> = {
  wholesale: 'Wholesale',
  press: 'Press & Collabs',
  custom: 'Custom orders',
}

export type TimelineEntry =
  | { kind: 'order'; date: string; text: string; amount?: number }
  | { kind: 'email'; date: string; text: string }
  | { kind: 'note'; date: string; text: string }
  | { kind: 'stage'; date: string; text: string }

export type Contact = {
  id: string
  name: string
  company: string
  email: string
  phone?: string
  owner?: string
  type: ContactType
  status: 'New' | 'Contacted' | 'Wholesale' | 'Customer'
  lastContact: string
  value: number
  notes: { date: string; text: string }[]
  timeline: TimelineEntry[]
  nextStep?: { text: string; due: string; done?: boolean }
  // Retail
  retail?: { orders: string[]; favorite: string; fit: string; birthday: string; source: Source }
  // Wholesale
  wholesale?: { city: string; minimum: number; terms: string; season: string; reorder: string }
  // Press
  press?: { outlet: string; lastPitch: string; rights: string; pressStatus: string }
  pipeline?: { id: Pipeline; stageIndex: number; entered: string } // entered = ISO date
}

export type CartLine = { productId: string; qty: number }
