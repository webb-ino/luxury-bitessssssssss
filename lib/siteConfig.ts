// Single source of truth for ALL branding. Nothing hardcoded elsewhere.

export const siteConfig = {
  cafe: {
    name: 'Luxury Bites',
    tagline: {
      en: 'Small-batch bakery, warm from the oven',
      hi: 'घर की बनी बेकरी, ताज़ा और गरम',
    },
    city: 'Nagpur',
    country: 'India',
    address: 'Shop 12, Pearl Market Road, Nagpur, Maharashtra 440001, India',
    phone: '+91 90000 00000',
    phoneHref: 'tel:+919000000000',
    email: 'hello@luxurybites.example',
    instagram: 'https://instagram.com/luxurybites.example',
    instagramHandle: '@luxurybites',
    whatsapp: 'https://wa.me/919000000000',
    hours: {
      en: 'Tue–Sun · 8:00 am – 9:00 pm · Monday closed',
      hi: 'मंगल–रवि · सुबह 8 – रात 9 · सोमवार बंद',
    },
    fulfilment: {
      pickupOnly: false,
      deliveryRadiusKm: 8,
      currency: 'INR',
      currencySymbol: '₹',
    },
  },
  developer: {
    name: 'Webbino',
    email: 'webbino0408@gmail.com',
    emailHref: 'mailto:webbino0408@gmail.com',
    phone: '+91 9406422417',
    phoneHref: 'tel:+919406422417',
    whatsapp: 'https://wa.me/919406422417',
  },
  url: process.env.NEXT_PUBLIC_BASE_PATH
    ? `https://example.github.io${process.env.NEXT_PUBLIC_BASE_PATH}`
    : 'https://example.github.io/luxury-bites',
} as const;

export type SiteConfig = typeof siteConfig;
