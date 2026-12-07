export type Service = {
  slug: string
  title: string
  short: string
  status: 'Available now' | 'Coming next'
  authority: string
  source: string
  formSource?: string
}

// Keep the catalogue honest: only researched service paths are available.
export const services: Service[] = [
  {
    slug: 'passport',
    title: 'Passport services',
    short: 'New passport, renewal and replacement guidance',
    status: 'Available now',
    authority: 'Department of Immigration and Emigration',
    source: 'https://www.immigration.gov.lk/pages_e.php?id=8',
    formSource: 'https://www.immigration.gov.lk/pages_e.php?id=24',
  },
  {
    slug: 'nic',
    title: 'National Identity Card',
    short: 'First-time National Identity Card application guidance',
    status: 'Available now',
    authority: 'Department for Registration of Persons',
    source: 'https://drp.gov.lk/en/normal.php',
  },
  {
    slug: 'driving-licence',
    title: 'Driving licence',
    short: 'First-time light-vehicle licence and renewal guidance',
    status: 'Available now',
    authority: 'Department of Motor Traffic',
    source: 'https://dmt.gov.lk/index.php?id=48&lang=en&option=com_content&view=article',
  },
  {
    slug: 'birth-certificate',
    title: 'Birth certificate',
    short: 'Local birth registration and certified copy guidance',
    status: 'Available now',
    authority: "Registrar General's Department",
    source: 'https://www.rgd.gov.lk/web/index.php/en/e-services/e-bmd/request-certified-copies-of-birth-marriage-and-death-certificates-online',
  },
]
