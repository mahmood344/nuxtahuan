const BASE_URL = 'https://api.ahuan.ir/api'

const SEPEHRAN_CABIN_LABELS = {
  Economy: 'اکونومی',
  PremiumEconomy: 'پریمیوم اکونومی',
  Business: 'بیزینس',
  PremiumBusiness: 'پریمیوم بیزینس',
  First: 'فرست کلاس',
  PremiumFirst: 'پریمیوم فرست کلاس'
}

/*
|--------------------------------------------------------------------------
| Build Search Payload
|--------------------------------------------------------------------------
*/

export function buildSepehranSearchPayload(params) {
  const from = String(params.from || '')
    .trim()
    .toUpperCase()

  const to = String(params.to || '')
    .trim()
    .toUpperCase()

  const normalizeDate = date =>
    String(date || '').trim().replace(/\//g, '-')

  const flightSteps = [
    {
      origins: [from],
      destinations: [to],
      departureDate: normalizeDate(params.departureDate)
    }
  ]

  if (params.returnDate) {
    flightSteps.push({
      origins: [to],
      destinations: [from],
      departureDate: normalizeDate(params.returnDate)
    })
  }

  const passengers = [
    {
      count: Number(params.adults || 1),
      type: 'Adult'
    },
    {
      count: Number(params.children || 0),
      type: 'Child'
    },
    {
      count: Number(params.infants || 0),
      type: 'Infant'
    }
  ].filter(passenger => passenger.count > 0)

  return {
    flightSteps,
    passengers
  }
}

/*
|--------------------------------------------------------------------------
| Map Sepehran Offer
|--------------------------------------------------------------------------
*/

export function mapSepehranOfferToFlight(offer) {
  const itinerary = offer?.flightItinerary?.[0]

  const segments = itinerary?.flightSegments || []

  const segment = segments[0]

  if (!offer?.id || !itinerary || !segment) {
    return null
  }

  const priceInfo = itinerary.flightItineraryPrice
    || offer.totalFlightPrice

  const passengerPrices =
    priceInfo?.flightPassengerPrices || []

  const adultPrice = passengerPrices.find(
    passenger => passenger.code === 'Adult'
  )

  const numericPrice = Number(
    adultPrice?.totalSale ?? adultPrice?.totalFare ?? 0
  )

  const priceFrom =
    Number.isFinite(numericPrice) && numericPrice > 0
      ? numericPrice
      : 0

  const rawCapacity = itinerary.capacity

  const numericCapacity = Number(rawCapacity)

  const capacity = Number.isFinite(numericCapacity)
    && numericCapacity > 0
      ? numericCapacity
      : 0

  const flightStatus = String(
    itinerary.flightStatus || ''
  ).trim()

  const disabled =
    flightStatus !== 'Avail' ||
    capacity <= 0 ||
    priceFrom <= 0

  let statusMessage = 'غیرقابل خرید'

  if (flightStatus === 'Cancel') {
    statusMessage = 'کنسل شده'
  } else if (
    flightStatus === 'Close' ||
    capacity <= 0
  ) {
    statusMessage = 'تکمیل ظرفیت'
  } else if (flightStatus === 'Avail') {
    statusMessage = priceFrom > 0
      ? 'قابل خرید'
      : 'نرخ نامشخص'
  }

  const rbd = String(
    segment.classCode || ''
  ).trim().toUpperCase()

  const cabinTypeName = String(
    segment.cabinType || ''
  ).trim()

  const cabinLabel =
    SEPEHRAN_CABIN_LABELS[cabinTypeName]
    || 'نامشخص'

  const capacityTitle = capacity > 0
    ? `${capacity} صندلی`
    : 'بدون ظرفیت'

  const refundable = offer.isRefundable ?? null

  const refundStatus =
    refundable === true
      ? 'Refundable'
      : refundable === false
        ? 'NonRefundable'
        : ''

  return {
    id: offer.id,

    provider: 'SEPEHRAN',
additionalData: offer.additionalData,
    airline:
      segment.marketingAirline ||
      segment.operatingAirline ||
      'IS',

    flightNumber: String(
      segment.flightNumber || ''
    ),

    origin:
      itinerary.originAirportCode ||
      segment.originAirport,

    destination:
      itinerary.destinationAirportCode ||
      segment.destinationAirport,

    departure:
      itinerary.departureDateTime ||
      segment.departureDateTime,

    arrival:
      itinerary.arrivalDateTime ||
      segment.arrivalDateTime,

    aircraftTypeCode:
      segment.airplane?.code || '',

    aircraftTypeName:
      segment.airplane?.code || '',

    bookingClass: rbd,

    rbd,

    cabinClassCode: '',

    cabinTypeName,

    cabinLabel,

    cabinKnown: cabinLabel !== 'نامشخص',

    priceFrom,

    currency:
      adultPrice?.currency ||
      priceInfo?.currency ||
      'IRR',

    capacity,

    rawCapacity,

    capacityTitle,

    disabled,

    statusMessage,

    needsFare: false,

    refundable,

    refundStatus,

    isCharter: itinerary.isCharter,

    isReserveRequired: offer.isReserveRequired,

    journeyDuration:
      itinerary.journeyDuration ||
      segment.journeyDuration,

    baggages: segment.baggages || [],

    meta: {
      rbd,

      offerId: offer.id,

      rawPrice: priceFrom,

      capacity,

      rawCapacity,

      capacityTitle,

      refundStatus,

      flightStatus,

      additionalData: offer.additionalData,

      raw: offer
    }
  }
}
function mapSepehranRoundTrip(outboundOffer, returnOffer) {
  const outbound = mapSepehranOfferToFlight(outboundOffer)
  const inbound = mapSepehranOfferToFlight(returnOffer)

  if (!outbound || !inbound) return null

  const capacity = Math.min(
    outbound.capacity,
    inbound.capacity
  )

  return {
    ...outbound,

    id: `SEPEHRAN-${outbound.id}-${inbound.id}`,

    provider: 'SEPEHRAN',

    isRoundTrip: true,

    returnOrigin: inbound.origin,
    returnDestination: inbound.destination,

    returnDeparture: inbound.departure,
    returnArrival: inbound.arrival,

    returnFlightNumber: inbound.flightNumber,
    returnAirline: inbound.airline,

    returnBookingClass: inbound.bookingClass,
    returnRbd: inbound.rbd,

    returnAircraftTypeCode: inbound.aircraftTypeCode,
    returnAircraftTypeName: inbound.aircraftTypeName,

    priceFrom: outbound.priceFrom + inbound.priceFrom,

    capacity,

    rawCapacity: capacity,

    capacityTitle:
      capacity > 0
        ? `${capacity} صندلی`
        : 'بدون ظرفیت',

    disabled: outbound.disabled || inbound.disabled,

    statusMessage: outbound.disabled
      ? outbound.statusMessage
      : inbound.disabled
        ? inbound.statusMessage
        : 'قابل خرید',

    refundable:
      outbound.refundable === false ||
      inbound.refundable === false
        ? false
        : outbound.refundable === true &&
          inbound.refundable === true
          ? true
          : null,

    outboundOfferId: outboundOffer.id,
    returnOfferId: returnOffer.id,

    meta: {
      ...outbound.meta,

      outboundOfferId: outboundOffer.id,
      returnOfferId: returnOffer.id,

      outboundOffer,
      returnOffer,

      outboundPrice: outbound.priceFrom,
      returnPrice: inbound.priceFrom
    }
  }
}
/*
|--------------------------------------------------------------------------
| Search Sepehran Flights
|--------------------------------------------------------------------------
*/

export async function searchSepehranFlights(params) {
  const payload = buildSepehranSearchPayload(params)

  console.log('SEPEHRAN Search Request:', payload)

  const response = await $fetch(
    `${BASE_URL}/Sepehran/search`,
    {
      method: 'POST',
      body: payload
    }
  )

  console.log('SEPEHRAN Search Response:', response)

  if (response?.errorCode != null) {
    throw new Error(
      response.message ||
      `SEPEHRAN Error: ${response.errorCode}`
    )
  }

  const offers = Array.isArray(response?.flightOffers)
    ? response.flightOffers
    : []

  let flights = []

  if (Number(response.routeType) === 2) {
    const outboundOffers = offers.filter(
      offer => offer.additionalData === 'Outbound'
    )

    const returnOffers = offers.filter(
      offer => offer.additionalData === 'Return'
    )

    if (
      outboundOffers.length === 1 &&
      returnOffers.length === 1
    ) {
      const flight = mapSepehranRoundTrip(
        outboundOffers[0],
        returnOffers[0]
      )

      if (flight) flights.push(flight)
    } else {
      console.warn(
        'SEPEHRAN: Round-trip pairing is not defined',
        offers
      )
    }
  } else {
    flights = offers
      .map(mapSepehranOfferToFlight)
      .filter(Boolean)
      .map(flight => ({
        ...flight,
        isRoundTrip: false
      }))
  }

  console.log('SEPEHRAN Mapped Flights:', flights)

  return flights
}

export async function getSepehranFlightFare(flight, params) {
  const normalizeDate = date =>
    String(date || '')
      .trim()
      .split('T')[0]
      .replace(/\//g, '-')

  const passengers = [
    {
      count: Number(params.adults || 1),
      type: 'Adult'
    },
    {
      count: Number(params.children || 0),
      type: 'Child'
    },
    {
      count: Number(params.infants || 0),
      type: 'Infant'
    }
  ].filter(passenger => passenger.count > 0)

  const flightIds = [
    flight.isRoundTrip
      ? flight.outboundOfferId
      : flight.id
  ]

  const flightSteps = [
    {
      origins: [flight.origin],
      destinations: [flight.destination],
      departureDate: normalizeDate(flight.departure)
    }
  ]

  /*
   * Round Trip
   */
  if (flight.isRoundTrip) {
    flightIds.push(flight.returnOfferId)

    flightSteps.push({
      origins: [flight.returnOrigin],
      destinations: [flight.returnDestination],
      departureDate: normalizeDate(
        flight.returnDeparture
      )
    })
  }

  if (flightIds.some(id => !id)) {
    throw new Error(
      'SEPEHRAN: Flight ID is missing'
    )
  }

  const payload = {
    flightIds,
    flightSteps,
    passengers
  }

  console.log('SEPEHRAN Fare Request:', payload)

  const response = await $fetch(
    `${BASE_URL}/Sepehran/fare`,
    {
      method: 'POST',
      body: payload
    }
  )

  console.log('SEPEHRAN Fare Response:', response)

  return response
}
function buildSepehranReserveFlightData(flight) {
  const normalizeDate = date =>
    String(date || '')
      .trim()
      .split('T')[0]
      .replace(/\//g, '-')

  const flightIds = [
    flight.isRoundTrip
      ? flight.outboundOfferId
      : flight.id
  ]

  const flightSteps = [
    {
      origins: [flight.origin],
      destinations: [flight.destination],
      departureDate: normalizeDate(flight.departure)
    }
  ]

  if (flight.isRoundTrip) {
    flightIds.push(flight.returnOfferId)

    flightSteps.push({
      origins: [flight.returnOrigin],
      destinations: [flight.returnDestination],
      departureDate: normalizeDate(flight.returnDeparture)
    })
  }

  if (flightIds.some(id => !id)) {
    throw new Error('SEPEHRAN: Flight ID is missing')
  }

  return {
    flightIds,
    flightSteps,
    departureDate: normalizeDate(flight.departure)
  }
}

export async function reserveSepehranFlight(
  flight,
  passengers,
  contactInfo
) {
  const payload = {
    ...buildSepehranReserveFlightData(flight),

    threshold: '',

    passengers,

    contactInfoModel: contactInfo.mobile
  }

  const response = await $fetch(
    `${BASE_URL}/Sepehran/reserve`,
    {
      method: 'POST',
      body: payload
    }
  )

  return response
}