function buildNiraFlightClassMap(items) {
  const result = {}

  for (const airline of items || []) {
    const airlineCode = String(
      airline?.airlineCode || ''
    ).trim().toUpperCase()

    if (!airlineCode) continue

    result[airlineCode] = {}

    const classes = Array.isArray(airline?.flightClasses)
      ? airline.flightClasses
      : []

    for (const item of classes) {
      const flightClassCode = String(
        item?.flightClassCode || ''
      ).trim().toUpperCase()

      if (!flightClassCode) continue

      result[airlineCode][flightClassCode] = {
        airlineCode,
        airlineName: airline.airlineName || '',
        flightClassCode,
        cabinClassCode: String(
          item?.cabinClassCode || ''
        ).trim().toUpperCase(),
        cabinType: String(
          item?.cabinType || ''
        ).trim()
      }
    }
  }

  return result
}
const NIRA_FLIGHT_CLASS_MAP =
  buildNiraFlightClassMap(NIRA_FLIGHT_CLASSES)        
import { defineStore } from 'pinia'
import { searchAllProviders } from '~/services/searchFlights.js'
import { NIRA_FLIGHT_CLASSES } from './niraFlightClasses.js'
export const useFlightStore = defineStore('flights', {
  state: () => ({
    contractCompanies: [],
    contractCompaniesLoading: false,
    contractCompaniesError: '',
    contractCompaniesLoaded: false,
    contractCompanyAccount: '',
    contractCompanyRequestId: 0,
    selectedContractCompany: null,
     niraFlightClasses: NIRA_FLIGHT_CLASSES,
    niraFlightClassMap: NIRA_FLIGHT_CLASS_MAP,
    popularCities: [
      // {
      //   id: 1,
      //   countryCode: 'IR',
      //   countryNicName: 'ایران',
      //   cityName: 'Tehran',
      //   cityNicName: 'تی تی کیو',
      //   cityCode: 'TTQ',
      //   iataCode: 'TTQ',
      //   name: 'Mehrabad Arpt',
      //   nicName: 'فرودگاه مهرآباد',
      //   isCity: false,
      //   latitude: null,
      //   longitude: null,
      //   orderId: 1
      // },
      // {
      //   id: 1,
      //   countryCode: 'IR',
      //   countryNicName: 'ایران',
      //   cityName: 'Tehran',
      //   cityNicName: 'یوجی تی',
      //   cityCode: 'UGT',
      //   iataCode: 'UGT',
      //   name: 'Mehrabad Arpt',
      //   nicName: 'فرودگاه مهرآباد',
      //   isCity: false,
      //   latitude: null,
      //   longitude: null,
      //   orderId: 1
      // },
      {
        id: 1001,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Tehran',
        cityNicName: 'تهران',
        cityCode: 'THR',
        iataCode: 'THR',
        name: 'Mehrabad Airport',
        nicName: 'فرودگاه مهرآباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 1
      },
      {
        id: 1002,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Mashhad',
        cityNicName: 'مشهد',
        cityCode: 'MHD',
        iataCode: 'MHD',
        name: 'Mashhad Intl',
        nicName: 'فرودگاه بین‌المللی شهید هاشمی‌نژاد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 2
      },
      {
        id: 1003,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Shiraz',
        cityNicName: 'شیراز',
        cityCode: 'SYZ',
        iataCode: 'SYZ',
        name: 'Shiraz Intl',
        nicName: 'فرودگاه بین‌المللی شیراز',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 3
      },
      {
        id: 1004,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Isfahan',
        cityNicName: 'اصفهان',
        cityCode: 'IFN',
        iataCode: 'IFN',
        name: 'Isfahan Intl',
        nicName: 'فرودگاه بین‌المللی شهید بهشتی',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 4
      },
      {
        id: 1005,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Ahvaz',
        cityNicName: 'اهواز',
        cityCode: 'AWZ',
        iataCode: 'AWZ',
        name: 'Ahvaz Airport',
        nicName: 'فرودگاه اهواز',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 5
      },
      {
        id: 1006,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Kish',
        cityNicName: 'کیش',
        cityCode: 'KIH',
        iataCode: 'KIH',
        name: 'Kish Airport',
        nicName: 'فرودگاه بین‌المللی کیش',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 6
      },
      {
        id: 1007,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Bandar Abbas',
        cityNicName: 'بندرعباس',
        cityCode: 'BND',
        iataCode: 'BND',
        name: 'Bandar Abbas Intl',
        nicName: 'فرودگاه بین‌المللی بندرعباس',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 7
      },
      {
        id: 1008,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Gonabad',
        cityNicName: 'گناباد',
        cityCode: 'GNB',
        iataCode: 'GNB',
        name: 'Gonabad Airport',
        nicName: 'فرودگاه شهدای گناباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 8
      }
    ],

    iranAirports: [
      {
        id: 1,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Tehran',
        cityNicName: 'تهران',
        cityCode: 'THR',
        iataCode: 'THR',
        name: 'Mehrabad Arpt',
        nicName: 'فرودگاه مهرآباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 1
      },
      {
        id: 2,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Gonabad',
        cityNicName: 'گناباد',
        cityCode: 'MDN',
        iataCode: 'MDN',
        name: 'Shahadaey Gonabad Arpt',
        nicName: 'فرودگاه شهدای گناباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 2
      },
      {
        id: 3,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Mashhad',
        cityNicName: 'مشهد',
        cityCode: 'MHD',
        iataCode: 'MHD',
        name: 'Mashad Arpt',
        nicName: 'فرودگاه مشهد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 3
      },
      {
        id: 4,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Shiraz',
        cityNicName: 'شیراز',
        cityCode: 'SYZ',
        iataCode: 'SYZ',
        name: 'Shiraz Arpt',
        nicName: 'فرودگاه شیراز',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 4
      },
      {
        id: 5,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Ahwaz',
        cityNicName: 'اهواز',
        cityCode: 'AWZ',
        iataCode: 'AWZ',
        name: 'Ahwaz Arpt',
        nicName: 'فرودگاه اهواز',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 5
      },
      {
        id: 6,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Isfahan',
        cityNicName: 'اصفهان',
        cityCode: 'IFN',
        iataCode: 'IFN',
        name: 'Isfahan Arpt',
        nicName: 'فرودگاه اصفهان',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 6
      },
      {
        id: 7,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Tabriz',
        cityNicName: 'تبریز',
        cityCode: 'TBZ',
        iataCode: 'TBZ',
        name: 'Tabriz International Arpt',
        nicName: 'فرودگاه تبریز',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 7
      },
      {
        id: 8,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Kish',
        cityNicName: 'کیش',
        cityCode: 'KIH',
        iataCode: 'KIH',
        name: 'Kish Island Arpt',
        nicName: 'فرودگاه کیش',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 8
      },
      {
        id: 9,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Bandar Abbas',
        cityNicName: 'بندر عباس',
        cityCode: 'BND',
        iataCode: 'BND',
        name: 'Bandar Abbas Arpt',
        nicName: 'فرودگاه بندرعباس',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 9
      },
      {
        id: 10,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Qeshm',
        cityNicName: 'قشم',
        cityCode: 'GSM',
        iataCode: 'GSM',
        name: 'Dayrestan Airport',
        nicName: 'فرودگاه قشم',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 10
      },
      {
  id: 1009,
  countryCode: 'IR',
  countryNicName: 'ایران',
  cityName: 'Kerman',
  cityNicName: 'کرمان',
  cityCode: 'KER',
  iataCode: 'KER',
  name: 'Kerman Airport',
  nicName: 'فرودگاه کرمان',
  isCity: false,
  latitude: null,
  longitude: null,
  orderId: 9
},
{
  id: 1010,
  countryCode: 'IR',
  countryNicName: 'ایران',
  cityName: 'Ardabil',
  cityNicName: 'اردبیل',
  cityCode: 'ADU',
  iataCode: 'ADU',
  name: 'Ardabil Airport',
  nicName: 'فرودگاه اردبیل',
  isCity: false,
  latitude: null,
  longitude: null,
  orderId: 10
}
    ],
airportCache:{},
airportLoading:{},
    airlines: [
  {
    code: 'I3',
    name: 'آتا',
    logo: '/imgs/flight/airlines/ata.png',
    website: 'http://ra.ataair.ir'
  },
  {
    code: 'W5',
    name: 'ماهان',
    logo: '/imgs/flight/airlines/mahan.png',
    website: 'http://ra.ataair.ir'
  },
  {
    code: 'Y9',
    name: 'کیش‌ایر',
    logo: '/imgs/flight/airlines/kishair.png',
    website: 'https://crs.kishairlines.ir'
  },
  {
    code: 'J1',
    name: 'معراج',
    logo: '/imgs/flight/airlines/meraj.png',
    website: 'http://ra.meraj.aero'
  },
  {
    code: 'QB',
    name: 'قشم‌ایر',
    logo: '/imgs/flight/airlines/gheshm.png',
    website: 'http://pra.qeshm-air.com'
  },
  {
    code: 'HH',
    name: 'تابان',
    logo: '/imgs/flight/airlines/taban.png',
    website: 'http://epay.taban.aero'
  },
  {
    code: 'EP',
    name: 'آسمان',
    logo: '/imgs/flight/airlines/aseman.png',
    website: 'http://ra.iaa.ir'
  },
  {
    code: 'ZV',
    name: 'زاگرس',
    logo: '/imgs/flight/airlines/zagros.png',
    website: 'http://ra.zagrosairlines.com'
  },
  {
    code: 'NV',
    name: 'نفت',
    logo: '/imgs/flight/airlines/naft.png',
    website: 'http://pra.karunair.ir'
  },
  {
    code: 'VR',
    name: 'وارش',
    logo: '/imgs/flight/airlines/varesh.png',
    website: 'http://vr.nirasoft.ir'
  },
  {
    code: 'IRZ',
    name: 'ساها',
    logo: '/imgs/flight/airlines/saha.png',
    website: 'http://ra.sahaair.com/'
  },
  {
    code: 'FP',
    name: 'فلای‌پرشیا',
    logo: '/imgs/flight/airlines/flypersia.png',
    website: 'http://fp.nirasoft.ir'
  },
  {
    code: 'CPN',
    name: 'کاسپین',
    logo: '/imgs/flight/airlines/caspian.png',
    website: 'http://ra.caspianairlines.com'
  },
  {
    code: 'PA',
    name: 'پارس‌ایر',
    logo: '/imgs/flight/airlines/parsair1.png',
    website: 'https://nrs.parsair.ir/'
  }
],
airlineIdMap : {
  I3: 489,
  Y9: 1016,
  QB: 761,
  HH: 470,
  EP: 376,
  ZV: 1064,
  NV: 683,
  J1: 535,
  VR: 8,
  IRZ: 6,
  FP: 410,
  CPN: 515,
  IS: 7,
  A1: 212,
  RI: 802,
  W5: 956,
  IR: 512,
  PA: 1072,
  PY: 4,
  B9: 256,
  A7: 218,
  YAZDAIR: 1074,
  AVAAIR: 1076,
  H8: 1070
},
basicAirlines:[],
basicAirlinesLoading:false,
basicAirlinesLoaded:false,

airportCache:{},
airportLoading:{},
    flights: [],
    countries:[],
  countriesLoading:false,
  countriesLoaded:false,
    loading: false,
    authLoading: false,
    backgroundLoading: false,
    searchFinished: false,
    partoSessionId:null,
    selectedFlight: null,
    selectedDepartureFlight: null,
    selectedReturnFlight: null,
    currentStep: 0,
    abortController: null,
    lastSearchParams: null,

    pricingRefreshLoading: false,
    selectedFlightsFinalPricing: [],
    finalBookingPrice: 0,
    pricingRefreshError: '',
    isUserLoggedIn: false, 
   isAuthModalOpen: false,
    authStep: 'mobile', // 'mobile' | 'register' | 'otp'
    authLoading: false, // لودینگ اختصاصی برای بخش لاگین
    mobile: '',
    userData: null,
    error: '',
    successMessage: '',
    pendingAction: null,
  }),

  getters: {
    getNiraFlightClass: (state) => (airlineCode, flightClassCode) => {
  const airline = String(airlineCode || '')
    .trim()
    .toUpperCase()

  const originalClass = String(flightClassCode || '')
    .trim()
    .toUpperCase()

  if (!airline || !originalClass) {
    return null
  }

  // استثنای ماهان در Availability نیرا
  // W برای تشخیص کابین به رکورد P نگاشت می‌شود
  const lookupClass =
    airline === 'W5' && originalClass === 'W'
      ? 'P'
      : originalClass

  const classInfo =
    state.niraFlightClassMap?.[airline]?.[lookupClass]

  if (!classInfo) {
    return null
  }

  return {
    ...classInfo,
    flightClassCode: originalClass,
    lookupClassCode: lookupClass
  }
},
    getAirportByCode:(state)=>(code)=>{
  return state.airportCache[
    String(code||'')
      .trim()
      .toUpperCase()
  ]||null
},

getAirportCityName:(state)=>(code)=>{
  const normalized=
    String(code||'')
      .trim()
      .toUpperCase()

  const airport=
    state.airportCache[
      normalized
    ]

  return String(
    airport?.cityNicName||
    airport?.cityName||
    normalized||
    ''
  ).trim()
},

getAirportName:(state)=>(code)=>{
  const normalized=
    String(code||'')
      .trim()
      .toUpperCase()

  const airport=
    state.airportCache[
      normalized
    ]

  return String(
    airport?.nicName||
    airport?.name||
    normalized||
    ''
  ).trim()
},
     isLoggedIn: (state) => {
      // اگر از قبل در استیت به عنوان لاگین‌شده علامت‌گذاری شده یا کوکی وجود دارد
      if (state.isUserLoggedIn) return true
      const token = useCookie('token')
      return !!token.value
    },
    userName: (state) => state.userData ? `${state.userData.firstName} ${state.userData.lastName}` : 'پنل کاربری',
    getAirlineId:(state)=>(value)=>{
  const code=
    String(value||'')
      .trim()
      .toUpperCase()

  const basicAirline=
    state.basicAirlines.find(
      item=>
        String(item?.iataCode||'')
          .trim()
          .toUpperCase()===
        code
    )

  if(
    Number(basicAirline?.id)>0
  ){
    return Number(
      basicAirline.id
    )
  }

  return Number(
    state.airlineIdMap[code]||0
  )
},
getAirlineByCode:(state)=>(value)=>{
  const code=
    String(value||'')
      .trim()
      .toUpperCase()

  if(!code){
    return null
  }

  const basic=
    state.basicAirlines.find(
      item=>
        String(
          item?.iataCode||''
        )
          .trim()
          .toUpperCase()===
        code
    )

  if(basic){
    return basic
  }

  return state.airlines.find(
    item=>
      String(
        item?.code||''
      )
        .trim()
        .toUpperCase()===
      code
  )||null
},
  getAirlineCode:(state)=>(id)=>{
  const numericId=
    Number(id)

  const basicAirline=
    state.basicAirlines.find(
      item=>
        Number(item?.id)===
        numericId
    )

  if(basicAirline?.iataCode){
    return String(
      basicAirline.iataCode
    )
      .trim()
      .toUpperCase()
  }

  const entry=
    Object.entries(
      state.airlineIdMap
    ).find(
      ([_,value])=>
        Number(value)===
        numericId
    )

  return entry
    ?entry[0]
    :''
},
    pricedFlightsCount(state) {
      if (!state.flights) return 0

      return state.flights.filter((flight) => {
        const price = flight?.priceFrom
        if (price === null || price === undefined || price === '' || price === '-') {
          return false
        }

        const numPrice = Number(price)
        return !Number.isNaN(numPrice) && numPrice > 0
      }).length
    },

    hasSelectedDeparture(state) {
      return !!state.selectedDepartureFlight
    },

    hasSelectedReturn(state) {
      return !!state.selectedReturnFlight
    },

    hasRoundTripSelection(state) {
      if (state.selectedDepartureFlight?.isRoundTrip && state.selectedDepartureFlight?.provider !== 'NIRA') {
        return true
      }

      return !!state.selectedDepartureFlight && !!state.selectedReturnFlight
    },

    selectedFlights(state) {
      const items = []

      if (state.selectedDepartureFlight) {
        items.push(state.selectedDepartureFlight)
      }

      if (state.selectedReturnFlight) {
        items.push(state.selectedReturnFlight)
      }

      return items
    },
 hasFinalPricing(state) {
      return Array.isArray(state.selectedFlightsFinalPricing) && state.selectedFlightsFinalPricing.length > 0
    },

    finalPricingItems(state) {
      return state.selectedFlightsFinalPricing || []
    },
    selectedTrip(state) {
      if (
        state.selectedDepartureFlight?.isRoundTrip &&
        state.selectedDepartureFlight?.provider !== 'NIRA'
      ) {
        return state.selectedDepartureFlight
      }

      if (state.selectedDepartureFlight && state.selectedReturnFlight) {
        return {
          provider: 'NIRA',
          isRoundTrip: true,
          outbound: state.selectedDepartureFlight,
          inbound: state.selectedReturnFlight,
          priceFrom:
            Number(state.selectedDepartureFlight?.priceFrom || 0) +
            Number(state.selectedReturnFlight?.priceFrom || 0),
          currency: state.selectedDepartureFlight?.currency || 'IRR'
        }
      }

      return state.selectedDepartureFlight || null
    }
  },

  actions: {
    setContractCompanyAccount(key) {
      if (this.contractCompanyAccount === key) return
      this.contractCompanyRequestId++
      this.contractCompanyAccount = key
      this.contractCompanies = []
      this.contractCompaniesLoaded = false
      this.contractCompaniesLoading = false
      this.contractCompaniesError = ''
      this.selectedContractCompany = null
    },
    async loadContractCompanies(key) {
      if (!key || key !== this.contractCompanyAccount || this.contractCompaniesLoaded || this.contractCompaniesLoading) return
      const requestId = ++this.contractCompanyRequestId
      this.contractCompaniesLoading = true
      this.contractCompaniesError = ''
      try {
        const response = await $fetch('https://api.ahuan.ir/api/Contract/company/companies', { method: 'GET', retry: 0 })
        const rows = response?.data ?? response
        if (!Array.isArray(rows)) throw new Error('Invalid companies response')
        if (requestId !== this.contractCompanyRequestId) return
        this.contractCompanies = rows.filter(x => x?.company && x?.code != null && String(x.code).trim()).map(x => ({ company: String(x.company), companyId: x.companyId, code: String(x.code) }))
        this.contractCompaniesLoaded = true
      } catch (error) {
        if (requestId === this.contractCompanyRequestId) this.contractCompaniesError = 'دریافت لیست شرکت‌ها ناموفق بود.'
      } finally {
        if (requestId === this.contractCompanyRequestId) this.contractCompaniesLoading = false
      }
    },
    async loadAirportByCode(code){
  const normalized=
    String(code||'')
      .trim()
      .toUpperCase()

  if(!normalized)return null

  if(this.airportCache[normalized]){
    return this.airportCache[normalized]
  }

  if(this.airportLoading[normalized]){
    return this.airportLoading[normalized]
  }

  const request=
    $fetch(
      `https://api.ahuan.ir/api/BasicInfo/airports/${encodeURIComponent(normalized)}`
    )
      .then(response=>{
        const airport=
          Array.isArray(response)
            ?response[0]||null
            :response?.data||
              response||
              null

        if(airport){
          this.airportCache[normalized]=
            airport
        }

        return airport
      })
      .finally(()=>{
        delete this.airportLoading[
          normalized
        ]
      })

  this.airportLoading[normalized]=
    request

  return request
},
     openModal(action = null) {
      this.isAuthModalOpen = true
      this.authStep = 'mobile'
      this.pendingAction = action
      this.error = ''
      this.successMessage = ''
    },
    setPartoSessionId(sessionId){
  this.partoSessionId=sessionId||null
},
async loadCountries(){
  if(
    this.countriesLoading||
    this.countriesLoaded
  ){
    return this.countries
  }

  this.countriesLoading=true

  try{
    const response=
      await $fetch(
        'https://api.ahuan.ir/api/BasicInfo/countries'
      )

    const items=
      Array.isArray(response)
        ?response
        :Array.isArray(response?.data)
          ?response.data
          :[]

    this.countries=
      items
        .filter(item=>
          /^[A-Z]{2}$/.test(
            String(item?.code2||'')
              .trim()
              .toUpperCase()
          )
        )
        .map(item=>({
          label:
            item?.nicName||
            item?.name||
            item?.code2,

          value:
            String(item.code2)
              .trim()
              .toUpperCase(),

          name:
            item?.name||'',

          code3:
            item?.code3||''
        }))

    this.countriesLoaded=true

    return this.countries
  }catch(error){
    this.countries=[]
    this.countriesLoaded=false

    throw error
  }finally{
    this.countriesLoading=false
  }
},
async loadBasicAirlines(){
  if(
    this.basicAirlinesLoaded||
    this.basicAirlinesLoading
  ){
    return this.basicAirlines
  }

  this.basicAirlinesLoading=true

  try{
    const response=
      await $fetch(
        'https://api.ahuan.ir/api/BasicInfo/airlines'
      )

    this.basicAirlines=
      Array.isArray(response)
        ?response
        :Array.isArray(response?.data)
          ?response.data
          :[]

    this.basicAirlinesLoaded=true

    return this.basicAirlines
  }catch(error){
    this.basicAirlines=[]
    this.basicAirlinesLoaded=false
    throw error
  }finally{
    this.basicAirlinesLoading=false
  }
},
clearPartoSessionId(){
  this.partoSessionId=null
},
    closeModal() {
      this.isAuthModalOpen = false
      this.authStep = 'mobile' // بازنشانی مرحله مودال به اولین وضعیت
      this.error = ''
      this.successMessage = ''
    },
   async checkMobile(mobile) {
      this.authLoading = true
      this.error = ''
      this.successMessage = ''
      this.mobile = mobile

      try {
        const res = await $fetch(`https://api.ahuan.ir/api/Auth/sendsms/${mobile}`)

        const val = typeof res === 'object' ? (res.data ?? res.result ?? res.value) : res
        
        if (Number(val) === 0) {
          this.authStep = 'register'
        } else {
          this.authStep = 'otp'
          this.successMessage = 'کد تأیید ارسال شد.'
        }
      } catch (err) {
        this.error = err.data?.message || 'خطا در برقراری ارتباط با سرور'
      } finally {
        this.authLoading = false
      }
    }
,
    async register(payload) {
      this.authLoading = true
      this.error = ''
      this.successMessage = ''

      try {
        // ۱. ثبت نام
        await $fetch('https://api.ahuan.ir/api/Auth/register-minimal', {
          method: 'POST',
          body: {
            phoneNumber: this.mobile,
            fName: payload.firstName,
            lName: payload.lastName,
          }
        })

        // ۲. ارسال پیامک بعد از ثبت نام موفق
        await $fetch(`https://api.ahuan.ir/api/Auth/sendsms/${this.mobile}`)

        this.authStep = 'otp'
        this.successMessage = 'ثبت‌نام انجام شد. کد تایید ارسال گردید.'
      } catch (err) {
        this.error = err.data?.message || 'خطا در فرآیند ثبت‌نام'
      } finally {
        this.authLoading = false
      }
    },
    async verifyOtp(code) {
  this.authLoading = true
  this.error = ''

  try {
    const res = await $fetch(`https://api.ahuan.ir/api/Auth/Checksms/${this.mobile}/${code}`)

    if (res && res.token && res.successful) {
      const token = useCookie('token', {
        maxAge: 60 * 60 * 24 * 30,
        path: '/'
      })

      token.value = res.token
      this.isUserLoggedIn = true

      const userObj = {
  firstName: res.fName || res.firstName || '',
  lastName: res.lName || res.lastName || '',
  mobile: res.mobile || '',
  companyId: res.companyId || null,
  companyName: res.companyName || '',
  credit: res.credit || 0,
  hasCredit: res.hasCredit ?? false,
  noLimit: res.noLimit ?? false,
  roles: Array.isArray(res.roles) ? res.roles : []
}

      const userCookie = useCookie('user_data', {
        maxAge: 60 * 60 * 24 * 30,
        path: '/'
      })

      userCookie.value = userObj
      this.userData = userObj

      return {
        success: true,
        user: userObj
      }
    }

    this.error = res?.error || 'کد تایید نامعتبر است.'

    return {
      success: false
    }
  } catch (err) {
    this.error = err.data?.message || 'کد وارد شده اشتباه است یا منقضی شده'

    return {
      success: false
    }
  } finally {
    this.authLoading = false
  }
},

    async fetchMe() {
      const token = useCookie('token')
      const userCookie = useCookie('user_data')
      // اگر توکن نبود، کوکی اطلاعات کاربر را هم پاک کن
      if (!token.value) {
        this.userData = null
        userCookie.value = null
        return
      }

      // اولویت اول: خواندن مستقیم از کوکی ذخیره شده (بدون نیاز به ریکوئست اضافی در SSR)
      if (userCookie.value) {
        this.userData = userCookie.value
        return
      }

      try {
        // اولویت دوم: در صورتی که کوکی پریده بود ولی توکن بود، از API استعلام بگیر
        const res = await $fetch('https://api.ahuan.ir/api/Auth/me', {
          headers: {
            Authorization: `Bearer ${token.value}`
          }
        })
        
        if (res) {
        const userObj = {
  firstName: res.fName || res.firstName || '',
  lastName: res.lName || res.lastName || '',
  mobile: res.mobile || '',
  companyId: res.companyId || null,
  companyName: res.companyName || '',
  credit: res.credit || 0,
  hasCredit: res.hasCredit ?? false,
  noLimit: res.noLimit ?? false,
  roles: Array.isArray(res.roles) ? res.roles : []
}
          userCookie.value = userObj
          this.userData = userObj
        }
      } catch (e) {
        token.value = null
        userCookie.value = null
        this.userData = null
      }
    },
//       async fetchMe() {
//       const token = useCookie('token')
//       const userCookie = useCookie('user_data')
      
//       // اگر توکن نبود، کوکی اطلاعات کاربر را هم پاک کن
//       if (!token.value) {
//         this.userData = null
//         userCookie.value = null
//         return
//       }

//       // اولویت اول: خواندن مستقیم از کوکی ذخیره شده (بدون نیاز به ریکوئست اضافی در SSR)
//       if (userCookie.value) {
//         this.userData = userCookie.value
//         return
//       }

//       try {
//         // اولویت دوم: در صورتی که کوکی پریده بود ولی توکن بود، از API استعلام بگیر
//         const res = await $fetch('https://api.ahuan.ir/api/Auth/me', {
//           headers: {
//             Authorization: `Bearer ${token.value}`
//           }
//         })
        
//         if (res) {
//           const userObj = {
//   firstName: res.fName || '',
//   lastName: res.lName || '',
//   mobile: res.mobile || '',
//   companyId: res.companyId || null,
//   companyName: res.companyName || '',
//   credit: res.credit || 0,
//   hasCredit: res.hasCredit ?? false,
//   noLimit: res.noLimit ?? false,
//   roles: Array.isArray(res.roles) ? res.roles : []
// }
//           userCookie.value = userObj
//           this.userData = userObj
//         }
//       } catch (e) {
//         token.value = null
//         userCookie.value = null
//         this.userData = null
//       }
//     },

   logout() {
      this.setContractCompanyAccount('')
      // پاک کردن تمامی کوکی‌ها در هنگام خروج
      const token = useCookie('token', { path: '/' })
      const userCookie = useCookie('user_data', { path: '/' })
      
      token.value = null
      userCookie.value = null
      this.userData = null
       this.isUserLoggedIn = false
      window.location.replace('/')
    },
    setFlights(flightsList) {
      this.flights = Array.isArray(flightsList) ? flightsList : []
    },

    setCurrentStep(step) {
      this.currentStep = step
    },

    setLastSearchParams(searchParams) {
      this.lastSearchParams = searchParams ? { ...searchParams } : null
    },

    createNewAbortSignal() {
      if (this.abortController) {
        this.abortController.abort()
      }

      this.abortController = new AbortController()
      return this.abortController.signal
    },

    cancelAllPendingRequests() {
      if (this.abortController) {
        this.abortController.abort()
        this.abortController = null
      }

      this.loading = false
      this.backgroundLoading = false
    },

    selectFlight(flight) {
//        console.log(
//    'SELECTED FLIGHT:',
//    flight.provider,
//    flight.id
//  )
      this.selectedFlight = flight
    },

    selectDepartureFlight(flight) {
//       console.log(
//    'DEP SELECT:',
//    flight.provider,
//    flight.id
//  )
      this.selectedDepartureFlight = flight
      this.selectedFlight = flight
    },

    selectReturnFlight(flight) {
      this.selectedReturnFlight = flight
    },

    clearSelectedFlights() {
      this.selectedContractCompany = null
      this.selectedFlight = null
      this.selectedDepartureFlight = null
      this.selectedReturnFlight = null
      this.currentStep = 0
      this.selectedFlightsFinalPricing = []
      this.finalBookingPrice = 0
      this.pricingRefreshError = ''
    },
    getPassengerCountByCode(code, passengerCounts) {
      const normalized = Number(code)

      if (normalized === 1) return Number(passengerCounts.adult || 0)
      if (normalized === 2) return Number(passengerCounts.child || 0)
      if (normalized === 3) return Number(passengerCounts.infant || 0)

      return 0
    },

    getPassengerLabelByCode(code) {
      const normalized = Number(code)

      if (normalized === 1) return 'بزرگسال'
      if (normalized === 2) return 'کودک'
      if (normalized === 3) return 'نوزاد'

      return 'مسافر'
    },

    async refreshSelectedFlightsPricing(passengerCounts) {
  //     console.log(
  //   'REFRESH PRICING FLIGHTS:',
  //   this.selectedFlights
  // )
      const flights = this.selectedFlights || []

      if (!flights.length) {
        throw new Error('هیچ پروازی انتخاب نشده است.')
      }

      this.pricingRefreshLoading = true
      this.pricingRefreshError = ''

      try {
        const pricingItems = await Promise.all(
          flights.map((flight, index) => this.buildFlightFinalPricing(flight, passengerCounts, index))
        )

        this.selectedFlightsFinalPricing = pricingItems
        this.finalBookingPrice = pricingItems.reduce(
          (sum, item) => sum + Number(item.totalPrice || 0),
          0
        )

        return pricingItems
      } catch (error) {
        this.selectedFlightsFinalPricing = []
        this.finalBookingPrice = 0
        this.pricingRefreshError = error?.message || 'دریافت قیمت نهایی با خطا مواجه شد.'
        throw error
      } finally {
        this.pricingRefreshLoading = false
      }
    },

    async buildFlightFinalPricing(flight, passengerCounts, index = 0) {
  const provider =
    String(flight?.provider || '').toUpperCase()

  if(provider==='NIRA'){
    return await this.buildNiraFinalPricing(
      flight,
      passengerCounts,
      index
    )
  }

  if(provider==='MAHAN'){
    return this.buildMahanFinalPricing(
      flight,
      passengerCounts,
      index
    )
  }

  if(provider==='PARTO'){
//     console.log(
//   'PARTO PRICING HIT'
// )
    return this.buildPartoFinalPricing(
      flight,
      passengerCounts,
      index
    )
  }

  return this.buildDefaultFinalPricing(
    flight,
    passengerCounts,
    index
  )
},

    async buildNiraFinalPricing(flight, passengerCounts, index = 0) {
      const fare = await this.fetchNiraFare(flight)

      const adultUnitPrice = Number(fare?.AdultTotalPrice || 0)
      const childUnitPrice = Number(fare?.ChildTotalPrice || 0)
      const infantUnitPrice = Number(fare?.InfantTotalPrice || 0)

      const passengerPrices = [
        {
          type: 'ADL',
          label: 'بزرگسال',
          count: Number(passengerCounts.adult || 0),
          unitPrice: adultUnitPrice,
          total: adultUnitPrice * Number(passengerCounts.adult || 0)
        },
        {
          type: 'CHD',
          label: 'کودک',
          count: Number(passengerCounts.child || 0),
          unitPrice: childUnitPrice,
          total: childUnitPrice * Number(passengerCounts.child || 0)
        },
        {
          type: 'INF',
          label: 'نوزاد',
          count: Number(passengerCounts.infant || 0),
          unitPrice: infantUnitPrice,
          total: infantUnitPrice * Number(passengerCounts.infant || 0)
        }
      ].filter((item) => item.count > 0)

      const totalPrice = passengerPrices.reduce((sum, item) => sum + Number(item.total || 0), 0)

      return {
        key: `${flight?.id || 'flight'}-${index}`,
        flightId: flight?.id || null,
        provider: 'NIRA',
        airline: flight?.airline || '',
        flightNumber: flight?.flightNumber || '',
        route: `${flight?.origin || ''}-${flight?.destination || ''}`,
        departure: flight?.departure || '',
        fare,
        passengerPrices,
        totalPrice,
        currency: flight?.currency || 'IRR'
      }
    },

    buildMahanFinalPricing(flight, passengerCounts, index = 0) {
      const list = flight?.meta?.raw?.totalFlightPrice?.flightPassengerPrices || []

      const passengerPrices = Array.isArray(list)
        ? list
            .map((item) => {
              const count = this.getPassengerCountByCode(item.code, passengerCounts)
              const unitPrice = Number(item.totalFare || item.totalSale || item.sale || 0)

              return {
                type: Number(item.code) === 1 ? 'ADL' : Number(item.code) === 2 ? 'CHD' : Number(item.code) === 3 ? 'INF' : '',
                label: this.getPassengerLabelByCode(item.code),
                count,
                unitPrice,
                total: unitPrice * count,
                raw: item
              }
            })
            .filter((item) => item.count > 0)
        : []

      const totalPrice = passengerPrices.reduce((sum, item) => sum + Number(item.total || 0), 0)

      return {
        key: `${flight?.id || 'flight'}-${index}`,
        flightId: flight?.id || null,
        provider: 'MAHAN',
        airline: flight?.airline || '',
        flightNumber: flight?.flightNumber || '',
        route: `${flight?.origin || ''}-${flight?.destination || ''}`,
        departure: flight?.departure || '',
        fare: null,
        passengerPrices,
        totalPrice,
        currency: flight?.currency || 'IRR'
      }
    },
buildPartoFinalPricing(flight, passengerCounts, index = 0) {
  const prices =
    flight?.passengerPrices || {}

  const passengerPrices = [
    {
      type:'ADL',
      label:'بزرگسال',
      count:Number(passengerCounts.adult || 0),
      unitPrice:Number(
        prices.adult?.totalFare || 0
      ),
      total:
        Number(prices.adult?.totalFare || 0) *
        Number(passengerCounts.adult || 0)
    },
    {
      type:'CHD',
      label:'کودک',
      count:Number(passengerCounts.child || 0),
      unitPrice:Number(
        prices.child?.totalFare || 0
      ),
      total:
        Number(prices.child?.totalFare || 0) *
        Number(passengerCounts.child || 0)
    },
    {
      type:'INF',
      label:'نوزاد',
      count:Number(passengerCounts.infant || 0),
      unitPrice:Number(
        prices.infant?.totalFare || 0
      ),
      total:
        Number(prices.infant?.totalFare || 0) *
        Number(passengerCounts.infant || 0)
    }
  ].filter(item=>item.count>0)


  const totalPrice =
    passengerPrices.reduce(
      (sum,item)=>
        sum + Number(item.total || 0),
      0
    )


  return {
    key:`${flight?.id || 'flight'}-${index}`,

    flightId:
      flight?.id || null,

    provider:'PARTO',

    airline:
      flight?.airline || '',

    flightNumber:
      flight?.flightNumber || '',

    route:
      `${flight?.origin || ''}-${flight?.destination || ''}`,

    departure:
      flight?.departure || '',

    fare:null,

    passengerPrices,

    totalPrice,

    currency:
      flight?.currency || 'IRR'
  }
},
    buildDefaultFinalPricing(flight, passengerCounts, index = 0) {
      const basePrice = Number(flight?.priceFrom || 0)
      const childPrice = Math.round(basePrice * 0.75)
      const infantPrice = Math.round(basePrice * 0.1)

      const passengerPrices = [
        {
          type: 'ADL',
          label: 'بزرگسال',
          count: Number(passengerCounts.adult || 0),
          unitPrice: basePrice,
          total: basePrice * Number(passengerCounts.adult || 0)
        },
        {
          type: 'CHD',
          label: 'کودک',
          count: Number(passengerCounts.child || 0),
          unitPrice: childPrice,
          total: childPrice * Number(passengerCounts.child || 0)
        },
        {
          type: 'INF',
          label: 'نوزاد',
          count: Number(passengerCounts.infant || 0),
          unitPrice: infantPrice,
          total: infantPrice * Number(passengerCounts.infant || 0)
        }
      ].filter((item) => item.count > 0)

      const totalPrice = passengerPrices.reduce((sum, item) => sum + Number(item.total || 0), 0)

      return {
        key: `${flight?.id || 'flight'}-${index}`,
        flightId: flight?.id || null,
        provider: String(flight?.provider || '').toUpperCase() || 'DEFAULT',
        airline: flight?.airline || '',
        flightNumber: flight?.flightNumber || '',
        route: `${flight?.origin || ''}-${flight?.destination || ''}`,
        departure: flight?.departure || '',
        fare: null,
        passengerPrices,
        totalPrice,
        currency: flight?.currency || 'IRR'
      }
    },

    async fetchNiraFare(flight) {
      const departureDate = String(flight?.departure || '')
        .trim()
        .split(' ')[0]
        .split('T')[0]

      const params = new URLSearchParams({
        AirLine: String(flight?.airline || '').trim(),
        Route: `${String(flight?.origin || '').trim()}-${String(flight?.destination || '').trim()}`,
        RBD: String(flight?.rbd || flight?.bookingClass || '').trim(),
        DepartureDate: departureDate,
        FlightNo: String(flight?.flightNumber || '').trim()
      })

      const response = await fetch(`https://api.ahuan.ir/api/Nira/Fare?${params.toString()}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json'
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`NIRA Fare failed: ${response.status} - ${errorText}`)
      }

      const data = await response.json()
      return typeof data === 'string' ? JSON.parse(data) : data
    },

    async searchFlights(searchParams) {
      this.setLastSearchParams(searchParams)
      this.loading = true
      this.backgroundLoading = true
      this.searchFinished = false
      this.flights = []

      try {
        await searchAllProviders(searchParams)
      } catch (error) {
        console.error('خطا در بارگذاری پروازها در استور:', error)
        this.loading = false
        this.backgroundLoading = false
        this.searchFinished = true
      }
    },

    async reloadLastSearch() {
      if (!this.lastSearchParams) {
        return
      }

      this.clearSelectedFlights()
      await this.searchFlights(this.lastSearchParams)
    },

    async loadFlightDetails(flight) {
      this.selectedFlight = flight
    }
  }
})
