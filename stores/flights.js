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
import { getSepehranFlightFare } from '~/services/providers/sepehran.js'
import { buildAirtourSearchPricing } from '~/services/providers/airtour.js'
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
      {
        id: 1,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Tehran',
        cityNicName: 'تی تی کیو',
        cityCode: 'TTQ',
        iataCode: 'TTQ',
        name: 'Mehrabad Arpt',
        nicName: 'فرودگاه مهرآباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 1
      },
      {
        id: 1,
        countryCode: 'IR',
        countryNicName: 'ایران',
        cityName: 'Tehran',
        cityNicName: 'یوجی تی',
        cityCode: 'UGT',
        iataCode: 'UGT',
        name: 'Mehrabad Arpt',
        nicName: 'فرودگاه مهرآباد',
        isCity: false,
        latitude: null,
        longitude: null,
        orderId: 1
      },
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
        nicName: 'فرودگاه شیراز',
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
    "id": 7525,
    "countryCode": "IR",
    "cityName": "Abadan",
    "cityCode": "ABD",
    "isCity": false,
    "name": "Abadan Arpt",
    "iataCode": "ABD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه آبادان",
    "cityNicName": "آبادان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7526,
    "countryCode": "IR",
    "cityName": "Abu Musa",
    "cityCode": "AEU",
    "isCity": false,
    "name": "Abu Musa Airport",
    "iataCode": "AEU",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جزیره ابوموسی",
    "cityNicName": "ابوموسی",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7527,
    "countryCode": "IR",
    "cityName": "Aghajari",
    "cityCode": "AKW",
    "isCity": false,
    "name": "Aghajari Airport",
    "iataCode": "AKW",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه آغاجاری",
    "cityNicName": "آغاجاری",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7528,
    "countryCode": "IR",
    "cityName": "Ahwaz",
    "cityCode": "AWZ",
    "isCity": false,
    "name": "Ahwaz Airport",
    "iataCode": "AWZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه اهواز",
    "cityNicName": "اهواز",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7529,
    "countryCode": "IR",
    "cityName": "Asaluyeh",
    "cityCode": "PGU",
    "isCity": false,
    "name": "Ala'Marvdasht Arpt",
    "iataCode": "PGU",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین المللی خلیج فارس",
    "cityNicName": "عسلویه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7530,
    "countryCode": "IR",
    "cityName": "Amol",
    "cityCode": "BSM",
    "isCity": false,
    "name": "Bishe Kola Air Base",
    "iataCode": "BSM",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بیشه کلا",
    "cityNicName": "آمل",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7531,
    "countryCode": "IR",
    "cityName": "Araak",
    "cityCode": "AJK",
    "isCity": false,
    "name": "Araak Airport",
    "iataCode": "AJK",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه اراک",
    "cityNicName": "اراک",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7532,
    "countryCode": "IR",
    "cityName": "Ardabil",
    "cityCode": "ADU",
    "isCity": false,
    "name": "Ardabil Arpt",
    "iataCode": "ADU",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه اردبیل",
    "cityNicName": "اردبیل",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7536,
    "countryCode": "IR",
    "cityName": "Bam",
    "cityCode": "BXR",
    "isCity": false,
    "name": "Bam Airport",
    "iataCode": "BXR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بم",
    "cityNicName": "بم",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7537,
    "countryCode": "IR",
    "cityName": "Bandar Abbas",
    "cityCode": "BND",
    "isCity": false,
    "name": "Bandar Abbas Arpt",
    "iataCode": "BND",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بندرعباس",
    "cityNicName": "بندرعباس",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7538,
    "countryCode": "IR",
    "cityName": "Bandar Lengeh",
    "cityCode": "BDH",
    "isCity": false,
    "name": "Bandar Lengeh Airport",
    "iataCode": "BDH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بندر لنگه",
    "cityNicName": "بندر لنگه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7539,
    "countryCode": "IR",
    "cityName": "Birjand",
    "cityCode": "XBJ",
    "isCity": false,
    "name": "Birjand Airport",
    "iataCode": "XBJ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بیرجند",
    "cityNicName": "بیرجند",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7540,
    "countryCode": "IR",
    "cityName": "Bojnord",
    "cityCode": "BJB",
    "isCity": false,
    "name": "Bojnord Airport",
    "iataCode": "BJB",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بجنورد",
    "cityNicName": "بجنورد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7541,
    "countryCode": "IR",
    "cityName": "Bushehr",
    "cityCode": "BUZ",
    "isCity": false,
    "name": "Bushehr Arpt",
    "iataCode": "BUZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بوشهر",
    "cityNicName": "بوشهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7542,
    "countryCode": "IR",
    "cityName": "Chah Bahar",
    "cityCode": "ZBR",
    "isCity": false,
    "name": "Chah-Bahar Airport",
    "iataCode": "ZBR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کنارک",
    "cityNicName": "چابهار",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7543,
    "countryCode": "IR",
    "cityName": "Dasht-e Naz Airport",
    "cityCode": "SRY",
    "isCity": false,
    "name": "Dasht-e Naz Airport",
    "iataCode": "SRY",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه ساری",
    "cityNicName": "ساری",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7544,
    "countryCode": "IR",
    "cityName": "Dayrestan Airport",
    "cityCode": "GSM",
    "isCity": false,
    "name": "Dayrestan Airport",
    "iataCode": "GSM",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه دیرستان - فرودگاه بین المللی قشم",
    "cityNicName": "جزیره قشم",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7545,
    "countryCode": "IR",
    "cityName": "Dezful",
    "cityCode": "DEF",
    "isCity": false,
    "name": "Dezful Airport",
    "iataCode": "DEF",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه دزفول",
    "cityNicName": "دزفول",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7547,
    "countryCode": "IR",
    "cityName": "Gachsaran",
    "cityCode": "GCH",
    "isCity": false,
    "name": "Gachsaran Airport",
    "iataCode": "GCH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه گچساران",
    "cityNicName": "گچساران",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7548,
    "countryCode": "IR",
    "cityName": "Ghazvin",
    "cityCode": "GZW",
    "isCity": false,
    "name": "Ghazvin Airport",
    "iataCode": "GZW",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه قزوین",
    "cityNicName": "قزوین",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7549,
    "countryCode": "IR",
    "cityName": "Gorgon",
    "cityCode": "GBT",
    "isCity": false,
    "name": "Gorgon Airport",
    "iataCode": "GBT",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه گرگان",
    "cityNicName": "گرگان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7550,
    "countryCode": "IR",
    "cityName": "Hamadan",
    "cityCode": "HDM",
    "isCity": false,
    "name": "Hamadan Airport",
    "iataCode": "HDM",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه همدان",
    "cityNicName": "همدان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7552,
    "countryCode": "IR",
    "cityName": "Hesa",
    "cityCode": "IFH",
    "isCity": false,
    "name": "Hesa Airport",
    "iataCode": "IFH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه هسا",
    "cityNicName": "شاهین شهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7553,
    "countryCode": "IR",
    "cityName": "Ilaam",
    "cityCode": "IIL",
    "isCity": false,
    "name": "Ilaam Airport",
    "iataCode": "IIL",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه ایلام",
    "cityNicName": "ایلام",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7554,
    "countryCode": "IR",
    "cityName": "Iran Shahr",
    "cityCode": "IHR",
    "isCity": false,
    "name": "Iran Shahr Airport",
    "iataCode": "IHR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه ایرانشهر",
    "cityNicName": "ایرانشهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7555,
    "countryCode": "IR",
    "cityName": "Isfahan",
    "cityCode": "IFN",
    "isCity": false,
    "name": "Isfahan Arpt",
    "iataCode": "IFN",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه اصفهان",
    "cityNicName": "اصفهان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7556,
    "countryCode": "IR",
    "cityName": "Jahrom",
    "cityCode": "JAR",
    "isCity": false,
    "name": "Jahrom Airport",
    "iataCode": "JAR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جهرم",
    "cityNicName": "جهرم",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7557,
    "countryCode": "IR",
    "cityName": "Jiroft",
    "cityCode": "JYR",
    "isCity": false,
    "name": "Jiroft Airport",
    "iataCode": "JYR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جیرفت",
    "cityNicName": "جیرفت",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7558,
    "countryCode": "IR",
    "cityName": "Kalaleh",
    "cityCode": "KLM",
    "isCity": false,
    "name": "Kalaleh Airport",
    "iataCode": "KLM",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کلاله",
    "cityNicName": "کلاله",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7559,
    "countryCode": "IR",
    "cityName": "Kangan",
    "cityCode": "KNR",
    "isCity": false,
    "name": "Jam Airport",
    "iataCode": "KNR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کنگان",
    "cityNicName": "کنگان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7560,
    "countryCode": "IR",
    "cityName": "Kerman",
    "cityCode": "KER",
    "isCity": false,
    "name": "Kerman Arpt",
    "iataCode": "KER",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کرمان",
    "cityNicName": "کرمان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7561,
    "countryCode": "IR",
    "cityName": "Kermanshah",
    "cityCode": "KSH",
    "isCity": false,
    "name": "Kermanshah Arpt",
    "iataCode": "KSH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه شهید اشرفی اصفهانی",
    "cityNicName": "کرمانشاه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7562,
    "countryCode": "IR",
    "cityName": "Khaneh",
    "cityCode": "KHA",
    "isCity": false,
    "name": "Khaneh Airport",
    "iataCode": "KHA",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه پیرانشهر",
    "cityNicName": "پیرانشهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7563,
    "countryCode": "IR",
    "cityName": "Khark",
    "cityCode": "KHK",
    "isCity": false,
    "name": "Khark Airport",
    "iataCode": "KHK",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه خارک",
    "cityNicName": "خارک",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7564,
    "countryCode": "IR",
    "cityName": "Khorramabad",
    "cityCode": "KHD",
    "isCity": false,
    "name": "Khorramabad Arpt",
    "iataCode": "KHD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه خرم آباد",
    "cityNicName": "خرم آباد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7565,
    "countryCode": "IR",
    "cityName": "Khoy",
    "cityCode": "KHY",
    "isCity": false,
    "name": "Khoy Airport",
    "iataCode": "KHY",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه خوی",
    "cityNicName": "خوی",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7566,
    "countryCode": "IR",
    "cityName": "Kish Island",
    "cityCode": "KIH",
    "isCity": false,
    "name": "Kish Island Arpt",
    "iataCode": "KIH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کیش",
    "cityNicName": "کیش",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7567,
    "countryCode": "IR",
    "cityName": "Lamerd",
    "cityCode": "LFM",
    "isCity": false,
    "name": "Lamerd Airport",
    "iataCode": "LFM",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه لامرد",
    "cityNicName": "لامرد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7568,
    "countryCode": "IR",
    "cityName": "Lar Airport",
    "cityCode": "LRR",
    "isCity": false,
    "name": "Lar Airport",
    "iataCode": "LRR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه لار",
    "cityNicName": "لار",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7569,
    "countryCode": "IR",
    "cityName": "Lavan",
    "cityCode": "LVP",
    "isCity": false,
    "name": "Lavan Island Airport",
    "iataCode": "LVP",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جزیره لاوان",
    "cityNicName": "لاوان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7570,
    "countryCode": "IR",
    "cityName": "Mahshahr Airport",
    "cityCode": "MRX",
    "isCity": false,
    "name": "Mahshahr Airport",
    "iataCode": "MRX",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه ماهشهر",
    "cityNicName": "بندرماهشهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7571,
    "countryCode": "IR",
    "cityName": "Mashad",
    "cityCode": "MHD",
    "isCity": false,
    "name": "Mashad Arpt",
    "iataCode": "MHD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه مشهد",
    "cityNicName": "مشهد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7573,
    "countryCode": "IR",
    "cityName": "Now Shahr",
    "cityCode": "NSH",
    "isCity": false,
    "name": "Now Shahr Airport",
    "iataCode": "NSH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه نوشهر",
    "cityNicName": "نوشهر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7574,
    "countryCode": "IR",
    "cityName": "Omidiyeh",
    "cityCode": "OMI",
    "isCity": false,
    "name": "Omidiyeh Air Base",
    "iataCode": "OMI",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه امیدیه",
    "cityNicName": "امیدیه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7575,
    "countryCode": "IR",
    "cityName": "Parsabad Arpt",
    "cityCode": "PFQ",
    "isCity": false,
    "name": "Parsabad Arpt",
    "iataCode": "PFQ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه پارس آباد",
    "cityNicName": "پارس آباد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7576,
    "countryCode": "IR",
    "cityName": "Rafsanjan Airport",
    "cityCode": "RJN",
    "isCity": false,
    "name": "Rafsanjan Airport",
    "iataCode": "RJN",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه رفسنجان",
    "cityNicName": "رفسنجان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7577,
    "countryCode": "IR",
    "cityName": "Ramsar",
    "cityCode": "RZR",
    "isCity": false,
    "name": "Ramsar Airport",
    "iataCode": "RZR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه رامسر",
    "cityNicName": "رامسر",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7578,
    "countryCode": "IR",
    "cityName": "Rasht",
    "cityCode": "RAS",
    "isCity": false,
    "name": "Rasht Airport",
    "iataCode": "RAS",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه رشت",
    "cityNicName": "رشت",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7579,
    "countryCode": "IR",
    "cityName": "Sabzevar",
    "cityCode": "AFZ",
    "isCity": false,
    "name": "Sabzevar Airport",
    "iataCode": "AFZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سبزوار",
    "cityNicName": "سبزوار",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7580,
    "countryCode": "IR",
    "cityName": "Sahand",
    "cityCode": "ACP",
    "isCity": false,
    "name": "Sahand Airport",
    "iataCode": "ACP",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سهند",
    "cityNicName": "مراغه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7581,
    "countryCode": "IR",
    "cityName": "Sanandaj Airport",
    "cityCode": "SDG",
    "isCity": false,
    "name": "Sanandaj Airport",
    "iataCode": "SDG",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سنندج",
    "cityNicName": "سنندج",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7582,
    "countryCode": "IR",
    "cityName": "Sarakhs",
    "cityCode": "CKT",
    "isCity": false,
    "name": "Sarakhs Airport",
    "iataCode": "CKT",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه الماس سرخس",
    "cityNicName": "سرخس",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7583,
    "countryCode": "IR",
    "cityName": "Shahre Kord",
    "cityCode": "CQD",
    "isCity": false,
    "name": "Shahre Kord Arpt",
    "iataCode": "CQD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه شهرکرد",
    "cityNicName": "شهرکرد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7584,
    "countryCode": "IR",
    "cityName": "Shiraz",
    "cityCode": "SYZ",
    "isCity": false,
    "name": "Shiraz Arpt",
    "iataCode": "SYZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه شیراز",
    "cityNicName": "شیراز",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7585,
    "countryCode": "IR",
    "cityName": "Sirjan",
    "cityCode": "SYJ",
    "isCity": false,
    "name": "Sirjan",
    "iataCode": "SYJ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سیرجان",
    "cityNicName": "سیرجان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7586,
    "countryCode": "IR",
    "cityName": "Sirri Island",
    "cityCode": "SXI",
    "isCity": false,
    "name": "Sirri Island Airport",
    "iataCode": "SXI",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جزیره سیری",
    "cityNicName": "سیری",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7587,
    "countryCode": "IR",
    "cityName": "Tabas",
    "cityCode": "TCX",
    "isCity": false,
    "name": "Tabas Airport",
    "iataCode": "TCX",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه طبس",
    "cityNicName": "طبس",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7588,
    "countryCode": "IR",
    "cityName": "Tabriz",
    "cityCode": "TBZ",
    "isCity": false,
    "name": "Tabriz International Arpt",
    "iataCode": "TBZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه تبریز",
    "cityNicName": "تبریز",
    "countryNicName": "ایران",
    "orderId": 0
  },
  // {
  //   "id": 7589,
  //   "countryCode": "IR",
  //   "cityName": "Tehran",
  //   "cityCode": "THR",
  //   "isCity": false,
  //   "name": "Imam Khomeini Arpt",
  //   "iataCode": "IKA",
  //   "latitude": null,
  //   "longitude": null,
  //   "nicName": "فرودگاه بین المللی امام خمینی",
  //   "cityNicName": "تهران",
  //   "countryNicName": "ایران",
  //   "orderId": 1
  // },
  {
    "id": 7590,
    "countryCode": "IR",
    "cityName": "Urmieh",
    "cityCode": "OMH",
    "isCity": false,
    "name": "URUMIYEH",
    "iataCode": "OMH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه ارومیه",
    "cityNicName": "ارومیه",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7591,
    "countryCode": "IR",
    "cityName": "Yasouj",
    "cityCode": "YES",
    "isCity": false,
    "name": "Yasouj Airport",
    "iataCode": "YES",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه یاسوج",
    "cityNicName": "یاسوج",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7592,
    "countryCode": "IR",
    "cityName": "Yazd",
    "cityCode": "AZD",
    "isCity": false,
    "name": "Yazd Arpt",
    "iataCode": "AZD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه یزد",
    "cityNicName": "یزد",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7593,
    "countryCode": "IR",
    "cityName": "Zabol A/P Airport",
    "cityCode": "ACZ",
    "isCity": false,
    "name": "Zabol A/P Airport",
    "iataCode": "ACZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه زابل",
    "cityNicName": "زابل",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7594,
    "countryCode": "IR",
    "cityName": "Zahedan",
    "cityCode": "ZAH",
    "isCity": false,
    "name": "Zahedan Airport",
    "iataCode": "ZAH",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه زاهدان",
    "cityNicName": "زاهدان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 7595,
    "countryCode": "IR",
    "cityName": "Zanjan",
    "cityCode": "JWN",
    "isCity": false,
    "name": "Zanjan Arpt",
    "iataCode": "JWN",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه زنجان",
    "cityNicName": "زنجان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 15255,
    "countryCode": "IR",
    "cityName": "Fasa",
    "cityCode": "FAZ",
    "isCity": false,
    "name": "Fasa Airport",
    "iataCode": "FAZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه فسا",
    "cityNicName": "فسا",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 15298,
    "countryCode": "IR",
    "cityName": "Tehran",
    "cityCode": "THR",
    "isCity": false,
    "name": "Mehrabad Arpt",
    "iataCode": "THR",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه مهرآباد",
    "cityNicName": "تهران",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 17197,
    "countryCode": "IR",
    "cityName": "Shahroud",
    "cityCode": "RUD",
    "isCity": false,
    "name": "Shahroud Airport",
    "iataCode": "RUD",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه شاهرود",
    "cityNicName": "شاهرود",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 17199,
    "countryCode": "IR",
    "cityName": "Kashan",
    "cityCode": "KKS",
    "isCity": false,
    "name": "Kashan Airport",
    "iataCode": "KKS",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه کاشان",
    "cityNicName": "کاشان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 199001,
    "countryCode": "IR",
    "cityName": "Jask",
    "cityCode": "JSK",
    "isCity": false,
    "name": "Jask Airport",
    "iataCode": "JSK",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه جاسک",
    "cityNicName": "جاسک",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 199002,
    "countryCode": "IR",
    "cityName": "Karaj",
    "cityCode": "PYK",
    "isCity": false,
    "name": "Payam International Airport",
    "iataCode": "PYK",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین‌المللی پیام",
    "cityNicName": "کرج",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 199003,
    "countryCode": "IR",
    "cityName": "Maku",
    "cityCode": "IMQ",
    "isCity": false,
    "name": "Maku International Airport",
    "iataCode": "IMQ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین‌المللی ماکو",
    "cityNicName": "ماکو",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 199004,
    "countryCode": "IR",
    "cityName": "Saqqez",
    "cityCode": "TQZ",
    "isCity": false,
    "name": "Saqqez Airport",
    "iataCode": "TQZ",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سقز",
    "cityNicName": "سقز",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 199005,
    "countryCode": "IR",
    "cityName": "Semnan",
    "cityCode": "SNX",
    "isCity": false,
    "name": "Semnan Municipal Airport",
    "iataCode": "SNX",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه سمنان",
    "cityNicName": "سمنان",
    "countryNicName": "ایران",
    "orderId": 0
  },
  {
    "id": 16398,
    "countryCode": "TR",
    "cityName": "Istanbul",
    "cityCode": "IST",
    "isCity": false,
    "name": "Istanbul International Arpt",
    "iataCode": "IST",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه استانبول",
    "cityNicName": "استانبول",
    "countryNicName": "ترکیه",
    "orderId": 2
  },
  {
    "id": 7598,
    "countryCode": "IQ",
    "cityName": "Baghdad",
    "cityCode": "BGW",
    "isCity": false,
    "name": "Baghdad International Arpt",
    "iataCode": "BGW",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین المللی بغداد",
    "cityNicName": "بغداد",
    "countryNicName": "عراق",
    "orderId": 5
  },
  {
    "id": 7597,
    "countryCode": "IQ",
    "cityName": "Najaf",
    "cityCode": "NJF",
    "isCity": false,
    "name": "Najaf International Arpt",
    "iataCode": "NJF",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین المللی نجف",
    "cityNicName": "نجف",
    "countryNicName": "عراق",
    "orderId": 4
  },
  {
    "id": 18020,
    "countryCode": "AE",
    "cityName": "Dubai",
    "cityCode": "DXB",
    "isCity": false,
    "name": "Dubai International Arpt",
    "iataCode": "DXB",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین المللی دبی",
    "cityNicName": "دبی",
    "countryNicName": "امارات",
    "orderId": 3
  },
  {
    "id": 4661,
    "countryCode": "AZ",
    "cityName": "Baku",
    "cityCode": "BAK",
    "isCity": false,
    "name": "Heydar Aliyev Intl Arpt",
    "iataCode": "BAK",
    "latitude": null,
    "longitude": null,
    "nicName": "فرودگاه بین‌المللی حیدر علی‌اف",
    "cityNicName": "باکو",
    "countryNicName": "آذربایجان",
    "orderId": 6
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
    website: 'https://res.mahanair.co.ir'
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
    website: 'https://ra.merajairlines.ir'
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
    website: 'https://ra.zagrosairlines.ir'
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
    website: 'http://ra.flypersiaairlines.ir'
  },
  {
    code: 'CPN',
    name: 'کاسپین',
    logo: '/imgs/flight/airlines/caspian.png',
    website: 'https://ra.caspianairlines.com'
  },
  {
    code: 'PA',
    name: 'پارس‌ایر',
    logo: '/imgs/flight/airlines/parsair1.png',
    website: 'https://ra.parsair.ir/'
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
  roles: Array.isArray(res.roles) ? res.roles : [],
  salesUnitId: res?.salesUnitId?.[0] ?? null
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
if (provider === 'AIRTOUR') {
  return buildAirtourSearchPricing(flight, passengerCounts, index)
}
if (provider === 'SEPEHRAN') {
  return await this.buildSepehranFinalPricing(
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
async buildSepehranFinalPricing(flight, passengerCounts, index = 0) {
  const fare = await getSepehranFlightFare(flight, {
    adults: passengerCounts.adult,
    children: passengerCounts.child,
    infants: passengerCounts.infant
  })

  // TotalPrice هر نوع مسافر، قیمت نهایی کل سفر برای تمام مسافران آن نوع است.
  // در پیشنهاد Pair، Fare ممکن است فقط نرخ پرواز رفت باشد؛ آن را مبنای
  // قیمت نهایی یک مسافر قرار نمی‌دهیم.
  const passengerGroups = [
    {
      type: 'ADL',
      label: 'بزرگسال',
      count: Number(passengerCounts.adult ?? 0),
      total: fare.adultTotalPrice
    },
    {
      type: 'CHD',
      label: 'کودک',
      count: Number(passengerCounts.child ?? 0),
      total: fare.childTotalPrice
    },
    {
      type: 'INF',
      label: 'نوزاد',
      count: Number(passengerCounts.infant ?? 0),
      total: fare.infantTotalPrice
    }
  ]

  if (passengerGroups.some(item => !Number.isSafeInteger(item.count) || item.count < 0)) {
    throw new Error('تعداد مسافران سپهران معتبر نیست.')
  }

  const passengerPrices = passengerGroups
    .filter(item => item.count > 0)
    .map(item => {
      const total = Number(item.total)

      if (
        item.total == null ||
        String(item.total).trim() === '' ||
        !Number.isSafeInteger(total) ||
        total < 0 ||
        total % item.count !== 0
      ) {
        throw new Error(`قیمت نهایی مسافر ${item.label} سپهران معتبر نیست یا بین مسافران قابل تقسیم نیست.`)
      }

      return {
        type: item.type,
        label: item.label,
        count: item.count,
        unitPrice: total / item.count,
        total
      }
    })

  const totalPrice = Number(fare.totalPrice)
  const passengersTotal = passengerPrices.reduce((sum, item) => sum + item.total, 0)

  // اختلاف واقعی پاسخ وب‌سرویس نباید با گرد کردن یا حذف کنترل مخفی شود.
  if (!Number.isSafeInteger(totalPrice) || totalPrice <= 0) {
    throw new Error('قیمت نهایی پرواز سپهران معتبر نیست.')
  }

  if (passengersTotal !== totalPrice) {
    throw new Error('مجموع قیمت مسافران سپهران با مبلغ کل Fare مطابقت ندارد.')
  }

  return {
    key: `${flight?.id || 'flight'}-${index}`,
    flightId: flight?.id || null,
    provider: 'SEPEHRAN',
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
