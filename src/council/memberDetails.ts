// Complete member roster data for the Accessories Council staff view.
// Keyed by collective member id. Fictional demo data.

export type MemberDetail = {
  contactName: string
  contactTitle: string
  email: string
  phone: string
  instagram: string
  founded: number
  level: 'Brand' | 'Retailer' | 'Supplier'
  memberSince: string
  state: string
}

export const MEMBER_DETAILS: Record<string, MemberDetail> = {
  m0: { contactName: 'Wren Ashby', contactTitle: 'Founder and maker', email: 'wren@wrenandhollis.example', phone: '(207) 555-0142', instagram: '@wrenandhollis', founded: 2019, level: 'Brand', memberSince: 'Mar 2021', state: 'ME' },
  m1: { contactName: 'June Fernsby', contactTitle: 'Founder', email: 'june@fernandfable.example', phone: '(518) 555-0177', instagram: '@fernandfable', founded: 2017, level: 'Brand', memberSince: 'Jun 2021', state: 'NY' },
  m2: { contactName: 'Rowan Tice', contactTitle: 'Owner and leatherworker', email: 'rowan@tanneryrow.example', phone: '(503) 555-0119', instagram: '@tanneryrow', founded: 2015, level: 'Brand', memberSince: 'Jan 2020', state: 'OR' },
  m3: { contactName: 'Anders Molde', contactTitle: 'Founder and cobbler', email: 'anders@molde.example', phone: '(612) 555-0136', instagram: '@molde.shoes', founded: 2016, level: 'Brand', memberSince: 'Sep 2021', state: 'MN' },
  m4: { contactName: 'Lucia Vega', contactTitle: 'Weaver and co-founder', email: 'lucia@loomandlegger.example', phone: '(52) 955-510-4471', instagram: '@loomandleger', founded: 2014, level: 'Brand', memberSince: 'Feb 2022', state: 'Oaxaca' },
  m5: { contactName: 'Hazel Hollow', contactTitle: 'Founder', email: 'hazel@hearthandhollow.example', phone: '(828) 555-0163', instagram: '@hearthandhollow', founded: 2018, level: 'Brand', memberSince: 'Aug 2022', state: 'NC' },
  m6: { contactName: 'Paloma Anvil', contactTitle: 'Founder and metalsmith', email: 'paloma@asterandanvil.example', phone: '(505) 555-0154', instagram: '@asterandanvil', founded: 2013, level: 'Brand', memberSince: 'Nov 2019', state: 'NM' },
  m7: { contactName: 'Kai Drift', contactTitle: 'Founder', email: 'kai@driftlinegoods.example', phone: '(831) 555-0128', instagram: '@driftlinegoods', founded: 2020, level: 'Brand', memberSince: 'Apr 2022', state: 'CA' },
  m8: { contactName: 'Rey Kindred', contactTitle: 'Owner', email: 'rey@kindredcotton.example', phone: '(432) 555-0190', instagram: '@kindredcotton', founded: 2021, level: 'Brand', memberSince: 'Jan 2023', state: 'TX' },
  m9: { contactName: 'Imogen Bramble', contactTitle: 'Managing director', email: 'imogen@brambleco.example', phone: '+44 1604 555013', instagram: '@brambleandco', founded: 2012, level: 'Brand', memberSince: 'Jul 2020', state: 'UK' },
  m10: { contactName: 'Nora Lantern', contactTitle: 'Founder and knitter', email: 'nora@lanternknit.example', phone: '(207) 555-0186', instagram: '@lanternknit', founded: 2018, level: 'Brand', memberSince: 'Mar 2020', state: 'ME' },
  m11: { contactName: 'Silas Field', contactTitle: 'Founder and blacksmith', email: 'silas@fieldandiron.example', phone: '(312) 555-0148', instagram: '@fieldandiron', founded: 2016, level: 'Brand', memberSince: 'Oct 2021', state: 'IL' },
  m12: { contactName: 'Maren Saltmarsh', contactTitle: 'Founder', email: 'maren@saltmarshslippers.example', phone: '(902) 555-0173', instagram: '@saltmarshslippers', founded: 2019, level: 'Brand', memberSince: 'May 2022', state: 'NS' },
  m13: { contactName: 'Theo Threadbare', contactTitle: 'Founder', email: 'theo@threadbareco.example', phone: '(207) 555-0111', instagram: '@threadbareco', founded: 2020, level: 'Brand', memberSince: 'Feb 2021', state: 'ME' },
  m14: { contactName: 'Ada Hartwell', contactTitle: 'Founder', email: 'ada@hartwellknit.example', phone: '(207) 555-0159', instagram: '@hartwellknit', founded: 2015, level: 'Brand', memberSince: 'Dec 2020', state: 'ME' },
  m15: { contactName: 'Vivian Fox', contactTitle: 'Founder and printmaker', email: 'vivian@foxcord.example', phone: '(212) 555-0134', instagram: '@foxcord', founded: 2019, level: 'Brand', memberSince: 'Sep 2022', state: 'NY' },
  m16: { contactName: 'Clara Willowmere', contactTitle: 'Founder', email: 'clara@willowmere.example', phone: '(845) 555-0121', instagram: '@willowmere', founded: 2017, level: 'Brand', memberSince: 'Apr 2021', state: 'NY' },
  m17: { contactName: 'Cormick Gull', contactTitle: 'Owner', email: 'cormick@gullandgasket.example', phone: '(978) 555-0168', instagram: '@gullandgasket', founded: 2011, level: 'Brand', memberSince: 'Nov 2019', state: 'MA' },
  m18: { contactName: 'Bram Ember', contactTitle: 'Founder', email: 'bram@emberoak.example', phone: '(845) 555-0146', instagram: '@emberoak', founded: 2018, level: 'Brand', memberSince: 'Jun 2022', state: 'NY' },
  m19: { contactName: 'Sable Marsh', contactTitle: 'Founder', email: 'sable@sableandselvedge.example', phone: '(212) 555-0193', instagram: '@sableandselvedge', founded: 2014, level: 'Brand', memberSince: 'Jan 2020', state: 'NY' },
  m20: { contactName: 'Otis Cobble', contactTitle: 'Owner and shoemaker', email: 'otis@cobbleworks.example', phone: '(508) 555-0115', instagram: '@cobbleworks', founded: 2009, level: 'Brand', memberSince: 'Aug 2020', state: 'MA' },
  m21: { contactName: 'Della Marsh', contactTitle: 'Founder and weaver', email: 'della@marshlight.example', phone: '(912) 555-0171', instagram: '@marshlight', founded: 2020, level: 'Brand', memberSince: 'Mar 2023', state: 'GA' },
  m22: { contactName: 'Perry Purl', contactTitle: 'Founder', email: 'perry@purlandpointer.example', phone: '(603) 555-0139', instagram: '@purlandpointer', founded: 2016, level: 'Brand', memberSince: 'Jul 2021', state: 'NH' },
  m23: { contactName: 'Roman Foundry', contactTitle: 'Founder and caster', email: 'roman@foundryline.example', phone: '(313) 555-0157', instagram: '@foundryline', founded: 2017, level: 'Brand', memberSince: 'Feb 2022', state: 'MI' },
  m24: { contactName: 'Wren Quiet', contactTitle: 'Founder', email: 'wren@quiettide.example', phone: '(401) 555-0124', instagram: '@quiettide', founded: 2018, level: 'Brand', memberSince: 'Oct 2022', state: 'RI' },
  m25: { contactName: 'Iris Stonecrop', contactTitle: 'Founder and optician', email: 'iris@stonecropstudio.example', phone: '(303) 555-0182', instagram: '@stonecropstudio', founded: 2019, level: 'Brand', memberSince: 'May 2023', state: 'CO' },
  m26: { contactName: 'Eli Hale', contactTitle: 'Co-owner', email: 'eli@halebrothers.example', phone: '(207) 555-0130', instagram: '@halebrothers', founded: 1978, level: 'Brand', memberSince: 'Sep 2019', state: 'ME' },
  m27: { contactName: 'Solveig Winter', contactTitle: 'Founder', email: 'solveig@winterharborwools.example', phone: '(207) 555-0165', instagram: '@winterharborwools', founded: 2015, level: 'Brand', memberSince: 'Nov 2020', state: 'ME' },
  m28: { contactName: 'Gus Coastal', contactTitle: 'Tannery manager', email: 'gus@coastaltannery.example', phone: '(610) 555-0149', instagram: '@coastaltannery', founded: 1948, level: 'Supplier', memberSince: 'Jan 2024', state: 'PA' },
  m29: { contactName: 'Nadia Nine', contactTitle: 'Foundry director', email: 'nadia@foundrynine.example', phone: '(313) 555-0178', instagram: '@foundrynine', founded: 1962, level: 'Supplier', memberSince: 'Jan 2024', state: 'MI' },
  m30: { contactName: 'Sonny Marlow', contactTitle: 'Owner', email: 'sonny@marlowandsons.example', phone: '(401) 555-0118', instagram: '@marlowandsons', founded: 1985, level: 'Supplier', memberSince: 'Jan 2024', state: 'RI' },
}

export const MEMBER_CITIES_STATE: Record<string, string> = {
  m0: 'ME', m1: 'NY', m2: 'OR', m3: 'MN', m4: 'Oaxaca', m5: 'NC', m6: 'NM', m7: 'CA', m8: 'TX', m9: 'UK',
  m10: 'ME', m11: 'IL', m12: 'NS', m13: 'ME', m14: 'ME', m15: 'NY', m16: 'NY', m17: 'MA', m18: 'NY', m19: 'NY',
  m20: 'MA', m21: 'GA', m22: 'NH', m23: 'MI', m24: 'RI', m25: 'CO', m26: 'ME', m27: 'ME', m28: 'PA', m29: 'MI', m30: 'RI',
}
