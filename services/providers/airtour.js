const SEARCH_URL = 'https://api.ahuan.ir/api/AirTour/search'

// AirTour enum: differs from Parto and the generic cabin mapping.
export const AIRTOUR_CABIN_TYPES = {
  1: { name: 'Business', label: 'بیزینس' },
  2: { name: 'First', label: 'فرست کلاس' },
  3: { name: 'PremiumBusiness', label: 'پریمیوم بیزینس' },
  4: { name: 'PremiumFirst', label: 'پریمیوم فرست کلاس' },
  5: { name: 'PremiumEconomy', label: 'پریمیوم اکونومی' },
  6: { name: 'Economy', label: 'اکونومی' }
}

// Cabin code is per direction; the offer-level cabinType can differ
// from the return cabin. The additional codes follow the existing UI convention.
const AIRTOUR_CABIN_CODES = { C: 1, F: 2, J: 3, P: 4, S: 5, Y: 6 }

export function getAirtourCabin(cabinCode, cabinType) {
  const code = String(cabinCode ?? '').trim().toUpperCase()
  const type = AIRTOUR_CABIN_CODES[code] ?? Number(cabinType)
  const cabin = AIRTOUR_CABIN_TYPES[type]

  return {
    cabinType: cabin ? type : null,
    cabinClassCode: code,
    cabinTypeName: cabin?.name || '',
    cabinName: cabin?.name || '',
    cabinLabel: cabin?.label || 'نامشخص',
    cabinKnown: Boolean(cabin)
  }
}

const normalizeCode = value => String(value ?? '').trim().toUpperCase()
const normalizeDate = value => String(value ?? '').trim().replace(/\//g, '-')
const normalizeNumber = value => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

export function buildAirtourSearchPayload(params) {
  const from = normalizeCode(params.from || params.origin)
  const to = normalizeCode(params.to || params.destination)
  const departureDate = normalizeDate(params.departureDate)
  const returnDate = normalizeDate(params.returnDate)

  if (!from || !to || !departureDate) {
    throw new Error('مبدا، مقصد یا تاریخ پرواز ایرتور مشخص نیست')
  }

  const flightSteps = [
    { origin: from, destination: to, departureDate }
  ]

  if (returnDate) {
    flightSteps.push({
      origin: to,
      destination: from,
      departureDate: returnDate
    })
  }

  const passengers = [
    { count: Number(params.adults ?? 1), type: 'Adult' },
    { count: Number(params.children ?? 0), type: 'Child' },
    { count: Number(params.infants ?? 0), type: 'Infant' }
  ]

  if (passengers.some(p => !Number.isInteger(p.count) || p.count < 0) ||
      passengers.every(p => p.count === 0)) {
    throw new Error('تعداد مسافران ایرتور معتبر نیست')
  }

  return {
    // Economy and the passenger-type strings follow the agreed sample request.
    cabinType: String(params.cabinType || 'Economy').trim(),
    flightSteps,
    passengers: passengers.filter(p => p.count > 0)
  }
}

function mapAirtourSegment(segment, fallbackCabinType) {
  const cabin = getAirtourCabin(segment.cabinCode, segment.cabinType ?? fallbackCabinType)
  const capacity = Math.max(0, normalizeNumber(segment.availableSeats))
  const bookingClass = normalizeCode(segment.classCode)

  return {
    airline: normalizeCode(segment.airlineCode || segment.operatingAirlineCode),
    operatingAirline: normalizeCode(segment.operatingAirlineCode),
    flightNumber: String(segment.flightNumber ?? '').trim(),
    origin: normalizeCode(segment.origin),
    destination: normalizeCode(segment.destination),
    departure: segment.departureDateTime || '',
    arrival: segment.arrivalDateTime || '',
    aircraftTypeCode: segment.aircraftType || '',
    aircraftTypeName: segment.aircraftType || '',
    bookingClass,
    rbd: bookingClass,
    ...cabin,
    capacity,
    journeyDuration: segment.flightDuration || '',
    baggages: Array.isArray(segment.baggages) ? segment.baggages : [],
    refundPolicies: Array.isArray(segment.refundPolicies) ? segment.refundPolicies : [],
    refNumber: segment.refNumber ?? null,
    rph: segment.rph ?? null,
    fareBasis: segment.fareBasis ?? null,
    directionIndex: Number(segment.directionIndex)
  }
}

export function mapAirtourOfferToFlight(offer) {
  const flights = Array.isArray(offer?.flights) ? offer.flights : []
  const outboundSegments = flights.filter(flight => Number(flight?.directionIndex) === 0)
  const inboundSegments = flights.filter(flight => Number(flight?.directionIndex) === 1)

  // مدل فعلی صفحه برای پرواز داخلی مستقیم، یک قطعه در هر جهت دارد.
  // پیشنهاد چندقطعه‌ای را به اشتباه به‌عنوان یک پرواز مستقیم نمایش نده.
  if (outboundSegments.length !== 1 || inboundSegments.length > 1 ||
      outboundSegments.length + inboundSegments.length !== flights.length) {
    console.warn('AIRTOUR: unsupported flight directions', offer?.sequenceNumber)
    return null
  }

  const outbound = mapAirtourSegment(outboundSegments[0], offer.cabinType)
  const inbound = inboundSegments.length ? mapAirtourSegment(inboundSegments[0]) : null

  if ([outbound, inbound].filter(Boolean).some(flight =>
    !flight.origin || !flight.destination || !flight.airline ||
    !flight.flightNumber || !flight.departure || !flight.arrival
  )) {
    return null
  }

  const capacity = Math.min(outbound.capacity, inbound?.capacity ?? outbound.capacity)
  const priceFrom = normalizeNumber(offer.displayPrice)
  const validPrice = priceFrom > 0
  const requestedFaresAvailable = offer.hasAllRequestedFares === true
  const disabled = capacity <= 0 || !validPrice || !requestedFaresAvailable

  // شناسه ترکیبی برای نمایش؛ شناسه‌های اصلی ایرتور در raw نگهداری می‌شوند.
  const id = [
    'AIRTOUR',
    ...[outbound, inbound].filter(Boolean).map(flight =>
      [
        flight.directionIndex,
        flight.airline,
        flight.origin,
        flight.destination,
        flight.flightNumber,
        flight.refNumber ?? flight.rph ?? '',
        flight.bookingClass,
        flight.departure
      ].map(value => encodeURIComponent(String(value))).join(':')
    ),
    String(offer.sequenceNumber ?? '')
  ].join('_')

  const refundable = offer.isRefundable ?? null
  const refundStatus = refundable === true
    ? 'Refundable'
    : refundable === false
      ? 'NonRefundable'
      : ''
  const capacityTitle = capacity > 0 ? `${capacity} صندلی` : 'تکمیل ظرفیت'

  return {
    ...outbound,
    id,
    provider: 'AIRTOUR',
    flightSupplier: 'AIRTOUR',
    sequenceNumber: offer.sequenceNumber,
    offerCabinType: offer.cabinType,
    isRoundTrip: Boolean(inbound),
    priceFrom: validPrice ? priceFrom : 0,
    displayPrice: validPrice ? priceFrom : 0,
    totalPrice: normalizeNumber(offer.totalPrice),
    currency: offer.currency || 'IRR',
    capacity,
    rawCapacity: capacity,
    capacityTitle,
    disabled,
    statusMessage: capacity <= 0
      ? 'تکمیل ظرفیت'
      : disabled ? 'نرخ نامشخص' : 'قابل خرید',
    refundable,
    refundStatus,
    needsFare: false,
    passengerPrices: offer.prices || {},

    ...(inbound ? {
      returnOrigin: inbound.origin,
      returnDestination: inbound.destination,
      returnDeparture: inbound.departure,
      returnArrival: inbound.arrival,
      returnFlightNumber: inbound.flightNumber,
      returnAirline: inbound.airline,
      returnBookingClass: inbound.bookingClass,
      returnRbd: inbound.rbd,
      returnCabinType: inbound.cabinType,
      returnCabinClassCode: inbound.cabinClassCode,
      returnCabinTypeName: inbound.cabinTypeName,
      returnCabinLabel: inbound.cabinLabel,
      returnCabinKnown: inbound.cabinKnown,
      returnAircraftTypeCode: inbound.aircraftTypeCode,
      returnAircraftTypeName: inbound.aircraftTypeName,
      returnCapacity: inbound.capacity,
      returnJourneyDuration: inbound.journeyDuration,
      returnBaggages: inbound.baggages,
      returnRefundPolicies: inbound.refundPolicies,
      returnRefNumber: inbound.refNumber,
      returnRph: inbound.rph,
      returnFareBasis: inbound.fareBasis
    } : {}),

    meta: {
      rbd: outbound.rbd,
      rawPrice: priceFrom,
      capacity,
      rawCapacity: capacity,
      capacityTitle,
      refundStatus,
      hasAllRequestedFares: offer.hasAllRequestedFares,
      raw: offer
    }
  }
}

// AirTour has no separate Fare request. Always use the actual Search quote.
// Changing the passenger counts requires a new search rather than guessing prices.
export function buildAirtourPassengerPrices(flight, passengerCounts) {
  const prices = flight?.passengerPrices || flight?.meta?.raw?.prices || {}
  const mapping = [
    { key: 'adult', type: 'ADL', label: 'بزرگسال' },
    { key: 'child', type: 'CHD', label: 'کودک' },
    { key: 'infant', type: 'INF', label: 'نوزاد' }
  ]

  if (flight?.disabled || flight?.meta?.raw?.hasAllRequestedFares === false) {
    throw new Error('نرخ ایرتور قابل خرید نیست')
  }

  return mapping.flatMap(({ key, type, label }) => {
    const count = Number(passengerCounts?.[key] ?? 0)
    if (!Number.isInteger(count) || count < 0) {
      throw new Error('تعداد مسافران ایرتور معتبر نیست')
    }

    const price = prices[key]
    const quotedCount = Number(price?.count ?? 0)
    if (!Number.isInteger(quotedCount) || quotedCount !== count) {
      throw new Error('تعداد مسافران ایرتور تغییر کرده است؛ دوباره جستجو کنید.')
    }
    if (count === 0) return []

    const unitPrice = Number(price?.totalFare)
    const total = Number(price?.totalPrice)

    if (!price || price.available !== true ||
        price.totalFare == null || price.totalFare === '' ||
        price.totalPrice == null || price.totalPrice === '' ||
        !Number.isFinite(unitPrice) || unitPrice < 0 ||
        !Number.isFinite(total) || total < 0) {
      throw new Error(`نرخ ${label} ایرتور در دسترس نیست`)
    }

    // Contract/passenger uses the unit price; do not silently create an
    // inconsistent contract if the quote cannot be represented that way.
    if (unitPrice * count !== total) {
      throw new Error(`مبلغ کل و نرخ واحد ${label} ایرتور مطابقت ندارد؛ دوباره جستجو کنید.`)
    }

    return [{ type, label, count, unitPrice, total }]
  })
}

export function buildAirtourSearchPricing(flight, passengerCounts, index = 0) {
  const passengerPrices = buildAirtourPassengerPrices(flight, passengerCounts)
  const totalPrice = passengerPrices.reduce((sum, item) => sum + item.total, 0)
  const quotedTotal = Number(flight?.meta?.raw?.totalPrice ?? flight?.totalPrice)

  if (!passengerPrices.length || !Number.isFinite(totalPrice) || totalPrice <= 0 ||
      !Number.isFinite(quotedTotal) || quotedTotal !== totalPrice) {
    throw new Error('مبلغ کل ایرتور با نرخ جستجو مطابقت ندارد؛ دوباره جستجو کنید.')
  }

  return {
    key: `${flight?.id || 'flight'}-${index}`,
    flightId: flight?.id || null,
    provider: 'AIRTOUR',
    airline: flight?.airline || '',
    flightNumber: flight?.flightNumber || '',
    route: `${flight?.origin || ''}-${flight?.destination || ''}`,
    departure: flight?.departure || '',
    // Intentionally no Fare request or artificial Fare object.
    fare: null,
    passengerPrices,
    totalPrice,
    currency: flight?.currency || 'IRR'
  }
}

export async function searchAirtourFlights(params) {
  const payload = buildAirtourSearchPayload(params)
  console.log('AIRTOUR Search Request:', payload)

  const response = await $fetch(SEARCH_URL, {
    method: 'POST',
    body: payload,
    retry: 0
  })

  console.log('AIRTOUR Search Response:', response)

  if (response?.success !== true) {
    throw new Error(response?.message || 'جستجوی پرواز ایرتور ناموفق بود')
  }

  if (response.isFinished === false) {
    // قرارداد API برای ادامه جستجو هنوز مشخص نیست؛ فقط نتیجه موجود نمایش داده می‌شود.
    console.warn('AIRTOUR Search is not finished; showing available offers')
  }

  const offers = Array.isArray(response.flightOffers) ? response.flightOffers : []
  const isRoundTrip = payload.flightSteps.length === 2

  const flights = offers
    .map(mapAirtourOfferToFlight)
    .filter(Boolean)
    .filter(flight => flight.isRoundTrip === isRoundTrip)

  console.log('AIRTOUR Mapped Flights:', flights)
  return flights
}

// Reserve uses the original Search offer, not the formatted display fields.
// In particular, a paired offer can have different classes/cabins per direction.
const RESERVE_URL = 'https://api.ahuan.ir/api/AirTour/reserve'

// حالت موفق تست: fareBasis برابر null. بعد از اصلاح/تأیید بک‌اند
// برای ارسال مبلغ کل Search، فلگ زیر را true کنید.
const AIRTOUR_SEND_TOTAL_PRICE_IN_FARE_BASIS = false

export function buildAirtourReservePayload(flight, passengers) {
  const offer = flight?.meta?.raw
  if (String(flight?.provider || flight?.flightSupplier || '').toUpperCase() !== 'AIRTOUR' ||
      !offer || !Array.isArray(offer.flights) || flight.disabled) {
    throw new Error('اطلاعات پیشنهاد جستجوی ایرتور برای رزرو معتبر نیست')
  }

  const cabinType = Number(offer.cabinType)
  if (!Number.isInteger(cabinType) || !AIRTOUR_CABIN_TYPES[cabinType]) {
    throw new Error('نوع کابین پیشنهاد ایرتور مشخص نیست')
  }

  const flights = offer.flights.map(segment => {
    const directionIndex = Number(segment.directionIndex)
    const result = {
      directionIndex,
      origin: String(segment.origin ?? '').trim(),
      destination: String(segment.destination ?? '').trim(),
      flightNumber: String(segment.flightNumber ?? '').trim(),
      airlineCode: String(segment.airlineCode || segment.operatingAirlineCode || '').trim(),
      classCode: String(segment.classCode ?? '').trim(),
      cabinCode: String(segment.cabinCode ?? '').trim(),
      // Preserve the wall-clock datetime returned by Search (no timezone conversion).
      departureDateTime: String(segment.departureDateTime ?? '').trim()
    }

    if (segment.directionIndex == null || String(segment.directionIndex).trim() === '' ||
        ![0, 1].includes(directionIndex) ||
        ['origin', 'destination', 'flightNumber', 'airlineCode', 'classCode',
          'cabinCode', 'departureDateTime'].some(key => !result[key])) {
      throw new Error('اطلاعات مسیر پرواز ایرتور برای رزرو ناقص است')
    }

    return result
  }).sort((a, b) => a.directionIndex - b.directionIndex)

  const expectedDirections = flight.isRoundTrip ? [0, 1] : [0]
  if (flights.length !== expectedDirections.length ||
      flights.some((segment, index) => segment.directionIndex !== expectedDirections[index])) {
    throw new Error('مسیرهای پیشنهاد رزرو ایرتور با انتخاب کاربر مطابقت ندارند')
  }

  if (!Array.isArray(passengers) || !passengers.length ||
      passengers.some(p => !p || ![1, 2, 3].includes(p.passengerType))) {
    throw new Error('اطلاعات مسافران رزرو ایرتور معتبر نیست')
  }

  // Verify that the passengers still match this Search quote. No Fare API.
  const pricing = buildAirtourSearchPricing(flight, {
    adult: passengers.filter(p => p.passengerType === 1).length,
    child: passengers.filter(p => p.passengerType === 2).length,
    infant: passengers.filter(p => p.passengerType === 3).length
  })

  // fareBasis is the total Search price (IRR) for all passengers and all
  // directions of this offer, as a string. Never use displayPrice or split
  // the total artificially between the two flights of a paired offer.
  const fareBasis = AIRTOUR_SEND_TOTAL_PRICE_IN_FARE_BASIS
    ? String(pricing.totalPrice)
    : null
  return {
    cabinType,
    flights: flights.map(segment => ({ ...segment, fareBasis })),
    passengers
  }
}

export async function reserveAirtourFlight(flight, passengers) {
  const payload = buildAirtourReservePayload(flight, passengers)

  // A retry after a network error may create a duplicate reservation.
  // Never send this request automatically a second time.
  return await $fetch(RESERVE_URL, {
    method: 'POST',
    body: payload,
    retry: 0
  })
}
