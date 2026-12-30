<template>

  <div

    class="min-h-screen bg-gray-100 pb-24  md:bg-white md:pb-10"

    dir="rtl"

  >

    <!-- هدر و استپر -->

    <header

      class="relative -mt-10 hidden h-[97px] w-full bg-secondary md:block print:hidden"

    >

      <div

        class="absolute inset-0 bg-cover bg-center"

        style="background-image:url('/imgs/flight/header.png')"

      ></div>

      <div

        class="absolute -bottom-15 left-0 right-0 z-10 mx-auto max-w-3xl px-4"

      >

        <Stepper

          :steps="flightSteps"

          :active-step="downloadActiveStep"

          active-color="#1a237e"

        />

      </div>

    </header>

    <main

      class="mx-auto mt-[100px] w-full max-w-7xl px-4 md:mt-[100px]"

    >

      <div class="mx-auto max-w-6xl">

        <!-- ابزارهای صفحه -->

        <section
  v-if="
    !loading &&
    !errorMessage &&
    (isHotelBooking ? hotelVoucherRoutes.length > 0 : isBusBooking ? busTickets.length > 0 : tickets.length > 0)
  "
  class="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm print:hidden"
>

          <div

            class="flex flex-col items-center justify-center gap-5 text-center"

          >

            <div>

             <h1 class="text-xl font-bold text-slate-900">
 {{
  isHotelBooking
   ?'دریافت واچر هتل'
   :'دریافت بلیت'
 }}
</h1>

              <p class="mt-1 text-sm text-slate-500">

                برای چاپ یا ذخیره فایل PDF روی دکمه زیر کلیک کنید.

              </p>

            </div>

          <button
  v-if="isHotelBooking"
  type="button"
  :disabled="isDownloadingPdf"
  class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
  @click="downloadHotelVoucherPdf"
>
  {{ isDownloadingPdf ? 'در حال آماده‌سازی PDF...' : 'دانلود PDF واچر' }}
</button>

<button
  v-else-if="isBusBooking ? busTickets.length > 0 : tickets.length > 0"
  type="button"
  :disabled="isDownloadingPdf || (isBusBooking && !canDownloadBusTickets)"
  class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
  @click="downloadFlightTicketsPdf"
>
  {{ isDownloadingPdf ? 'در حال آماده‌سازی PDF...' : isBusBooking && !canDownloadBusTickets ? 'شماره بلیت تمام مسافران هنوز دریافت نشده است' : 'دانلود PDF بلیت' }}
</button>

          </div>

        </section>

        <!-- Loading -->

        <section

          v-if="loading"

          class="rounded-2xl bg-white p-12 text-center shadow-sm print:hidden"

        >

          <div

            class="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-700"

          ></div>

          <p class="text-gray-700">
  در حال دریافت اطلاعات
  {{ isHotelBooking ? 'واچر هتل' : 'بلیت' }}...
</p>

        </section>

        <!-- Error -->

        <section

          v-else-if="errorMessage"

          class="rounded-2xl border border-red-200 bg-red-50 p-8 text-center print:hidden"

        >

          <p class="font-semibold text-red-700">

            {{ errorMessage }}

          </p>

        </section>

       <!-- Hotel Voucher -->
<div
  v-else-if="isHotelBooking && hotelVoucherRoutes.length"
  id="ticket-print-area"
  class="pdf-only-area"
>
 <HotelVoucherComponent
  v-for="(route,index) in hotelVoucherRoutes"
  :key="route?.id||index"
  :contract="contractData"
  :route="route"
  :room-index="index"
 />
</div>

<!-- Nira Bus Tickets -->
<div v-else-if="isBusBooking && busTickets.length" id="ticket-print-area" class="pdf-only-area">
  <BusTicketPrintComponent :tickets="busTickets" :contract-id="contractData?.id" />
</div>

<!-- Flight Tickets -->
<div
  v-else-if="tickets.length"
  id="ticket-print-area"
  class="pdf-only-area"
>
 <div
  v-if="cancelledTickets.length"
  class="mb-5 space-y-3 print:mb-4"
 >
  <div
   v-for="ticket in cancelledTickets"
   :key="`cancelled-${ticket.key}`"
   class="rounded-2xl border-2 border-red-500 bg-red-50 px-5 py-4 text-center"
  >
   <p class="text-lg font-black text-red-700">
    این بلیت کنسل شده است
   </p>

   <p class="mt-1 text-sm text-red-600">
    شماره بلیت:
    <span
     dir="ltr"
     class="font-bold"
    >
     {{ ticket.ticketNo }}
    </span>
    <template v-if="ticket.flight?.flightSupplier === 'AIRTOUR'">
      — {{ ticket.originName }} به {{ ticket.destinationName }}
    </template>
   </p>
  </div>
 </div>

 <TicketPrintComponent
  :tickets="tickets"
  :issue-date="contractData?.issueDate"
  :issue-time="contractData?.issueTime"
 />
</div>

<!-- Empty -->
<section
 v-else
 class="rounded-2xl border border-slate-200 bg-white p-8 text-center text-gray-500 print:hidden"
>
 {{
  isHotelBooking
   ?'واچری برای نمایش وجود ندارد.'
   :'بلیتی برای نمایش وجود ندارد.'
 }}
</section>

      </div>

    </main>

  </div>

</template>

<script setup lang="ts">

import {
  computed,
  nextTick,
  onMounted,
  ref
} from 'vue'

import { useRoute } from '#app'

import { useFlightStore } from '\~/stores/flights'

import{

  getParoBooking

}from'\~/services/providers/paro'

definePageMeta({

  name: 'downloadticket'

})

type FlightCancellation={

  ticketNumber:string

  status:string

  settlementStatus?:string

  providerStatus?:string

}

type FlightJsonData={

  version:number

  payment?:unknown

  issue?:unknown

  cancellations?:FlightCancellation[]

  updatedAt?:string

}

type FlightJsonPayment={

  type:string

  contractTotal:number

  bankAmount:number

  travelCardUsed:boolean

  travelCardAmount:number

  travelCardNumber:string

  recordedAt:string

}

type FlightJsonIssue={

  provider:string

  status:string

  pnr:string

  ticketNumbers:string[]

  message:string

  response:any

  attemptedAt:string

}



type EtrTax = {

  TaxAmount: number | string

  TaxCode: string

}

type EtrHistory = {

  CouponNo: number

  Origin: string

  Status: string

  Office: string

  Destination: string

  Remark: string

}

type EtrCoupon = {

  Origin: string

  Status: string

  Destination: string

  JourneyType: string

  PassengerFullName: string

  FlightClass: string

  Departure: string

  PNR: string

  FlightNo: string

  Fare: string

  PassengerPAX: string

}

type EtrResponse = {

  PassengerFullName: string

  PAX: string

  TotalPrice: string

  TAXES: EtrTax[]

  TicketNo: string

  Comission: string

  History: EtrHistory[]

  COUPONS: EtrCoupon[]

  Fare: string

}

// قانون استرداد، مستقل از ساختار هر Provider؛ مبلغ/درصد نامعلوم حدس زده نمی‌شود.
type PrintableRefundRule = {
  title: string
  detail?: string
  penaltyPercent?: number
  penaltyAmount?: number
  currency?: string
}
type RefundRuleContext = {
  origin: string
  destination: string
  flightNo: string
  departure: string
  refs: string[]
}
const refundText = (value: unknown) =>
  typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
const refundCode = (value: unknown) => refundText(value).toUpperCase()
const refundNumber = (value: unknown): number | undefined => {
  const clean = refundText(value).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[,٬]/g,'').replace(/٫/g,'.')
  if (!/^\d+(?:\.\d+)?$/.test(clean)) return undefined
  const n = Number(clean)
  return Number.isFinite(n) ? n : undefined
}
const refundRuleTitle = (value: unknown) => {
  const title = refundText(value).replace(/\s+/g,' ')
  const hours = title.match(/^up to (\d+) hours? prior to departure$/i)
  if (hours) return `تا ${Number(hours[1]).toLocaleString('fa-IR')} ساعت پیش از پرواز`
  const from = title.match(/^from (\d+) hours? befor(?:e)? departure until departure$/i)
  if (from) return `از ${Number(from[1]).toLocaleString('fa-IR')} ساعت مانده تا زمان پرواز`
  if (/^no[\s-]?show$/i.test(title)) return 'عدم حضور مسافر (NoShow)'
  if (/^no[\s-]?go$/i.test(title)) return 'عدم انجام سفر (NoGo)'
  return title
}
// متن قوانین پارتو ممکن است HTML باشد؛ فقط متن نمایش داده می‌شود.
const refundPlainText = (value: unknown): string => {
  const raw = refundText(value)
  if (!raw) return ''
  return raw.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<\/?(?:br|p|div|li|tr|h[1-6])\b[^>]*>/gi,'\n')
    .replace(/<[^>]*>/g,'')
    .replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&')
    .replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"')
    .replace(/&#39;|&apos;/gi,"'").replace(/\n\s*\n/g,'\n').trim()
}
const refundContext = (ticket: any, refs: unknown[] = []): RefundRuleContext => ({
  origin: refundCode(ticket?.origin),
  destination: refundCode(ticket?.destination),
  flightNo: refundText(ticket?.flightNo || ticket?.flightNumber),
  departure: refundText(ticket?.departure || ticket?.departureDateTime),
  refs: refs.map(refundText).filter(Boolean)
})
// explicit route/date/flight scope is checked before accepting a rule.
// A reference can identify a segment even when route fields are absent.
const refundScope = (row: any, ctx: RefundRuleContext) => {
  const origin = refundCode(row?.origin ?? row?.Origin ?? row?.departureAirportLocationCode ?? row?.originAirportCode)
  const destination = refundCode(row?.destination ?? row?.Destination ?? row?.arrivalAirportLocationCode ?? row?.destinationAirportCode)
  const pair = refundCode(row?.cityPair).replace(/[^A-Z]/g,'')
  const completeRoute = Boolean(origin && destination) || pair.length === 6
  if (origin && origin !== ctx.origin || destination && destination !== ctx.destination) return {matches:false,scoped:false}
  if (pair && pair !== ctx.origin + ctx.destination) return {matches:false,scoped:false}
  const number = refundText(row?.flightNumber ?? row?.flightNo ?? row?.FlightNo)
  if (number && ctx.flightNo && number.replace(/^0+(?=\d)/,'') !== ctx.flightNo.replace(/^0+(?=\d)/,'')) return {matches:false,scoped:false}
  const date = refundText(row?.departureDateTime ?? row?.departure ?? row?.DepartureDT ?? row?.Departure ?? row?.depDate)
  if (date && ctx.departure && date.slice(0,10) !== ctx.departure.slice(0,10)) return {matches:false,scoped:false}
  const ref = refundText(row?.refNumber ?? row?.flightSegmentRef)
  const refMatches = Boolean(ref && ctx.refs.includes(ref))
  // reference from search can differ from ticket-info: use exact route if present,
  // but never accept a conflicting ref without explicit route identification.
  if (ref && ctx.refs.length && !refMatches && !completeRoute) return {matches:false,scoped:false}
  return {matches:true,scoped:completeRoute || refMatches}
}
const normalizeRefundRule = (row: any, currency = ''): PrintableRefundRule | null => {
  if (!row || typeof row !== 'object') return null
  const title = refundRuleTitle(row.title ?? row.description ?? row.categoryFa ?? row.category)
  const detail = refundPlainText(row.rulesFa || (typeof row.rules === 'string' ? row.rules : '') || row.rawText || row.text || row.ruleText)
  const type = refundCode(row.type)
  const percent = refundNumber(row.penaltyPercent ?? row.percent ?? (type === 'P' ? row.penalty : undefined))
  const amount = refundNumber(row.penaltyAmount ?? row.amount)
  // unknown types are not converted into percentages or currency amounts.
  const unknownPenalty = row.penalty != null && percent === undefined && amount === undefined
    ? [refundText(row.penalty),refundText(row.type)].filter(Boolean).join(' ') : ''
  if (!title && !detail && percent === undefined && amount === undefined) return null
  return {
    title: title || 'شرایط استرداد',
    ...(detail || unknownPenalty ? {detail:[detail,unknownPenalty].filter(Boolean).join('\n')} : {}),
    ...(percent !== undefined && percent <= 100 ? {penaltyPercent:percent} : {}),
    ...(amount !== undefined ? {penaltyAmount:amount,currency:refundText(row.currency || row.currencyCode || currency)} : {})
  }
}
const uniqueRefundRules = (rules: PrintableRefundRule[]) =>
  [...new Map(rules.map(r=>[JSON.stringify(r),r])).values()]
const readRefundRules = (input: unknown, ctx: RefundRuleContext, scoped: boolean, currency = ''): PrintableRefundRule[] => {
  if (Array.isArray(input)) return uniqueRefundRules(input.flatMap(row=>readRefundRules(row,ctx,scoped,currency)))
  if (!input || typeof input !== 'object') return []
  const row: any = input
  const scope = refundScope(row,ctx)
  if (!scope.matches) return []
  const rowScoped = scoped || scope.scoped
  const unit = refundText(row.currency || row.currencyCode || currency)
  // گروه قوانین Sep/Nira، و ساختار fareRules پارتو.
  const childRules = Array.isArray(row.rules) ? row.rules : Array.isArray(row.refundPolicies) ? row.refundPolicies
    : Array.isArray(row.ruleDetails) ? row.ruleDetails.filter((d:any)=>{
      const category = [d?.category,d?.categoryFa].map(refundText).join(' ')
      return /refund|cancel|penalt|استرداد|کنسل|لغو|جریمه/i.test(category)
    }) : null
  if (childRules) {
    const rules = readRefundRules(childRules,ctx,rowScoped,unit)
    if (rules.length) return rules
    const raw = rowScoped && refundText(row.rawText)
    return raw ? [{title:'شرایط استرداد',detail:refundPlainText(raw)}] : []
  }
  if (!rowScoped) return []
  const rule = normalizeRefundRule(row,unit)
  return rule ? [rule] : []
}
const readNiraCrcnRules = (value: unknown, ctx: RefundRuleContext, scoped: boolean) =>
  readRefundRules(refundText(value).split('/').filter(Boolean).map(line=>{
    const [title,penalty,type] = line.split(',').map(s=>s.trim())
    return {title,penalty,type}
  }),ctx,scoped)
const firstRefundRules = (...sets: PrintableRefundRule[][]) => sets.find(r=>r.length) || []
const readProviderRefundFields = (data: any, ctx: RefundRuleContext, scoped: boolean, currency = '') =>
  firstRefundRules(
    readRefundRules(data?.refundRules ?? data?.RefundRules,ctx,scoped,currency),
    readRefundRules(data?.refundPolicies ?? data?.RefundPolicies,ctx,scoped,currency),
    readRefundRules(data?.refundPolicyDetails,ctx,scoped,currency),
    readRefundRules(data?.fareRules,ctx,scoped,currency),
    readNiraCrcnRules(data?.CRCNRules,ctx,scoped)
  )
const getPartoPrintableRefundRules = (reservation: any, booking: any, ctx: RefundRuleContext) => {
  const info = booking?.travelItinerary?.itineraryInfo
  const singleSegment = Array.isArray(info?.reservationItems) && info.reservationItems.length === 1
  return firstRefundRules(
    readProviderRefundFields(reservation,ctx,true),
    readProviderRefundFields(info,ctx,singleSegment),
    readProviderRefundFields(booking,ctx,singleSegment)
  )
}
const refundProvider = (row: any) => {
  const supplier = refundCode(row?.flightSupplier || row?.provider)
  return ['PARTOAIR','PARO'].includes(supplier) ? 'PARTO' : supplier
}
const getSavedPrintableRefundRules = (ticket: any, contract: any): PrintableRefundRule[] => {
  const supplier = refundProvider(ticket?.flight)
  if (!supplier) return []
  const base = refundContext(ticket)
  const sourceRows = Array.isArray(contract?.contractFlights) ? contract.contractFlights : []
  // در Parto ممکن است همه بلیت‌ها از یک GetBooking ساخته شوند؛
  // FlightJson رکورد صحیح بر اساس Provider، مسیر و شماره پرواز انتخاب می‌شود.
  const matchingRows = sourceRows.filter((f:any)=>refundProvider(f)===supplier &&
    refundScope(f,base).matches && refundScope(f,base).scoped &&
    (!ticket?.flight?.pnr || !f?.pnr || refundText(f.pnr)===refundText(ticket.flight.pnr) || f.id===ticket.flight.id))
  const originRow = sourceRows.find((f:any)=>f.id===ticket?.flight?.id && refundProvider(f)===supplier) || ticket?.flight
  const candidates = [...matchingRows,originRow].filter((f,i,all)=>f && all.indexOf(f)===i)
  for (const row of candidates) {
    for (const doc of parseFlightJson(row?.flightJson) as any[]) {
      if (!doc || typeof doc !== 'object') continue
      const provider = refundProvider(doc)
      if (provider && provider !== supplier) continue
      const hasPair = doc.isRoundTrip===true || Boolean(doc.returnOrigin && doc.returnDestination) ||
        (Array.isArray(doc.searchOffer?.flights) && doc.searchOffer.flights.length>1)
      const goMatches = refundScope(doc?.origin && doc?.destination ? doc : row,base)
      const retMatches = refundScope({origin:doc.returnOrigin,destination:doc.returnDestination,
        flightNumber:doc.returnFlightNumber,departure:doc.returnDeparture},base)
      const matchedGo = goMatches.matches && goMatches.scoped
      const matchedRet = hasPair && retMatches.matches && retMatches.scoped
      if (!matchedGo && !matchedRet) continue
      const segments = doc.searchOffer?.flights
      if (Array.isArray(segments)) {
        const selected = segments.filter((s:any)=>{
          const scope = refundScope(s,base)
          return scope.matches && scope.scoped
        })
        if (selected.length===1) {
          const rules = readProviderRefundFields(selected[0],base,true,doc.currency)
          if (rules.length) return rules
        }
      }
      // در Pair فقط قوانین دارای مسیر یا مرجع همان جهت پذیرفته می‌شوند.
      const ctx = refundContext(ticket, [matchedGo ? (doc.outboundOfferId || doc.id) : doc.returnOfferId,
        (ticket?.etr as any)?.segment?.refNumber])
      const allowUnscoped = !hasPair && matchedGo
      const rules = firstRefundRules(
        readProviderRefundFields(doc,ctx,allowUnscoped,doc.currency),
        readProviderRefundFields(doc.fare,ctx,allowUnscoped,doc.currency),
        readProviderRefundFields(doc.meta?.raw,ctx,allowUnscoped,doc.currency),
        supplier==='PARTO' ? getPartoPrintableRefundRules(null,doc.issue?.response?.booking,ctx) : []
      )
      if (rules.length) return rules
    }
  }
  return []
}
const attachPrintableRefundRules = (ticket: PrintableTicket, contract: any): PrintableTicket => {
  const raw: any = ticket.etr
  const ctx = refundContext(ticket,[raw?.segment?.refNumber])
  // ETR هر بلیت تک‌مسیره است؛ اگر ETR چند کوپن دارد، فقط scope صریح پذیرفته شود.
  const singleSegment = !(Array.isArray(raw?.COUPONS) && raw.COUPONS.length>1)
  const live = firstRefundRules(ticket.refundRules || [],
    readProviderRefundFields(raw,ctx,singleSegment,raw?.currency),
    readProviderRefundFields(raw?.segment,ctx,true,raw?.currency))
  if (live.length) return {...ticket,refundRules:live,refundRulesSource:'live'}
  const saved = getSavedPrintableRefundRules(ticket,contract)
  return {...ticket,refundRules:saved,refundRulesSource:saved.length?'saved':undefined}
}

export type PrintableTicket = {
  priceScope?: 'round-trip' | 'included-in-outbound'
  refundRules?: PrintableRefundRule[]
  refundRulesSource?: 'live' | 'saved'
baggageAllowance?: string

  key: string

  contractId: number

  airlineCode: string

  airlineName: string

  isCancelled:boolean

  cancellationStatus:string

  cancellationTitle:string

  cancellation:FlightCancellation|null

  passengerFullName: string

  passengerFirstName: string

  passengerLastName: string

  passengerType: string

  passengerTypeTitle: string

  nationalCode: string

  passportNumber?: string

  nationality: string

  gender:boolean|null

  genderTitle:string

  ticketNo: string

  pnr: string

  flightNo: string

  flightClass: string

  journeyType: string

  origin: string

  originName: string

  destination: string

  originAirportName?:string

  destinationName: string

destinationAirportName?:string

  departure: string

  departureDate: string

  departureTime: string

  departurePersianDate: string

  totalPrice: number

  fare: number

  commission: number

  taxes: EtrTax[]

  status: string

  flight: any

  passenger: any

  etr: EtrResponse

}

type FlightTicketNumber = {

  ticketNo: string

  passengerText: string

}

const getFlightDocument=(flight:any):FlightJsonData|null=>{

  const items=parseFlightJson(

    flight?.flightJson

  )

  const documentValue=items?.[0]

  return documentValue&&

    typeof documentValue==='object'

      ?documentValue

      :null

}

const getTicketCancellation=(

  flight:any,

  ticketNo:string

):FlightCancellation|null=>{

  const documentValue=

    getFlightDocument(flight)

  const cancellations=

    Array.isArray(

      documentValue?.cancellations

    )

      ?documentValue.cancellations

      :[]

  return cancellations.find(

    item=>

      String(item?.ticketNumber||'').trim()===

      String(ticketNo||'').trim()

  )||null

}

const isTicketCancelled=(

  flight:any,

  ticketNo:string

):boolean=>{

  const cancellation=

    getTicketCancellation(

      flight,

      ticketNo

    )

  const status=String(

    cancellation?.status||''

  )

    .trim()

    .toLowerCase()

  return[

    'success',

    'provider-cancelled',

    'settlement-pending',

    'manual-review'

  ].includes(status)

}

const route = useRoute()

const flightStore = useFlightStore()

const toast=useToast()

const loading = ref(true)
const isDownloadingPdf = ref(false)
const errorMessage = ref('')

const contractData = ref<any>(null)
type BusPrintableTicket = { key:string; pnr:string; ticketNo:string; seatNo:string; passengerName:string; originName:string; destinationName:string; departureDate:string; departureTime:string; segment:string; finalDestination:string; companyName:string; sex:string; nationalCode:string; isCancelled:boolean; isIssued:boolean }
const busTickets=ref<BusPrintableTicket[]>([])
const canDownloadBusTickets=computed(()=>busTickets.value.length>0&&busTickets.value.every(t=>String(t.ticketNo??'').trim().length>0))
const isBusBooking=computed(()=>{
 const contract=contractData.value
 return contract?.travelVehicle==='اتوبوس'||(Array.isArray(contract?.contractBuses)&&contract.contractBuses.some((b:any)=>String(b?.providerCode||'').toUpperCase()==='NIRABUS'))
})
const isHotelBooking=computed(
 ()=>contractData.value?.hotel===true
)
// برای هتل آهوان همان contractRoutes قبلی استفاده می‌شود.
// برای اسنپ‌تریپ، اطلاعات contractHotels به مدل واچر تبدیل می‌شود.

const hotelVoucherRoutes = computed<any[]>(() => {
  const contract = contractData.value

  if (!contract) return []

  const routes = Array.isArray(contract.contractRoutes)
    ? contract.contractRoutes
    : []

  const hotels = Array.isArray(contract.contractHotels)
    ? contract.contractHotels
    : []

  const snappHotels = hotels.filter(
    (hotel: any) =>
      String(hotel?.source || '')
        .trim()
        .toUpperCase() === 'SNAPPTRIP'
  )

  if (!snappHotels.length) return routes

  const existing = new Set(
    snappHotels.map((hotel: any) => String(hotel.id))
  )

  const normalRoutes = routes.filter(
    (route: any) =>
      String(route?.source || '').toUpperCase() !== 'SNAPPTRIP' &&
      !existing.has(String(route?.contractHotelId ?? ''))
  )

  const mapped = snappHotels.map((hotel: any) => {
    let description: any = null

    try {
      description =
        typeof hotel.description === 'string'
          ? JSON.parse(hotel.description)
          : hotel.description
    } catch {
      description = null
    }

    // مبلغ فروش ذخیره‌شده در Description
    const savedTotalPrice = Number(
      description?.totalPrice
    )

    // قیمت قدیمی قرارداد، در صورت نبود قیمت ذخیره‌شده
    const oldPrice = Number(
      hotel.price ?? hotel.totalPrice
    )

    const price =
      Number.isFinite(savedTotalPrice) &&
      savedTotalPrice > 0
        ? savedTotalPrice
        : Number.isFinite(oldPrice) &&
          oldPrice > 0
          ? oldPrice
          : null

    return {
      ...hotel,

      stayNights: hotel.nights,
      roomType: hotel.roomName,
      cityNameFarsi: hotel.cityName,

      // قیمت نهایی واچر
      price,
      totalPrice: price,

      // اطلاعات رزرو
      reservationCode:
        description?.reservationCode ??
        hotel.reservationCode,

      confirmStatus:
        description?.status ?? null
    }
  })

  return [...normalRoutes, ...mapped]
})


const tickets = ref<PrintableTicket[]>([])

const cancelledTickets=computed(()=>

  tickets.value.filter(ticket=>ticket.isCancelled)

)

/*

 * Decode کردن contractId موجود در URL.

 *

 * نسخه URL-safe را نیز پشتیبانی می‌کند.

 */

const travelType = computed(() => {

  const flights =

    Array.isArray(

      contractData.value?.contractFlights

    )

      ? contractData.value.contractFlights

      : []

  return flights.length > 1

    ? 'round-trip'

    : 'one-way'

})

const flightSteps=computed(()=>{
 if(isHotelBooking.value){
  return[
  //  {icon:'🏨',label:'انتخاب هتل'},
   {icon:'🛏️',label:'انتخاب اتاق'},
   {icon:'📄',label:'تکمیل اطلاعات'},
   {icon:'💳',label:'تایید و پرداخت'},
   {icon:'🎫',label:'دریافت واچر'}
  ]
 }

 if(travelType.value==='round-trip'){
  return[
   {icon:'✈️',label:'انتخاب پرواز رفت'},
   {icon:'🔁',label:'انتخاب پرواز برگشت'},
   {icon:'📄',label:'تکمیل اطلاعات'},
   {icon:'💳',label:'تایید و پرداخت'},
   {icon:'🎫',label:'دریافت بلیت'}
  ]
 }

 return[
  {icon:'✈️',label:'انتخاب پرواز'},
  {icon:'📄',label:'تکمیل اطلاعات'},
  {icon:'💳',label:'تایید و پرداخت'},
  {icon:'🎫',label:'دریافت بلیت'}
 ]
})

const downloadActiveStep = computed(() => {

  return flightSteps.value.length - 1

})

const decodeContractId = (

  encodedValue: unknown

): number => {

  if (typeof window === 'undefined') {

    throw new Error(

      'امکان خواندن شناسه قرارداد وجود ندارد.'

    )

  }

  let value = String(

    encodedValue || ''

  ).trim()

  if (!value) {

    throw new Error(

      'شناسه قرارداد در آدرس وجود ندارد.'

    )

  }

  value = value

    .replace(/-/g, '+')

    .replace(/_/g, '/')

  const paddingLength =

    (4 - value.length % 4) % 4

  value += '='.repeat(

    paddingLength

  )

  let decodedValue = ''

  try {

    decodedValue =

      window.atob(value)

  } catch {

    throw new Error(

      'فرمت شناسه قرارداد معتبر نیست.'

    )

  }

  const contractId =

    Number(decodedValue)

  if (

    !Number.isInteger(contractId) ||

    contractId <= 0

  ) {

    throw new Error(

      'شناسه قرارداد معتبر نیست.'

    )

  }

  return contractId

}

/*

 * دریافت اطلاعات قرارداد.

 */

const fetchContractDetails = async (

  contractId: number

): Promise<any> => {

  const response =

    await $fetch<any>(

      `https://api.ahuan.ir/api/Contract/${contractId}`,

      {

        method: 'GET'

      }

    )

  return response?.data || response

}

/*

 * پاسخ ETR در پروژه تو یک JSON string است.

 *

 * نمونه:

 * "{\\"PassengerFullName\\":\\"...\\"}"

 *

 * این تابع هم Object و هم JSON string و هم

 * response.data را پشتیبانی می‌کند.

 */

const parseEtrResponse = (

  response: any

): EtrResponse => {

  let value =

    response?.data !== undefined

      ? response.data

      : response

  /*

   * گاهی خروجی دو بار stringify شده است.

   * بنابراین تا دو مرحله JSON.parse انجام می‌دهیم.

   */

  for (let index = 0; index < 2; index++) {

    if (typeof value !== 'string') {

      break

    }

    const rawValue =

      value.trim()

    if (!rawValue) {

      throw new Error(

        'پاسخ سرویس ETR خالی است.'

      )

    }

    try {

      value =

        JSON.parse(rawValue)

    } catch {

      throw new Error(

        'پاسخ سرویس ETR فرمت JSON معتبر ندارد.'

      )

    }

  }

  if (

    !value ||

    typeof value !== 'object'

  ) {

    throw new Error(

      'پاسخ معتبر از سرویس ETR دریافت نشد.'

    )

  }

  if (

    !String(value.TicketNo || '').trim()

  ) {

    throw new Error(

      'شماره بلیت در پاسخ ETR وجود ندارد.'

    )

  }

  return value as EtrResponse

}

/*

 * درخواست اطلاعات یک شماره بلیت از ETR.

 */

const fetchNiraTicketEtr = async (

  airlineCode: string,

  ticketNo: string

): Promise<EtrResponse> => {

  const response =

    await $fetch<any>(

      'https://api.ahuan.ir/api/Nira/ETR',

      {

        method: 'GET',

        query: {

          AirLine:

            airlineCode,

          TicketNo:

            ticketNo

        },

        headers: {

          Accept:

            'application/json'

        }

      }

    )

  return parseEtrResponse(

    response

  )

}

/*

 * flightJson ممکن است string یا Array باشد.

 */

const parseFlightJson=(

  flightJson:unknown

):FlightJsonData[]=>{

  if (!flightJson) {

    return []

  }

  if (Array.isArray(flightJson)) {

    return flightJson

  }

  if (

    typeof flightJson === 'object'

  ) {

    return [flightJson]

  }

  if (

    typeof flightJson !== 'string'

  ) {

    return []

  }

  let value: any =

    flightJson.trim()

  if (!value) {

    return []

  }

  for (let index = 0; index < 2; index++) {

    if (typeof value !== 'string') {

      break

    }

    try {

      value =

        JSON.parse(value)

    } catch {

      return []

    }

  }

  return Array.isArray(value)

    ? value

    : value

      ? [value]

      : []

}

/*

 * نمونه Tickets:

 *

 * KARIMI/MAHMOODMR=1012401547112 29JUL25

 * KARIMI/KOBRAMISS=1012401547113

 */

const extractTicketNumbers = (

  ticketsValue: unknown

): FlightTicketNumber[] => {

  const text =

    String(ticketsValue || '')

      .replace(/\\r/g, ' ')

      .replace(/\\n/g, ' ')

      .replace(/\r/g, ' ')

      .replace(/\n/g, ' ')

      .replace(/\s+/g, ' ')

      .trim()

  if (!text) {

    return []

  }

  /*

   * هر شماره 10 تا 16 رقمی بعد از = استخراج می‌شود.

   */

  const regex =

    /([^=]+?)=(\d{10,16})(?=\s|$)/g

  const result:

    FlightTicketNumber[] = []

  let match:

    RegExpExecArray | null

  while (

    (

      match =

        regex.exec(text)

    ) !== null

  ) {

    let passengerText =

      String(match[1] || '')

        .trim()

    /*

     * تاریخ باقی‌مانده از بلیت قبلی:

     * 29JUL25 KARIMI/KOBRAMISS

     */

    passengerText =

      passengerText.replace(

        /^\d{1,2}[A-Z]{3}\d{2}\s+/i,

        ''

      )

    const ticketNo =

      String(match[2] || '')

        .trim()

    if (!ticketNo) {

      continue

    }

    result.push({

      passengerText,

      ticketNo

    })

  }

  return result.filter(

    (item, index, list) =>

      list.findIndex(

        (other) =>

          other.ticketNo ===

          item.ticketNo

      ) === index

  )

}

const getFlightTicketNumbers=(

  flight:any

):FlightTicketNumber[]=>{

  const items=parseFlightJson(

    flight?.flightJson

  )

  const results:FlightTicketNumber[]=[]

  for(const item of items){

    /*

     * ساختار جدید:

     * issue.ticketNumbers[]

     */

    const newTicketValues=

      Array.isArray(

        item?.issue?.ticketNumbers

      )

        ?item.issue.ticketNumbers

        :[]

    for(const ticketValue of newTicketValues){

      results.push(

        ...extractTicketNumbers(

          ticketValue

        )

      )

    }

    /*

     * پشتیبانی از ساختار قدیمی:

     * [{Tickets:"..."}]

     */

    const oldTicketValue=

      item?.Tickets||

      item?.tickets||

      item?.AirNRSTICKETS?.[0]?.Tickets||

      ''

    if(oldTicketValue){

      results.push(

        ...extractTicketNumbers(

          oldTicketValue

        )

      )

    }

  }

  return results.filter(

    (item,index,list)=>

      list.findIndex(

        other=>

          other.ticketNo===

          item.ticketNo

      )===index

  )

}

const normalizeName = (

  value: unknown

): string => {

  return String(value || '')

    .replace(

      /^\d{1,2}[A-Z]{3}\d{2}\s+/i,

      ''

    )

    .replace(/\s+/g, ' ')

    .trim()

    .toUpperCase()

}

/*

 * در خروجی ETR نوزاد، PassengerFullName ممکن است:

 *

 * 29JUL25 KARIMI/KOBRAMISS

 *

 * باشد. تاریخ ابتدای نام حذف می‌شود.

 */

const parsePassengerName = (

  value: unknown

) => {

  const normalized =

    normalizeName(value)

  const parts =

    normalized.split('/')

  return {

    fullName:

      normalized,

    lastName:

      String(parts[0] || '')

        .trim(),

    firstName:

      String(parts

        .slice(1)

        .join('/') || '')

        .trim()

  }

}

const normalizePassengerNamePart = (

  value: unknown

): string => {

  return String(value || '')

    .replace(

      /(MR|MRS|MISS|MS|MSTR)$/i,

      ''

    )

    .replace(/\s+/g, '')

    .trim()

    .toUpperCase()

}

const findContractPassenger = (

  contract: any,

  etr: EtrResponse

): any => {

  const passengers =

    Array.isArray(

      contract?.contractPassengers

    )

      ? contract.contractPassengers

      : []

  const parsedName =

    parsePassengerName(

      etr?.PassengerFullName

    )

  const firstName =

    normalizePassengerNamePart(

      parsedName.firstName

    )

  const lastName =

    normalizePassengerNamePart(

      parsedName.lastName

    )

  return passengers.find(

    (passenger: any) => {

      const passengerFirstName =

        normalizePassengerNamePart(

          passenger?.fName ||

          passenger?.firstName ||

          passenger?.name

        )

      const passengerLastName =

        normalizePassengerNamePart(

          passenger?.lName ||

          passenger?.lastName ||

          passenger?.family

        )

      return (

        passengerFirstName ===

          firstName &&

        passengerLastName ===

          lastName

      )

    }

  ) || null

}

const getPassengerTypeTitle = (

  pax: unknown

): string => {

  const value =

    String(pax || '')

      .trim()

      .toUpperCase()

  if (

    value === 'IN' ||

    value === 'INF'

  ) {

    return 'نوزاد'

  }

  if (

    value === 'CH' ||

    value === 'CHD'

  ) {

    return 'کودک'

  }

  return 'بزرگسال'

}

const getAirlineCode = (

  flight: any

): string => {

  return String(

    flight?.airlineIataCode ||

    flight?.airlineCode ||

    flight?.airline ||

    (

      flight?.airlineId

        ? flightStore.getAirlineCode(

            Number(flight.airlineId)

          )

        : ''

    ) ||

    ''

  )

    .trim()

    .toUpperCase()

}

const getAirlineName=(

  airlineCode:string

):string=>{

  const code=

    String(airlineCode||'')

      .trim()

      .toUpperCase()

  const oldAirline=

    flightStore.airlines?.find(

      (item:any)=>

        String(

          item?.code||

          item?.iataCode||

          item?.airlineCode||

          ''

        )

          .trim()

          .toUpperCase()===

        code

    )

  const basicAirline=

    flightStore.basicAirlines?.find(

      (item:any)=>

        String(

          item?.iataCode||

          ''

        )

          .trim()

          .toUpperCase()===

        code

    )

  return String(

    oldAirline?.name||

    oldAirline?.nicName||

    basicAirline?.nicName||

    basicAirline?.name||

    code||

    'ایرلاین'

  ).trim()

}

const getAirportByCode=(

  airportCode:unknown

):any=>{

  const code=

    String(airportCode||'')

      .trim()

      .toUpperCase()

  if(!code){

    return null

  }

  if(

    typeof flightStore.getAirportByCode===

    'function'

  ){

    const airport=

      flightStore.getAirportByCode(

        code

      )

    if(airport){

      return airport

    }

  }

  const oldAirports=[

    ...(

      Array.isArray(

        flightStore.popularCities

      )

        ?flightStore.popularCities

        :[]

    ),

    ...(

      Array.isArray(

        flightStore.iranAirports

      )

        ?flightStore.iranAirports

        :[]

    )

  ]

  return oldAirports.find(

    (item:any)=>

      String(

        item?.iataCode||

        item?.cityCode||

        ''

      )

        .trim()

        .toUpperCase()===

      code

  )||null

}

const getCityName=(

  cityCode:unknown

):string=>{

  const code=

    String(cityCode||'')

      .trim()

      .toUpperCase()

  const airport=

    getAirportByCode(

      code

    )

  return String(

    airport?.cityNicName||

    airport?.cityName||

    airport?.nicName||

    airport?.name||

    code

  ).trim()

}

const getAirportName=(

  airportCode:unknown

):string=>{

  const code=

    String(airportCode||'')

      .trim()

      .toUpperCase()

  const airport=

    getAirportByCode(

      code

    )

  return String(

    airport?.nicName||

    airport?.name||

    code

  ).trim()

}

// بعد از دریافت بلیت، نام فرودگاه بر اساس IATA همان قطعه از
// BasicInfo و در صورت نیاز از اطلاعات معتبر همان فرودگاه در قرارداد خوانده می‌شود.
const printableAirportCode=(value:unknown):string=>String(value??'').trim().toUpperCase()
const printableAirportText=(value:unknown,code:string):string=>{
  if(typeof value!=='string')return ''
  const text=value.trim()
  return text&&text!=='-'&&printableAirportCode(text)!==code?text:''
}
// Endpoints such as THR may return an aggregate city entry first:
// {isCity:true, name:"All Airports"} before the actual airport.
const isPrintableAirportRecord=(airport:any,code:string):boolean=>{
  if(!airport||printableAirportCode(airport.iataCode)!==code)return false
  if(airport.isCity===true||String(airport.isCity).toLowerCase()==='true')return false
  const name=String(airport.nicName||airport.name||'').trim()
  return Boolean(name&&!/همه\s*فرودگاه|تمام\s*فرودگاه|all\s*airports/i.test(name))
}
const selectPrintableAirport=(response:any,code:string):any=>{
  const data=response?.data??response
  const rows=Array.isArray(data)?data:data?[data]:[]
  return rows.find((row:any)=>row?.isCity===false&&isPrintableAirportRecord(row,code))||
    rows.find((row:any)=>isPrintableAirportRecord(row,code))||null
}
const getCachedPrintableAirport=(code:string):any=>{
  const cached=flightStore.getAirportByCode?.(code)
  return isPrintableAirportRecord(cached,code)?cached:null
}
const getLocalPrintableAirport=(code:string):any=>{
  const local=[
    ...(Array.isArray(flightStore.iranAirports)?flightStore.iranAirports:[]),
    ...(Array.isArray(flightStore.popularCities)?flightStore.popularCities:[])
  ]
  return selectPrintableAirport(local,code)
}
const fetchExactPrintableAirport=async(code:string):Promise<any>=>{
  const cached=getCachedPrintableAirport(code)
  if(cached)return cached
  // Store فعلی از پاسخ آرایه‌ای فقط عضو اول را cache می‌کند.
  // برای چاپ بلیت نتیجه کامل را می‌خوانیم، بدون تغییر منطق جستجوی شهر.
  try {
    const response=await $fetch(
      `https://api.ahuan.ir/api/BasicInfo/airports/${encodeURIComponent(code)}`
    )
    return selectPrintableAirport(response,code)||getLocalPrintableAirport(code)
  } catch {
    return getLocalPrintableAirport(code)
  }
}
const getRecordedPrintableAirport=(contract:any,code:string)=>{
  const records=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  const candidates=records.flatMap((flight:any)=>{
    const result:any[]=[]
    if(printableAirportCode(flight?.origin)===code)result.push({
      nameFa:flight?.orgAirportNameFarsi,nameEn:flight?.orgAirportName,
      cityFa:flight?.orgAirportCityFarsi,cityEn:flight?.orgAirportCity
    })
    if(printableAirportCode(flight?.destination)===code)result.push({
      nameFa:flight?.dstAirportNameFarsi,nameEn:flight?.dstAirportName,
      cityFa:flight?.dstAirportCityFarsi,cityEn:flight?.dstAirportCity
    })
    return result
  })
  const get=(key:string)=>candidates.map((item:any)=>printableAirportText(item[key],code)).find(Boolean)||''
  return {nameFa:get('nameFa'),nameEn:get('nameEn'),cityFa:get('cityFa'),cityEn:get('cityEn')}
}
const getPrintableAirportLabels=(value:unknown,contract:any,airport:any)=>{
  const code=printableAirportCode(value)
  if(!code)return {airportName:'',cityName:''}
  const recorded=getRecordedPrintableAirport(contract,code)
  const display=(v:unknown)=>printableAirportText(v,code)
  // نام فارسی اولویت دارد؛ در نبود آن نام انگلیسی معتبر نمایش داده می‌شود.
  return {
    airportName:display(airport?.nicName)||recorded.nameFa||display(airport?.name)||recorded.nameEn,
    cityName:display(airport?.cityNicName)||recorded.cityFa||display(airport?.cityName)||recorded.cityEn
  }
}
const attachPrintableAirportNames=async(list:PrintableTicket[],contract:any):Promise<PrintableTicket[]>=>{
  const codes=[...new Set(list.flatMap(ticket=>[ticket.origin,ticket.destination])
    .map(printableAirportCode).filter(Boolean))]
  // یک استعلام برای هر IATA، حتی وقتی Store رکورد شهر را cache کرده است.
  // در خرید ترکیبی نیز از مسیر واقعی بلیت استفاده می‌شود.
  const loaded=await Promise.allSettled(codes.map(fetchExactPrintableAirport))
  const labels=new Map(codes.map((code,index)=>{
    const result=loaded[index]
    return [code,getPrintableAirportLabels(code,contract,result.status==='fulfilled'?result.value:null)] as const
  }))
  return list.map(ticket=>{
    const origin=labels.get(printableAirportCode(ticket.origin))
    const destination=labels.get(printableAirportCode(ticket.destination))
    return {
      ...ticket,
      originName:origin?.cityName||ticket.originName,
      destinationName:destination?.cityName||ticket.destinationName,
      // اگر نام واقعی موجود نیست کد IATA را به جای نام فرودگاه تکرار نکن.
      originAirportName:origin?.airportName||'',
      destinationAirportName:destination?.airportName||''
    }
  })
}

const parseDeparture=(

  departureValue:unknown

)=>{

  const value=

    String(

      departureValue||''

    ).trim()

  if(!value){

    return{

      date:'-',

      time:'-',

      persianDate:'-'

    }

  }

  const normalizedValue=

    value.replace(

      ' ',

      'T'

    )

  const parts=

    normalizedValue.split('T')

  const datePart=

    String(

      parts[0]||''

    ).trim()

  const timePart=

    String(

      parts[1]||''

    )

      .trim()

      .slice(0,5)

  const date=

    new Date(

      normalizedValue

    )

  return{

    date:

      datePart||'-',

    time:

      timePart||'-',

    persianDate:

      Number.isNaN(

        date.getTime()

      )

        ?datePart||'-'

        :date.toLocaleDateString(

            'fa-IR',

            {

              year:'numeric',

              month:'2-digit',

              day:'2-digit'

            }

          )

  }

}

const toNumber = (

  value: unknown

): number => {

  const numberValue =

    Number(value || 0)

  return Number.isFinite(

    numberValue

  )

    ? numberValue

    : 0

}

const mapEtrToPrintableTicket = (

  contract: any,

  flight: any,

  airlineCode: string,

  etr: EtrResponse

): PrintableTicket => {

  const coupon =

    Array.isArray(etr?.COUPONS)

      ? etr.COUPONS[0]

      : null

  const passenger =

    findContractPassenger(

      contract,

      etr

    )

  const parsedName =

    parsePassengerName(

      etr?.PassengerFullName

    )

  const departure =

    parseDeparture(

      coupon?.Departure

    )

  const origin = String(

    coupon?.Origin ||

    flight?.origin ||

    ''

  )

    .trim()

    .toUpperCase()

  const destination = String(

    coupon?.Destination ||

    flight?.destination ||

    ''

  )

    .trim()

    .toUpperCase()

  const ticketNo=String(

    etr?.TicketNo||''

  ).trim()

  const cancellation=

    getTicketCancellation(

      flight,

      ticketNo

    )

 const cancellationStatus=String(

  cancellation?.status||''

)

  .trim()

  .toLowerCase()

const couponStatuses=

  Array.isArray(etr?.COUPONS)

    ?etr.COUPONS.map(

        item=>

          String(item?.Status||'')

            .trim()

            .toUpperCase()

      )

    :[]

const historyStatuses=

  Array.isArray(etr?.History)

    ?etr.History.map(

        item=>

          String(item?.Status||'')

            .trim()

            .toUpperCase()

      )

    :[]

const providerCancelled=

  couponStatuses.some(

    status=>

      status==='VOIDED'||

      status==='REFUNDED'

  )||

  historyStatuses.includes('R')

const cancelled=

  providerCancelled||

  [

    'success',

    'provider-cancelled',

    'settlement-pending',

    'manual-review'

  ].includes(cancellationStatus)

  return {

    key:

      `${flight?.id}-${ticketNo}`,

    contractId:

      Number(contract?.id || 0),

    airlineCode,

    airlineName:

      getAirlineName(

        airlineCode

      ),

    isCancelled:cancelled,

cancellationStatus:

  cancellationStatus||

  (

    providerCancelled

      ?'provider-cancelled'

      :''

  ),

cancellationTitle:

  cancelled

    ?'این بلیت کنسل شده است'

    :'بلیت فعال است',

    cancellation,

    passengerFullName:

      parsedName.fullName,

    passengerFirstName:

      String(

        passenger?.fName ||

        passenger?.firstName ||

        parsedName.firstName ||

        ''

      ).trim(),

    passengerLastName:

      String(

        passenger?.lName ||

        passenger?.lastName ||

        parsedName.lastName ||

        ''

      ).trim(),

    passengerType:

      String(

        etr?.PAX ||

        coupon?.PassengerPAX ||

        ''

      ).trim(),

    passengerTypeTitle:

      getPassengerTypeTitle(

        etr?.PAX ||

        coupon?.PassengerPAX

      ),

    nationalCode:

      String(

        passenger?.nationalCode ||

        passenger?.nationalityCode ||

        passenger?.codeMelli ||

        passenger?.passportNo ||

        passenger?.passportNumber ||

        '-'

      ).trim(),

    nationality:

      String(

        passenger?.nationality ||

        passenger?.nationalityName ||

        passenger?.countryName ||

        '-'

      ).trim(),

    gender:

      passenger?.gender ?? null,

    genderTitle:

      passenger?.gender === true

        ? 'آقا'

        : passenger?.gender === false

          ? 'خانم'

          : '-',

    ticketNo,

    pnr:

      String(

        coupon?.PNR ||

        flight?.pnr ||

        ''

      ).trim(),

    flightNo:

      String(

        coupon?.FlightNo ||

        flight?.flightNumber ||

        ''

      ).trim(),

    flightClass:

      String(

        coupon?.FlightClass ||

        flight?.flightClass ||

        ''

      ).trim(),

    journeyType:

      String(

        coupon?.JourneyType ||

        ''

      ).trim(),

    origin,

    originName:

      getCityName(origin),

    destination,

    destinationName:

      getCityName(destination),

    departure:

      String(

        coupon?.Departure ||

        ''

      ).trim(),

    departureDate:

      departure.date,

    departureTime:

      departure.time,

    departurePersianDate:

      departure.persianDate,

    totalPrice:

      toNumber(etr?.TotalPrice),

    fare:

      toNumber(etr?.Fare),

    commission:

      toNumber(etr?.Comission),

    taxes:

      Array.isArray(etr?.TAXES)

        ? etr.TAXES

        : [],

    status:cancelled

      ?'CANCELLED'

      :String(

          coupon?.Status ||

          etr?.History?.[0]?.Status ||

          ''

        ).trim(),

    flight,

    passenger,

    etr

  }

}

const getFlightSupplier = (

  flight: any

): string => {

  return String(

    flight?.flightSupplier ||

    flight?.provider ||

    ''

  )

    .trim()

    .toUpperCase()

}

/*

 * تمام پاسخ‌های Providerها در نهایت باید به

 * PrintableTicket تبدیل شوند. کامپوننت چاپ فقط

 * همین مدل مشترک را دریافت می‌کند.

 */

const fetchNiraPrintableTickets = async (

  contract: any,

  flight: any

): Promise<PrintableTicket[]> => {

  const airlineCode =

    getAirlineCode(flight)

  if (!airlineCode) {

    throw new Error(

      `کد ایرلاین پرواز ${flight?.flightNumber || ''} مشخص نیست.`

    )

  }

  const flightTickets =

    getFlightTicketNumbers(flight)

  if (!flightTickets.length) {

    throw new Error(

      `شماره بلیت پرواز ${flight?.flightNumber || ''} داخل flightJson پیدا نشد.`

    )

  }

  return await Promise.all(

    flightTickets.map(

      async (ticket) => {

        const etr =

          await fetchNiraTicketEtr(

            airlineCode,

            ticket.ticketNo

          )

        return mapEtrToPrintableTicket(

          contract,

          flight,

          airlineCode,

          etr

        )

      }

    )

  )

}

/*

 * آدرس و Body سرویس اطلاعات بلیت ماهان را اینجا

 * با قرارداد واقعی API پروژه جایگزین کن.

 * بقیه صفحه و TicketPrintComponent تغییر نمی‌کنند.

 */

const fetchMahanTicketInfo = async (

  contract: any,

  flight: any

): Promise<any> => {

  const endpoint =

    'https://api.ahuan.ir/api/Mahan/TicketInfo'

  const response = await $fetch<any>(

    endpoint,

    {

      method: 'POST',

      body: {

        contractId:

          Number(contract?.id || 0),

        flightId:

          Number(flight?.id || 0),

        pnr:

          String(flight?.pnr || '').trim()

      },

      headers: {

        Accept: 'application/json'

      }

    }

  )

  let value =

    response?.data !== undefined

      ? response.data

      : response

  for (let index = 0; index < 2; index++) {

    if (typeof value !== 'string') break

    const rawValue = value.trim()

    if (!rawValue) {

      throw new Error(

        'پاسخ سرویس اطلاعات بلیت ماهان خالی است.'

      )

    }

    try {

      value = JSON.parse(rawValue)

    } catch {

      throw new Error(

        'پاسخ سرویس اطلاعات بلیت ماهان JSON معتبر نیست.'

      )

    }

  }

  return value

}

const findContractPassengerByProviderData = (

  contract: any,

  data: any

): any => {

  const passengers =

    Array.isArray(contract?.contractPassengers)

      ? contract.contractPassengers

      : []

  const passengerId = Number(

    data?.contractPassengerId ||

    data?.passengerId ||

    0

  )

  if (passengerId > 0) {

    const passenger = passengers.find(

      (item: any) =>

        Number(item?.id || 0) === passengerId

    )

    if (passenger) return passenger

  }

  const documentNumber = String(

    data?.nationalCode ||

    data?.codeMelli ||

    data?.passportNo ||

    data?.passportNumber ||

    data?.documentNumber ||

    ''

  ).trim()

  if (documentNumber) {

    const passenger = passengers.find(

      (item: any) =>

        String(

          item?.codeMelli ||

          item?.passportNo ||

          item?.passportNumber ||

          ''

        ).trim() === documentNumber

    )

    if (passenger) return passenger

  }

  return null

}

const mapMahanToPrintableTicket = (

  contract: any,

  flight: any,

  data: any

): PrintableTicket => {

  const passenger =

    findContractPassengerByProviderData(

      contract,

      data

    )

  const airlineCode = String(

    data?.airlineCode ||

    flight?.airlineIataCode ||

    getAirlineCode(flight) ||

    'W5'

  )

    .trim()

    .toUpperCase()

  const departureValue = String(

    data?.departure ||

    data?.departureDateTime ||

    `${flight?.depDate || ''} ${flight?.depTime || ''}`

  ).trim()

  const departure =

    parseDeparture(departureValue)

  const origin = String(

    data?.origin ||

    flight?.origin ||

    ''

  )

    .trim()

    .toUpperCase()

  const destination = String(

    data?.destination ||

    flight?.destination ||

    ''

  )

    .trim()

    .toUpperCase()

  const ticketNo = String(

    data?.ticketNumber ||

    data?.ticketNo ||

    data?.documentNumber ||

    ''

  ).trim()

  if (!ticketNo) {

    throw new Error(

      'شماره بلیت در پاسخ ماهان وجود ندارد.'

    )

  }

  const cancellation=

    getTicketCancellation(

      flight,

      ticketNo

    )

  const cancellationStatus=String(

    cancellation?.status||''

  )

    .trim()

    .toLowerCase()

  const cancelled=[

    'success',

    'provider-cancelled',

    'settlement-pending',

    'manual-review'

  ].includes(cancellationStatus)

  const passengerFullName = String(

    data?.passengerFullName ||

    data?.passengerName ||

    `${passenger?.lName || ''}/${passenger?.fName || ''}`

  ).trim()

  const passengerType = String(

    data?.passengerType ||

    passenger?.age ||

    ''

  ).trim()

  return {

    key:

      `${flight?.id}-${ticketNo}`,

    contractId:

      Number(contract?.id || 0),

    airlineCode,

    airlineName:

      getAirlineName(airlineCode),

    isCancelled:cancelled,

    cancellationStatus,

    cancellationTitle:cancelled

      ?'این بلیت کنسل شده است'

      :'بلیت فعال است',

    cancellation,

    passengerFullName,

    passengerFirstName:

      String(

        passenger?.fName ||

        data?.firstName ||

        ''

      ).trim(),

    passengerLastName:

      String(

        passenger?.lName ||

        data?.lastName ||

        ''

      ).trim(),

    passengerType,

    passengerTypeTitle:

      getPassengerTypeTitle(passengerType),

    nationalCode:

      String(

        passenger?.codeMelli ||

        passenger?.passportNo ||

        passenger?.passportNumber ||

        data?.nationalCode ||

        data?.passportNo ||

        '-'

      ).trim(),

    nationality:

      String(

        passenger?.nationality ||

        data?.nationality ||

        data?.nationalityName ||

        '-'

      ).trim(),

    ticketNo,

gender:

  typeof passenger?.gender === 'boolean'

    ? passenger.gender

    : typeof data?.gender === 'boolean'

      ? data.gender

      : null,

genderTitle:

  passenger?.gender === true ||

  data?.gender === true

    ? 'مرد'

    : passenger?.gender === false ||

        data?.gender === false

      ? 'زن'

      : '-',

    pnr:

      String(

        data?.pnr ||

        data?.airlinePnr ||

        flight?.pnr ||

        ''

      ).trim(),

    flightNo:

      String(

        data?.flightNumber ||

        data?.flightNo ||

        flight?.flightNumber ||

        ''

      ).trim(),

    flightClass:

      String(

        data?.flightClass ||

        data?.classCode ||

        flight?.flightClass ||

        ''

      ).trim(),

    journeyType:

      String(

        data?.journeyType ||

        ''

      ).trim(),

    origin,

    originName: getCityName(origin),

    destination,

    destinationName:

      getCityName(destination),

    departure:

      departureValue,

    departureDate:

      departure.date,

    departureTime:

      departure.time,

    departurePersianDate:

      departure.persianDate,

    totalPrice:

      toNumber(data?.totalPrice),

    fare:

      toNumber(

        data?.fare ||

        data?.baseFare

      ),

    commission:

      toNumber(

        data?.commission ||

        data?.comission

      ),

    taxes:

      Array.isArray(data?.taxes)

        ? data.taxes

        : Array.isArray(data?.TAXES)

          ? data.TAXES

          : [],

    status:cancelled

      ?'CANCELLED'

      :String(

          data?.status ||

          'OPEN FOR USE'

        ).trim(),

    flight,

    passenger,

    etr: data

  }

}

const fetchMahanPrintableTickets = async (

  contract: any,

  flight: any

): Promise<PrintableTicket[]> => {

  const response =

    await fetchMahanTicketInfo(

      contract,

      flight

    )

  const items =

    Array.isArray(response?.tickets)

      ? response.tickets

      : Array.isArray(response?.data?.tickets)

        ? response.data.tickets

        : Array.isArray(response)

          ? response

          : response

            ? [response]

            : []

  if (!items.length) {

    throw new Error(

      'اطلاعات بلیت ماهان دریافت نشد.'

    )

  }

  return items.map(

    (item: any) =>

      mapMahanToPrintableTicket(

        contract,

        flight,

        item

      )

  )

}

type PartoETicket={

  eTicketNumber?:string

  eticketStatus?:number

  isRefunded?:boolean

  dateOfIssue?:string

  airlinePnr?:string

  totalRefund?:number

}

type PartoCustomerInfo={

  customer?:{

    gender?:number

    passengerType?:number

    passportNumber?:string

    nationalId?:string

    nationality?:string

    passportExpireDate?:string

    passportIssueCountry?:string

    passportIssueDate?:string

    dateOfBirth?:string

    paxName?:{

      passengerFirstName?:string

      passengerMiddleName?:string

      passengerLastName?:string

      passengerTitle?:number

    }

  }

  eTicketNumbers?:PartoETicket[]

  eTickets?:string

}

type PartoReservationItem={

  airEquipmentType?:string

  airlinePnr?:string

  arrivalAirportLocationCode?:string

  arrivalDateTime?:string

  departureAirportLocationCode?:string

  departureDateTime?:string

  flightNumber?:string

  isReturn?:boolean

  marketingAirlineCode?:string

  operatingAirlineCode?:string

  cabinClassCode?:number

  baggage?:string

  journeyDuration?:string

}

// const fetchPartoGetBooking=async(

//   uniqueId:string,

//   sessionId:string

// ):Promise<any>=>{

//   const response=

//     await $fetch<any>(

//       'https://api.ahuan.ir/api/PartoAir/getBooking',

//       {

//         method:'POST',

//         body:{

//           clientUniqueId:'',

//           sessionId,

//           uniqueId

//         },

//         headers:{

//           Accept:'application/json',

//           'Content-Type':'application/json'

//         }

//       }

//     )

//   const value=

//     response?.data!==undefined

//       ?response.data

//       :response

//   if(!value){

//     throw new Error(

//       'پاسخ GetBooking پارتو خالی است.'

//     )

//   }

//   if(value?.success===false){

//     throw new Error(

//       value?.error?.message||

//       'دریافت اطلاعات بلیت پارتو ناموفق بود.'

//     )

//   }

//   return value

// }

const getPartoPassengerType=(

  value:unknown

):string=>{

  switch(Number(value)){

    case 2:

      return 'CHD'

    case 3:

      return 'INF'

    default:

      return 'ADL'

  }

}

const getPartoFlightClass=(

  value:unknown

):string=>{

  switch(Number(value)){

    case 2:

      return 'BUS'

    case 3:

      return 'FIRST'

    default:

      return 'ECO'

  }

}

const findPartoContractPassenger=(

  contract:any,

  customer:any

):any=>{

  const passengers=

    Array.isArray(contract?.contractPassengers)

      ?contract.contractPassengers

      :[]

  const passportNumber=String(

    customer?.passportNumber||''

  ).trim()

  const nationalId=String(

    customer?.nationalId||''

  ).trim()

  if(passportNumber){

    const passenger=passengers.find(

      (item:any)=>

        String(

          item?.passportNo||

          item?.passportNumber||

          ''

        ).trim()===passportNumber

    )

    if(passenger){

      return passenger

    }

  }

  if(nationalId){

    const passenger=passengers.find(

      (item:any)=>

        String(

          item?.codeMelli||

          item?.nationalCode||

          ''

        ).trim()===nationalId

    )

    if(passenger){

      return passenger

    }

  }

  const firstName=

    normalizePassengerNamePart(

      customer?.paxName?.passengerFirstName

    )

  const lastName=

    normalizePassengerNamePart(

      customer?.paxName?.passengerLastName

    )

  return passengers.find(

    (item:any)=>

      normalizePassengerNamePart(

        item?.fName

      )===firstName&&

      normalizePassengerNamePart(

        item?.lName

      )===lastName

  )||null

}

const mapPartoToPrintableTicket=(

  contract:any,

  flight:any,

  booking:any,

  customerInfo:PartoCustomerInfo,

  ticket:PartoETicket,

  reservation:PartoReservationItem

):PrintableTicket=>{

  const customer=

    customerInfo?.customer||{}

  const passenger=

    findPartoContractPassenger(

      contract,

      customer

    )

  const airlineCode=String(

    reservation?.marketingAirlineCode||

    reservation?.operatingAirlineCode||

    booking?.validatingAirlineCode||

    getAirlineCode(flight)||

    ''

  )

    .trim()

    .toUpperCase()

  const origin=String(

    reservation?.departureAirportLocationCode||

    flight?.origin||

    ''

  )

    .trim()

    .toUpperCase()

  const destination=String(

    reservation?.arrivalAirportLocationCode||

    flight?.destination||

    ''

  )

    .trim()

    .toUpperCase()

  const departureValue=String(

    reservation?.departureDateTime||

    ''

  ).trim()

  const departure=

    parseDeparture(departureValue)

  const ticketNo=String(

    ticket?.eTicketNumber||

    ''

  ).trim()

  const pnr=String(

    ticket?.airlinePnr||

    reservation?.airlinePnr||

    flight?.pnr||

    booking?.uniqueId||

    ''

  ).trim()

  const cancellation=

    getTicketCancellation(

      flight,

      ticketNo

    )

  const cancellationStatus=String(

    cancellation?.status||''

  )

    .trim()

    .toLowerCase()

  const cancelled=

    ticket?.isRefunded===true||

    [

      'success',

      'provider-cancelled',

      'settlement-pending',

      'manual-review'

    ].includes(cancellationStatus)

  const passengerType=

    getPartoPassengerType(

      customer?.passengerType

    )

  const firstName=String(

    passenger?.fName||

    customer?.paxName?.passengerFirstName||

    ''

  ).trim()

  const lastName=String(

    passenger?.lName||

    customer?.paxName?.passengerLastName||

    ''

  ).trim()

  const gender=

    customer?.gender===0

      ?true

      :customer?.gender===1

        ?false

        :typeof passenger?.gender==='boolean'

          ?passenger.gender

          :null

  const pricing=

    booking?.travelItinerary

      ?.itineraryInfo

      ?.itineraryPricing||{}

  return{
baggageAllowance:
  String(reservation?.baggage ?? '').trim() || '-',
    key:

      `PARTO-${booking?.uniqueId}-${ticketNo}-${reservation?.flightNumber}`,

    contractId:

      Number(contract?.id||0),

    airlineCode,

    airlineName:

      getAirlineName(airlineCode),

    isCancelled:

      cancelled,

    cancellationStatus,

    cancellationTitle:

      cancelled

        ?'این بلیت کنسل شده است'

        :'بلیت فعال است',

    cancellation,

    passengerFullName:

      `${lastName}/${firstName}`,

    passengerFirstName:

      firstName,

    passengerLastName:

      lastName,

    passengerType,

    passengerTypeTitle:

      getPassengerTypeTitle(

        passengerType

      ),

    nationalCode:

      String(

        customer?.nationalId||

        customer?.passportNumber||

        passenger?.codeMelli||

        passenger?.passportNo||

        '-'

      ).trim(),
passportNumber: String(
  customer?.passportNumber ||
  passenger?.passportNo ||
  passenger?.passportNumber ||
  ''
).trim(),
    nationality:

      String(

        customer?.nationality||

        passenger?.nationality||

        '-'

      ).trim(),

    gender,

    genderTitle:

      gender===true

        ?'آقا'

        :gender===false

          ?'خانم'

          :'-',

    ticketNo,

    pnr,

    flightNo:

      String(

        reservation?.flightNumber||

        flight?.flightNumber||

        ''

      ).trim(),

    flightClass:

      getPartoFlightClass(

        reservation?.cabinClassCode

      ),

    journeyType:

      reservation?.isReturn

        ?'RETURN'

        :'DEPARTURE',

    origin,

    originName:

      getCityName(origin),

originAirportName:

  getAirportName(origin),

    destination,

    destinationName:

      getCityName(destination),

destinationAirportName:

  getAirportName(destination),

    departure:

      departureValue,

    departureDate:

      departure.date,

    departureTime:

      departure.time,

    departurePersianDate:

      departure.persianDate,

    totalPrice:

      toNumber(

        pricing?.totalFare

      ),

    fare:

      toNumber(

        pricing?.baseFare

      ),

    commission:

      toNumber(

        pricing?.totalCommission

      ),

    taxes:[

      {

        TaxCode:'TAX',

        TaxAmount:toNumber(

          pricing?.totalTax

        )

      },

      {

        TaxCode:'SERVICE',

        TaxAmount:toNumber(

          pricing?.serviceTax

        )

      }

    ].filter(

      item=>Number(item.TaxAmount)>0

    ),

    status:

      cancelled

        ?'CANCELLED'

        :ticket?.eticketStatus===1

          ?'OPEN FOR USE'

          :'ISSUED',

    refundRules:getPartoPrintableRefundRules(
      reservation,booking,refundContext({
        origin,destination,flightNo:reservation?.flightNumber,departure:departureValue
      })
    ),
    flight,

    passenger,

    etr:{

      PassengerFullName:

        `${lastName}/${firstName}`,

      PAX:

        passengerType,

      TotalPrice:

        String(

          pricing?.totalFare||0

        ),

      TAXES:[],

      TicketNo:

        ticketNo,

      Comission:

        String(

          pricing?.totalCommission||0

        ),

      History:[],

      COUPONS:[],

      Fare:

        String(

          pricing?.baseFare||0

        )

    }

  }

}

const fetchPartoPrintableTickets=async(

  contract:any,

  flight:any

):Promise<PrintableTicket[]>=>{

  const uniqueId=

    String(

      flight?.pnr||

      ''

    ).trim()

  if(!uniqueId){

    throw new Error(

      'UniqueId پارتو داخل PNR قرارداد وجود ندارد.'

    )

  }

  // const partoSessionCookie=

  //   useCookie<string|null>(

  //     'parto_session_id'

  //   )

  // const sessionId=

  //   String(

  //     partoSessionCookie.value||

  //     ''

  //   ).trim()

  // if(!sessionId){

  //   throw new Error(

  //     'SessionId پارتو در کوکی پیدا نشد.'

  //   )

  // }

  // const booking=

  //   await fetchPartoGetBooking(

  //     uniqueId,

  //     sessionId

  //   )

const bookingResponse=

  await getParoBooking(

    uniqueId

  )

const booking=

  bookingResponse?.data!==undefined

    ?bookingResponse.data

    :bookingResponse

  const itineraryInfo=

    booking?.travelItinerary

      ?.itineraryInfo

  if(!itineraryInfo){

    throw new Error(

      'اطلاعات سفر در GetBooking پارتو وجود ندارد.'

    )

  }

  const customers=

    Array.isArray(

      itineraryInfo?.customerInfoes

    )

      ?itineraryInfo.customerInfoes

      :[]

const reservations=

  Array.isArray(

    itineraryInfo?.reservationItems

  )

    ?itineraryInfo.reservationItems

    :[]

if(!reservations.length){

  throw new Error(

    'اطلاعات پروازها در GetBooking پارتو وجود ندارد.'

  )

}

await flightStore.loadBasicAirlines()

const airportCodes=[

  ...new Set(

    reservations

      .flatMap(

        (item:any)=>[

          item?.departureAirportLocationCode,

          item?.arrivalAirportLocationCode

        ]

      )

      .filter(Boolean)

      .map(

        (code:any)=>

          String(code)

            .trim()

            .toUpperCase()

      )

  )

]

await Promise.all(

  airportCodes.map(

    code=>

      flightStore.loadAirportByCode(

        code

      )

  )

)

await Promise.all(

  airportCodes.map(

    code=>

      flightStore.loadAirportByCode(

        code

      )

  )

)

  if(!customers.length){

    throw new Error(

      'اطلاعات مسافران در GetBooking پارتو وجود ندارد.'

    )

  }

  if(!reservations.length){

    throw new Error(

      'اطلاعات پروازها در GetBooking پارتو وجود ندارد.'

    )

  }

  const result:PrintableTicket[]=[]

  for(const customerInfo of customers){

    const ticketNumbers=

      Array.isArray(

        customerInfo?.eTicketNumbers

      )

        ?customerInfo.eTicketNumbers

        :[]

    if(!ticketNumbers.length){

      continue

    }

    for(const ticket of ticketNumbers){

      for(const reservation of reservations){

        result.push(

          mapPartoToPrintableTicket(

            contract,

            flight,

            booking,

            customerInfo,

            ticket,

            reservation

          )

        )

      }

    }

  }

  if(!result.length){

    throw new Error(

      'شماره بلیت صادرشده‌ای در GetBooking پارتو پیدا نشد.'

    )

  }

  return result

}

// سپهران: referenceId/providerPnr مرجع استعلام است، نه PNR ایرلاین.
const sepehranTicketText=(value:unknown):string=>String(value??'').trim()
const sepehranTicketCode=(value:unknown):string=>sepehranTicketText(value)
  .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
  .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
  .toUpperCase()
const getSepehranReference=(flight:any):string=>{
  const doc:any=getFlightDocument(flight)
  const refs=[
    doc?.providerPnr,doc?.referenceId,doc?.issue?.referenceId,
    doc?.issue?.reservationPnr,doc?.reserveResponse?.referenceId
  ].map(sepehranTicketText).filter(Boolean)
  const reference=refs[0]||''
  if(!/^\d+$/.test(reference)||/^0+$/.test(reference)||refs.some(ref=>ref!==reference)){
    throw new Error('مرجع رزرو سپهران (providerPnr/referenceId) در flightJson معتبر نیست.')
  }
  return reference
}
const fetchSepehranTicketInfo=async(reference:string)=>{
  let response:any=await $fetch<any>('https://api.ahuan.ir/api/Sepehran/ticket-info',{
    method:'POST',
    body:{reference}
  })
  if(typeof response==='string') response=JSON.parse(response)
  response=response?.data??response
  if(typeof response==='string') response=JSON.parse(response)
  if(response?.success!==true){
    throw new Error(response?.message||'دریافت اطلاعات بلیت سپهران ناموفق بود.')
  }
  if(sepehranTicketText(response.reference)!==reference){
    throw new Error('مرجع پاسخ بلیت سپهران با قرارداد مطابقت ندارد.')
  }
  if(sepehranTicketCode(response.currency)!=='IRR'){
    throw new Error('واحد پول بلیت سپهران برای نمایش ریالی معتبر نیست.')
  }
  if(!Array.isArray(response.flights)||!response.flights.length||
     !Array.isArray(response.passengers)||!response.passengers.length){
    throw new Error('اطلاعات پرواز یا مسافران در پاسخ بلیت سپهران کامل نیست.')
  }
  return response
}
type SepehranTicketSegment={
  refNumber:string
  origin:string
  destination:string
  flightNumber:string
  airlineCode:string
  classCode:string
  departureDateTime:string
  arrivalDateTime:string
  aircraftType?:string
  baggages?:any[]
  currentPenalty?:any
  [key:string]:any
}
type SepehranTicketRoute={
  segment:SepehranTicketSegment
  isReturn:boolean // فقط نسبت به Pair خود سپهران، نه ترتیب رکوردهای قرارداد
}
const getSepehranTicketRoutes=(flight:any,doc:any,segments:SepehranTicketSegment[]):SepehranTicketRoute[]=>{
  const paired=doc?.isRoundTrip===true
  const routes=[
    {
      ref:sepehranTicketText(paired?doc?.outboundOfferId:doc?.meta?.offerId||doc?.id),
      origin:sepehranTicketCode(flight?.origin||doc?.origin),
      destination:sepehranTicketCode(flight?.destination||doc?.destination),
      isReturn:false
    },
    ...(paired?[{
      ref:sepehranTicketText(doc?.returnOfferId),
      origin:sepehranTicketCode(doc?.returnOrigin),
      destination:sepehranTicketCode(doc?.returnDestination),
      isReturn:true
    }]:[])
  ]
  const refs=segments.map(segment=>sepehranTicketText(segment?.refNumber))
  if(segments.length!==routes.length||refs.some(ref=>!ref)||new Set(refs).size!==refs.length){
    throw new Error('تعداد یا شناسه مسیرهای پاسخ بلیت سپهران با قرارداد مطابقت ندارد.')
  }
  return routes.map(route=>{
    // شناسه Offer در پاسخ واقعی ticket-info همان refNumber است.
    // در قراردادهای قدیمی فاقد OfferId، از مبدأ و مقصد یکتا استفاده می‌کنیم.
    const matches=segments.filter(segment=>
      (!route.ref||sepehranTicketText(segment.refNumber)===route.ref)&&
      sepehranTicketCode(segment.origin)===route.origin&&
      sepehranTicketCode(segment.destination)===route.destination)
    if(matches.length!==1){
      throw new Error('مسیر رفت یا برگشت بلیت سپهران قابل تطبیق با قرارداد نیست.')
    }
    return {segment:matches[0]!,isReturn:route.isReturn}
  })
}
const getSepehranPax=(value:unknown):string=>{
  const type=sepehranTicketCode(value)
  if(['AD','ADT','ADL','ADULT'].includes(type))return 'AD'
  if(['CH','CHD','CNN','CHILD'].includes(type))return 'CH'
  if(['IN','INF','INFANT'].includes(type))return 'IN'
  return ''
}
const findSepehranTicketPassenger=(contract:any,row:any):any=>{
  const passengers:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  const nationalCode=sepehranTicketCode(row?.nationalCode)
  const passport=sepehranTicketCode(row?.passportNumber)
  const matches=passengers.filter(p=>nationalCode
    ?sepehranTicketCode(p?.codeMelli||p?.nationalCode)===nationalCode
    :!!passport&&sepehranTicketCode(p?.passportNo||p?.passportNumber)===passport)
  if(matches.length!==1||!getSepehranPax(row?.passengerType)||
     getSepehranPax(matches[0]?.age)!==getSepehranPax(row?.passengerType)){
    throw new Error('هویت یا نوع مسافر پاسخ بلیت سپهران با قرارداد مطابقت ندارد.')
  }
  return matches[0]
}
// در قرارداد جدید PNR نهایی/شماره‌بلیت روی مسافر ثبت شده‌اند.
// قرارداد قدیمی ممکن است همچنان فقط مرجع رزرو داشته باشد؛ ticket-info
// در این حالت برای نمایش خوانده می‌شود و هیچ Issue یا Update ارسال نمی‌شود.
const validateSepehranTicketIdentity=(passenger:any,row:any,route:SepehranTicketRoute,doc:any,reference:string)=>{
  const ticketNo=sepehranTicketText(row?.ticketNumber)
  const pnr=sepehranTicketCode(row?.airlinePnr)
  if(!/^\d+$/.test(ticketNo)||/^0+$/.test(ticketNo)||!pnr){
    throw new Error('شماره‌بلیت یا PNR ایرلاین در پاسخ سپهران موجود نیست.')
  }
  const paired=doc?.isRoundTrip===true
  const directions:('go'|'ret')[]=paired
    ?[route.isReturn?'ret':'go']
    :(['go','ret'] as const).filter(direction=>
      sepehranTicketText(passenger?.[`${direction}TicketNumber`])===ticketNo||
      [reference,pnr].includes(sepehranTicketCode(passenger?.[`${direction}TicketPNR`])))
  // هر بلیت دقیقاً به یک جهت مسافر تعلق دارد؛ حتی در قرارداد ترکیبی.
  if(directions.length!==1){
    throw new Error('جهت بلیت سپهران در اطلاعات مسافر قرارداد مشخص نیست.')
  }
  const direction=directions[0]!
  const savedNo=sepehranTicketText(passenger?.[`${direction}TicketNumber`])
  const savedPnr=sepehranTicketCode(passenger?.[`${direction}TicketPNR`])
  if((savedNo&&savedNo!==ticketNo)||(savedPnr&&![reference,pnr].includes(savedPnr))){
    throw new Error('PNR یا شماره‌بلیت پاسخ سپهران با اطلاعات ثبت‌شده مسافر مطابقت ندارد.')
  }
  // بلیت‌های ثبت‌شده در Issue جدید را نیز با پاسخ زنده تطبیق می‌دهیم.
  const recorded=doc?.issue?.passengerTickets
  if(Array.isArray(recorded)&&recorded.length){
    const matches=recorded.filter((t:any)=>String(t.passengerId)===String(passenger.id)&&t.direction===direction)
    if(matches.length!==1||
       sepehranTicketText(matches[0]?.ticketNumber)!==ticketNo||
       sepehranTicketCode(matches[0]?.airlinePnr)!==pnr){
      throw new Error('بلیت دریافت‌شده سپهران با نتیجه صدور ذخیره‌شده مطابقت ندارد.')
    }
  }
  return {ticketNo,pnr,direction}
}
const getSepehranBaggage=(route:SepehranTicketRoute,doc:any,pax:string):string=>{
  const live=Array.isArray(route.segment.baggages)?route.segment.baggages:[]
  const offer=route.isReturn?doc?.meta?.returnOffer:doc?.meta?.outboundOffer||doc?.meta?.raw
  const savedSegments=Array.isArray(offer?.flightItinerary)
    ?offer.flightItinerary.flatMap((it:any)=>Array.isArray(it?.flightSegments)?it.flightSegments:[])
    :[]
  const savedSegment=savedSegments.find((s:any)=>
    sepehranTicketCode(s?.originAirport)===sepehranTicketCode(route.segment.origin)&&
    sepehranTicketCode(s?.destinationAirport)===sepehranTicketCode(route.segment.destination)&&
    sepehranTicketText(s?.flightNumber)===sepehranTicketText(route.segment.flightNumber))
  const saved=Array.isArray(savedSegment?.baggages)
    ?savedSegment.baggages
    :!route.isReturn&&Array.isArray(doc?.baggages)?doc.baggages:[]
  // بار بزرگسال را برای کودک/نوزاد حدس نمی‌زنیم.
  // اگر پاسخ نوع مسافر را نداشت، فقط بار عمومی صریح همان مسیر در رزرو مجاز است.
  const pick=(items:any[])=>items.filter(b=>getSepehranPax(b?.passengerType)===pax)
  const generic=(items:any[])=>items.filter(b=>!sepehranTicketText(b?.passengerType))
  const alternatives=[pick(live),generic(live),pick(saved),generic(saved)]
  for(const items of alternatives){
    const labels=items.flatMap(b=>{
      const quantity=b?.quantity??b?.weight
      const unit=sepehranTicketCode(b?.unit||b?.type)
      if(quantity==null||quantity===''||!Number.isFinite(Number(quantity))||Number(quantity)<0||!unit)return []
      return [`${Number(quantity)} ${unit==='KG'?'کیلوگرم':['PC','PCS','PIECE','PIECES'].includes(unit)?'قطعه':unit}`]
    })
    if(labels.length)return [...new Set(labels)].join(' + ')
  }
  return '-'
}
const sepehranTicketMoney=(value:unknown):number=>{
  if(value==null||value===''||!Number.isFinite(Number(value))||Number(value)<0){
    throw new Error('مبلغ بلیت سپهران در پاسخ سرویس معتبر نیست.')
  }
  return Number(value)
}
const mapSepehranPrintableTicket=(
  contract:any,flight:any,doc:any,response:any,route:SepehranTicketRoute,row:any,coupon:any,passenger:any,
  identity:{ticketNo:string;pnr:string;direction:'go'|'ret'}
):PrintableTicket=>{
  const segment=route.segment
  const {ticketNo,pnr}=identity
  const pax=getSepehranPax(row.passengerType)
  const origin=sepehranTicketCode(segment.origin)
  const destination=sepehranTicketCode(segment.destination)
  const airlineCode=sepehranTicketCode(segment.airlineCode)
  const departureValue=sepehranTicketText(segment.departureDateTime)
  const arrivalValue=sepehranTicketText(segment.arrivalDateTime)
  if(!airlineCode||!sepehranTicketText(segment.flightNumber)||!departureValue||!arrivalValue){
    throw new Error('زمان یا مشخصات پرواز در پاسخ بلیت سپهران ناقص است.')
  }
  const departure=parseDeparture(departureValue)
  const arrival=parseDeparture(arrivalValue)
  const cancellation=getTicketCancellation(flight,ticketNo)
  const cancellationStatus=sepehranTicketText(cancellation?.status).toLowerCase()
  const statuses=[coupon?.status,coupon?.ticketStatus,coupon?.ticketStatusDescription,coupon?.usedStatus,
    coupon?.segmentStatus,row?.ticketStatus,row?.refundStatus].map(sepehranTicketCode)
  const refunded=statuses.some(s=>['REFUNDED','R','مسترد شده','استرداد شده'].includes(s))
  const providerCancelled=refunded||statuses.some(s=>['CANCELLED','CANCELED','VOIDED','لغو شده','کنسل شده','باطل شده'].includes(s))
  const cancelled=providerCancelled||isTicketCancelled(flight,ticketNo)
  const used=statuses.some(s=>['USED','FLOWN','F','استفاده شده'].includes(s))
  const status=cancelled?(refunded?'REFUNDED':'کنسل شده'):
    used?'USED':statuses.some(s=>['CONFIRMED','ISSUED','OPEN FOR USE','O'].includes(s))
      ?'OPEN FOR USE':sepehranTicketText(coupon?.ticketStatus||row?.ticketStatus)||'نامشخص'
  const firstName=sepehranTicketText(row.firstName||passenger?.fName)
  const lastName=sepehranTicketText(row.lastName||passenger?.lName)
  const genderCode=sepehranTicketCode(row.gender)
  const gender=genderCode==='MALE'?true:genderCode==='FEMALE'?false:
    typeof passenger?.gender==='boolean'?passenger.gender:null
  const totalPrice=sepehranTicketMoney(row.totalPrice)
  const fare=sepehranTicketMoney(row.fare??coupon?.fare)
  const tax=sepehranTicketMoney(row.tax)
  const taxItems:Array<EtrTax>=Array.isArray(row.taxes)?row.taxes.map((item:any)=>({
    TaxAmount:sepehranTicketMoney(item.amount),
    TaxCode:sepehranTicketText(item.code||item.title)
  })):[]
  // اگر فقط مجموع مالیات آمده یا جزئیات کامل نیست، همان مبلغ اعلام‌شده
  // را نمایش می‌دهیم، نه جمع ناقص و نه مبلغ تخصیص‌یافته از قیمت Pair.
  const taxes=taxItems.reduce((sum,t)=>sum+Number(t.TaxAmount),0)===tax?taxItems:
    [{TaxCode:'TOTAL',TaxAmount:tax}]
  return {
    key:`SEPEHRAN-${flight.id}-${segment.refNumber}-${ticketNo}`,
    contractId:Number(contract.id),
    airlineCode,
    airlineName:getAirlineName(airlineCode),
    isCancelled:cancelled,
    cancellationStatus:cancellationStatus||(providerCancelled?'provider-cancelled':''),
    cancellationTitle:cancelled?'این بلیت کنسل شده است':'',
    cancellation,
    passengerFullName:[firstName,lastName].filter(Boolean).join(' ').toUpperCase(),
    passengerFirstName:firstName,
    passengerLastName:lastName,
    passengerType:pax,
    passengerTypeTitle:getPassengerTypeTitle(pax),
    nationalCode:sepehranTicketText(row.nationalCode||passenger?.codeMelli)||'-',
    passportNumber:sepehranTicketText(row.passportNumber),
    nationality:sepehranTicketText(row.nationality||passenger?.nationality)||'-',
    gender,
    genderTitle:gender===true?'آقا':gender===false?'خانم':'-',
    ticketNo,pnr,
    flightNo:sepehranTicketText(segment.flightNumber),
    flightClass:sepehranTicketText(segment.classCode||coupon?.classCode),
    journeyType:'Domestic',
    origin,originName:getCityName(origin),originAirportName:getAirportName(origin),
    destination,destinationName:getCityName(destination),destinationAirportName:getAirportName(destination),
    departure:departureValue,departureDate:departure.date,departureTime:departure.time,departurePersianDate:departure.persianDate,
    baggageAllowance:getSepehranBaggage(route,doc,pax),
    totalPrice,fare,commission:0,taxes,status,
    // کامپوننت PDF ساعت ورود و نوع هواپیما را از ticket.flight می‌خواند.
    // برای هر کارت، مشخصات همان segment را بساز؛ اصل قرارداد تغییر نمی‌کند.
    flight:{...flight,pnr,origin,destination,flightNumber:segment.flightNumber,
      airlineIataCode:airlineCode,flightClass:segment.classCode,
      depDate:departure.date,depTime:departure.time,arrDate:arrival.date,arrTime:arrival.time,
      airplaneType:sepehranTicketText(segment.aircraftType|| (route.isReturn?doc?.returnAircraftTypeName:flight?.airplaneType))},
    passenger,
    etr:{...row,reference:response.reference,currency:response.currency,segment,coupon,
      currentPenalty:segment.currentPenalty??null,
      refundRules:Array.isArray(response.refundRules)?response.refundRules.filter((r:any)=>r?.refNumber===segment.refNumber):[]}
  }
}
const fetchSepehranPrintableTickets=async(contract:any,flight:any):Promise<PrintableTicket[]>=>{
  const doc:any=getFlightDocument(flight)
  const reference=getSepehranReference(flight)
  const response=await fetchSepehranTicketInfo(reference)
  const routes=getSepehranTicketRoutes(flight,doc,response.flights)
  const pnrs=new Set<string>((Array.isArray(response.airlinePnrs)?response.airlinePnrs:[]).map(sepehranTicketCode).filter(Boolean))
  const contractPassengers:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  if(!contractPassengers.length||!pnrs.size){
    throw new Error('مسافران قرارداد یا PNR ایرلاین سپهران موجود نیست.')
  }
  const airportCodes=[...new Set<string>(routes.flatMap(r=>[r.segment.origin,r.segment.destination]).filter(Boolean))]
  // نام فرودگاه و ایرلاین صرفاً برای نمایش است؛ خطای بارگیری نام‌ها
  // نباید بلیت صادرشده و داده معتبر سرویس را از دسترس خارج کند.
  await Promise.allSettled([
    Promise.resolve().then(()=>flightStore.loadBasicAirlines?.()),
    ...airportCodes.map(code=>Promise.resolve().then(()=>flightStore.loadAirportByCode?.(code)))
  ])
  const entries:{route:SepehranTicketRoute;passenger:any;ticket:PrintableTicket}[]=[]
  const seen=new Set<string>()
  const seenTicketNumbers=new Set<string>()
  for(const row of response.passengers){
    // نمونه رسمی یک coupon به ازای هر ticketNumber/مسافر/مسیر دارد.
    // برای جلوگیری از تکرار مبلغ تجمیعی، ساختار چند coupon بدون
    // قیمت تفکیکی را به صورت حدسی به چند کارت تبدیل نمی‌کنیم.
    if(!Array.isArray(row?.coupons)||row.coupons.length!==1){
      throw new Error('تطبیق شماره‌بلیت سپهران با یک مسیر مشخص امکان‌پذیر نیست.')
    }
    const coupon=row.coupons[0]
    const route=routes.find(item=>sepehranTicketText(item.segment.refNumber)===sepehranTicketText(coupon?.flightSegmentRef))
    if(!route||!pnrs.has(sepehranTicketCode(row.airlinePnr))||
       sepehranTicketCode(coupon.origin)!==sepehranTicketCode(route.segment.origin)||
       sepehranTicketCode(coupon.destination)!==sepehranTicketCode(route.segment.destination)||
       sepehranTicketText(coupon.flightNumber)!==sepehranTicketText(route.segment.flightNumber)){
      throw new Error('مسیر یا PNR بلیت در پاسخ سپهران معتبر نیست.')
    }
    const passenger=findSepehranTicketPassenger(contract,row)
    const identity=validateSepehranTicketIdentity(passenger,row,route,doc,reference)
    const key=`${passenger.id}:${route.segment.refNumber}`
    if(seen.has(key)||seenTicketNumbers.has(identity.ticketNo)){
      throw new Error('بلیت تکراری در پاسخ سپهران وجود دارد.')
    }
    seen.add(key)
    seenTicketNumbers.add(identity.ticketNo)
    entries.push({route,passenger,ticket:mapSepehranPrintableTicket(contract,flight,doc,response,route,row,coupon,passenger,identity)})
  }
  if(entries.length!==routes.length*contractPassengers.length){
    throw new Error('اطلاعات تمام بلیت‌های مسافران و مسیرهای سپهران دریافت نشد.')
  }
  // خروجی به ترتیب رفت و برگشت و سپس ترتیب مسافران قرارداد است،
  // نه ترتیب تصادفی آرایه passengers سرویس.
  entries.sort((a,b)=>routes.indexOf(a.route)-routes.indexOf(b.route)||
    contractPassengers.indexOf(a.passenger)-contractPassengers.indexOf(b.passenger))
  return entries.map(item=>item.ticket)
}

// ایرتور: یک کارت چاپ برای هر کوپن؛ شماره بلیت و PNR واقعی برای هر دو جهت مشترک است.
const airtourPax=(value:unknown):string=>{
  const code=sepehranTicketCode(value)
  return ({'1':'AD','2':'CH','3':'IN'} as Record<string,string>)[code]||getSepehranPax(value)
}
const airtourTicketError=(message:string)=>new Error('ایرتور: '+message)
const getAirtourPnr=(flight:any):string=>{
  const doc:any=getFlightDocument(flight)
  const pnrs=[flight?.pnr,doc?.pnr,doc?.issue?.airtour?.pnr,doc?.issue?.pnr,
    doc?.reserveResponse?.reserveInfos?.[0]?.pnr].map(sepehranTicketCode).filter(Boolean)
  if(!pnrs.length||pnrs.some(p=>p!==pnrs[0]))throw airtourTicketError('کد رزرو معتبر یا یکسان در قرارداد موجود نیست.')
  return pnrs[0]!
}
const fetchAirtourTicketInfo=async(pnr:string)=>{
  let response:any=await $fetch<any>('https://api.ahuan.ir/api/AirTour/ticket-info',{
    method:'POST',body:{pnr}
  })
  if(typeof response==='string')response=JSON.parse(response)
  response=response?.data??response
  if(typeof response==='string')response=JSON.parse(response)
  if(response?.success!==true)throw airtourTicketError(response?.message||'دریافت اطلاعات بلیت ناموفق بود.')
  if(sepehranTicketCode(response.pnr)!==pnr||sepehranTicketCode(response.currency)!=='IRR')
    throw airtourTicketError('PNR یا واحد پول پاسخ با قرارداد مطابقت ندارد.')
  if(!Array.isArray(response.flights)||!response.flights.length||!Array.isArray(response.passengers)||!response.passengers.length)
    throw airtourTicketError('اطلاعات پرواز یا مسافران ناقص است.')
  return response
}
const airtourNumber=(value:unknown)=>sepehranTicketCode(value).replace(/^0+(?=\d)/,'')
const airtourDate=(value:unknown)=>sepehranTicketText(value).replace(' ','T').slice(0,16)
const airtourRouteMatches=(row:any,segment:any)=>{
  const no=airtourNumber(row?.flightNumber)
  const date=airtourDate(row?.departureDateTime||row?.departure)
  const airline=sepehranTicketCode(row?.airlineCode||row?.airline)
  return sepehranTicketCode(row?.origin)===sepehranTicketCode(segment?.origin)&&
    sepehranTicketCode(row?.destination)===sepehranTicketCode(segment?.destination)&&
    !!no&&no===airtourNumber(segment?.flightNumber)&&
    (!date||date===airtourDate(segment?.departureDateTime))&&
    (!airline||airline===sepehranTicketCode(segment?.airlineCode))
}
const getAirtourRoutes=(flight:any,doc:any,flights:any[])=>{
  const saved=doc?.searchOffer?.flights
  const expected:any[]=Array.isArray(saved)&&saved.length
    ?[...saved].sort((a,b)=>Number(a.directionIndex??0)-Number(b.directionIndex??0))
    :[{origin:flight.origin||doc?.origin,destination:flight.destination||doc?.destination,
        flightNumber:flight.flightNumber||doc?.flightNumber,
        departureDateTime:doc?.departure|| (flight.depDate&&flight.depTime?String(flight.depDate).slice(0,10)+'T'+flight.depTime:'')},
      ...(doc?.isRoundTrip===true?[{origin:doc.returnOrigin,destination:doc.returnDestination,
        flightNumber:doc.returnFlightNumber,departureDateTime:doc.returnDeparture}]:[])]
  const refs=flights.map(f=>sepehranTicketText(f?.refNumber))
  if(expected.length>2||expected.length!==flights.length||
     (doc?.isRoundTrip===true&&expected.length!==2)||refs.some(r=>!r)||new Set(refs).size!==refs.length)
    throw airtourTicketError('مسیرهای پاسخ با مسیرهای ثبت‌شده در قرارداد مطابقت ندارند.')
  const routes=expected.map((saved,index)=>{
    const matches=flights.filter(segment=>airtourRouteMatches(saved,segment))
    if(matches.length!==1)throw airtourTicketError('مسیر بلیت قابل تطبیق با قرارداد نیست.')
    return {segment:matches[0],saved,isReturn:index===1}
  })
  if(new Set(routes.map(r=>r.segment.refNumber)).size!==routes.length)
    throw airtourTicketError('مسیر تکراری در پاسخ دریافت شد.')
  return routes
}
const airtourBaggage=(segment:any,saved:any,pax:string):string=>{
  const items=(source:any)=>Array.isArray(source?.baggages)?source.baggages:[]
  for(const list of [items(segment),items(saved)]){
    const specific=list.filter((b:any)=>airtourPax(b?.passengerType)===pax)
    const generic=list.filter((b:any)=>!sepehranTicketText(b?.passengerType))
    for(const rows of [specific,generic]){
      const labels=rows.flatMap((b:any)=>{
        const q=b?.quantity??b?.weight
        const unit=sepehranTicketCode(b?.unit||b?.type)
        if(q==null||q===''||!Number.isFinite(Number(q))||Number(q)<0||!unit)return []
        return [Number(q)+' '+(unit==='KG'?'کیلوگرم':['PC','PCS','PIECE','PIECES'].includes(unit)?'قطعه':unit)]
      })
      if(labels.length)return [...new Set(labels)].join(' + ')
    }
  }
  return '-'
}
const airtourMoney=(value:unknown):number=>{
  if(value==null||value===''||!Number.isFinite(Number(value))||Number(value)<0)
    throw airtourTicketError('مبلغ بلیت معتبر نیست.')
  return Number(value)
}
const airtourStatus=(...values:unknown[]):string=>{
  const codes=values.map(v=>sepehranTicketCode(v).replace(/[\s_-]/g,''))
  if(codes.includes('REFUNDED'))return 'REFUNDED'
  if(codes.some(c=>['CANCELLED','CANCELED','VOIDED'].includes(c)))return 'CANCELLED'
  if(codes.some(c=>['USED','FLOWN'].includes(c)))return 'USED'
  if(codes.some(c=>['OPENFORUSE','TICKETED','AVAILABLE','CONFIRMED'].includes(c)))return 'OPEN FOR USE'
  return sepehranTicketText(values.find(v=>!!sepehranTicketText(v)))||'نامشخص'
}
const fetchAirtourPrintableTickets=async(contract:any,flight:any):Promise<PrintableTicket[]>=>{
  const doc:any=getFlightDocument(flight)
  const pnr=getAirtourPnr(flight)
  const response=await fetchAirtourTicketInfo(pnr)
  const routes=getAirtourRoutes(flight,doc,response.flights)
  const paired=routes.length===2
  const people:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  if(!people.length||response.passengers.length!==people.length)
    throw airtourTicketError('تعداد مسافران پاسخ با قرارداد مطابقت ندارد.')
  const seen=new Set<string>(),seenTickets=new Set<string>()
  const codes=[...new Set<string>(routes.flatMap(r=>[r.segment.origin,r.segment.destination]).filter(Boolean))]
  await Promise.allSettled([
    Promise.resolve().then(()=>flightStore.loadBasicAirlines?.()),
    ...codes.map(code=>Promise.resolve().then(()=>flightStore.loadAirportByCode?.(code)))
  ])
  const entries=response.passengers.map((row:any)=>{
    const nationalCode=sepehranTicketCode(row?.nationalCode)
    const passport=sepehranTicketCode(row?.passportNumber)
    const pax=airtourPax(row?.passengerType)
    const matches=people.filter(p=>nationalCode?sepehranTicketCode(p?.codeMelli||p?.nationalCode)===nationalCode:
      !!passport&&sepehranTicketCode(p?.passportNo||p?.passportNumber)===passport)
    if(matches.length!==1||!pax||airtourPax(matches[0]?.age)!==pax)
      throw airtourTicketError('هویت یا نوع مسافر با قرارداد مطابقت ندارد.')
    const passenger=matches[0]
    const ticketNo=sepehranTicketText(row.ticketNumber)
    if(!/^\d+$/.test(ticketNo)||/^0+$/.test(ticketNo)||seenTickets.has(ticketNo)||seen.has(String(passenger.id)))
      throw airtourTicketError('شماره بلیت یا مسافر تکراری/نامعتبر است.')
    seen.add(String(passenger.id));seenTickets.add(ticketNo)
    const directions:('go'|'ret')[]=paired?['go','ret']:
      (['go','ret'] as const).filter(d=>sepehranTicketCode(passenger[d+'TicketPNR'])===pnr||
        sepehranTicketText(passenger[d+'TicketNumber'])===ticketNo)
    if(directions.length!==(paired?2:1))throw airtourTicketError('جهت بلیت در قرارداد مشخص نیست.')
    for(const d of directions){
      const savedNo=sepehranTicketText(passenger[d+'TicketNumber'])
      const savedPnr=sepehranTicketCode(passenger[d+'TicketPNR'])
      if(savedNo&&savedNo!==ticketNo||savedPnr&&savedPnr!==pnr)
        throw airtourTicketError('PNR یا شماره بلیت با اطلاعات مسافر قرارداد متفاوت است.')
    }
    const issued=doc?.issue?.airtour?.passengerTickets
    if(Array.isArray(issued)&&issued.length){
      const recorded=issued.filter((t:any)=>String(t.passengerId)===String(passenger.id))
      if(recorded.length!==1||sepehranTicketText(recorded[0]?.ticketNumber)!==ticketNo)
        throw airtourTicketError('شماره بلیت با نتیجه صدور ذخیره‌شده مطابقت ندارد.')
    }
    if(!Array.isArray(row.coupons)||row.coupons.length!==routes.length)
      throw airtourTicketError('کوپن‌های بلیت برای همه مسیرها کامل نیست.')
    const segments=routes.map(({segment,saved,isReturn})=>{
      const coupons=row.coupons.filter((c:any)=>sepehranTicketText(c.flightSegmentRef)===sepehranTicketText(segment.refNumber)&&airtourRouteMatches(c,segment))
      if(coupons.length!==1)throw airtourTicketError('کوپن بلیت با پرواز مطابقت ندارد.')
      const coupon=coupons[0]
      const departure=parseDeparture(segment.departureDateTime),arrival=parseDeparture(segment.arrivalDateTime)
      const origin=sepehranTicketCode(segment.origin),destination=sepehranTicketCode(segment.destination)
      const airlineCode=sepehranTicketCode(segment.airlineCode)
      if(!airlineCode||departure.date==='-'||arrival.date==='-')throw airtourTicketError('اطلاعات مسیر ناقص است.')
      const ctx=refundContext(segment,[segment.refNumber,saved?.refNumber,saved?.rph])
      const live=firstRefundRules(readProviderRefundFields(segment,ctx,true,response.currency),
        readProviderRefundFields(response,ctx,!paired,response.currency))
      const stored=live.length?[]:firstRefundRules(readProviderRefundFields(saved,ctx,true,doc?.currency||response.currency),
        getSavedPrintableRefundRules({ ...segment,flightNo:segment.flightNumber,departure:segment.departureDateTime,
          flight,etr:{segment}},contract))
      return {
        refNumber:sepehranTicketText(segment.refNumber),directionTitle:isReturn?'برگشت':paired?'رفت':directions[0]==='ret'?'برگشت':'رفت',
        airlineCode,flightNo:sepehranTicketText(segment.flightNumber),flightClass:sepehranTicketText(segment.classCode),
        origin,originName:getCityName(origin),originAirportName:getAirportName(origin),
        destination,destinationName:getCityName(destination),destinationAirportName:getAirportName(destination),
        departure:sepehranTicketText(segment.departureDateTime),departureDate:departure.date,
        departureTime:departure.time,departurePersianDate:departure.persianDate,
        arrivalDate:arrival.date,arrivalTime:arrival.time,arrivalPersianDate:arrival.persianDate,
        aircraftType:sepehranTicketText(saved?.aircraftType||segment.aircraftType||(!isReturn?flight.airplaneType:doc?.returnAircraftTypeName)),
        baggageAllowance:airtourBaggage(segment,saved,pax),
        // در Pair، وضعیت همان کوپن ملاک است، نه وضعیت تجمیعی مسافر.
        status:airtourStatus(coupon.status,coupon.usedStatus,coupon.segmentStatus,coupon.ticketStatus,
          ...(!paired?[row.ticketStatus,row.refundStatus]:[])),
        coupon,rawSegment:segment,
        refundRules:live.length?live:stored,refundRulesSource:live.length?'live' as const:stored.length?'saved' as const:undefined
      }
    })
    const totalPrice=airtourMoney(row.totalPrice),fare=airtourMoney(row.fare),tax=airtourMoney(row.tax)
    if(totalPrice!==fare+tax)throw airtourTicketError('مبلغ کل مسافر با نرخ و مالیات مطابقت ندارد.')
    const taxItems:EtrTax[]=Array.isArray(row.taxes)?row.taxes.map((t:any)=>({TaxAmount:airtourMoney(t.amount),TaxCode:sepehranTicketText(t.code||t.title)})):[]
    const taxes=taxItems.reduce((sum,t)=>sum+Number(t.TaxAmount),0)===tax?taxItems:[{TaxCode:'TOTAL',TaxAmount:tax}]
    const firstName=sepehranTicketText(row.firstName||passenger.fName),lastName=sepehranTicketText(row.lastName||passenger.lName)
    const genderCode=sepehranTicketCode(row.gender)
    const gender=genderCode==='MALE'?true:genderCode==='FEMALE'?false:typeof passenger.gender==='boolean'?passenger.gender:null
    // پاسخ ticket-info ایرتور نرخ مسیرها را تفکیک نمی‌کند.
    // نرخ کل رفت‌وبرگشت روی کارت رفت درج می‌شود؛ برگشت بدون نرخ تفکیکی است.
    return segments.map((segment,index)=>{
      const {coupon,rawSegment,...routeInfo}=segment
      const includedInOutbound=paired&&index===1
      const cancellation=!paired?getTicketCancellation(flight,ticketNo):null
      const cancelled=['REFUNDED','CANCELLED'].includes(segment.status)||(!paired&&isTicketCancelled(flight,ticketNo))
      const status=cancelled?(segment.status==='REFUNDED'?'REFUNDED':'CANCELLED'):segment.status
      const ticket:PrintableTicket={
        ...routeInfo,key:`AIRTOUR-${pnr}-${ticketNo}-${segment.refNumber}`,contractId:Number(contract.id),
        airlineName:getAirlineName(segment.airlineCode),pnr,ticketNo,
        isCancelled:cancelled,cancellationStatus:sepehranTicketText(cancellation?.status).toLowerCase()||(cancelled?'provider-cancelled':''),
        cancellationTitle:cancelled?'این مسیر کنسل شده است':'',cancellation,
        passengerFullName:[firstName,lastName].filter(Boolean).join(' ').toUpperCase(),
        passengerFirstName:firstName,passengerLastName:lastName,passengerType:pax,passengerTypeTitle:getPassengerTypeTitle(pax),
        nationalCode:sepehranTicketText(row.nationalCode||passenger.codeMelli)||'-',passportNumber:sepehranTicketText(row.passportNumber),
        nationality:sepehranTicketText(row.nationality||passenger.nationality)||'-',gender,genderTitle:gender===true?'آقا':gender===false?'خانم':'-',
        journeyType:'Domestic',status,
        // صفر داخلی برای جلوگیری از جمع دوباره است، نه قیمت رایگان.
        // کامپوننت در برگشت به جای صفر، درج مبلغ روی کارت رفت را نشان می‌دهد.
        priceScope:paired?(includedInOutbound?'included-in-outbound':'round-trip'):undefined,
        totalPrice:includedInOutbound?0:totalPrice,fare:includedInOutbound?0:fare,commission:0,
        taxes:includedInOutbound?[]:taxes,
        flight:{...flight,pnr,origin:segment.origin,destination:segment.destination,flightNumber:segment.flightNo,airlineIataCode:segment.airlineCode,
          flightClass:segment.flightClass,depDate:segment.departureDate,depTime:segment.departureTime,arrDate:segment.arrivalDate,arrTime:segment.arrivalTime,airplaneType:segment.aircraftType},
        passenger,etr:{...row,pnr,currency:response.currency,segment:rawSegment,coupon}
      }
      return {passenger,routeIndex:index,ticket}
    })
  }).flat()
  if(entries.reduce((sum:number,e:any)=>sum+e.ticket.totalPrice,0)!==airtourMoney(response.totalPrice))
    throw airtourTicketError('مجموع مبلغ بلیت‌ها با مبلغ کل پاسخ مطابقت ندارد.')
  // همه کارت‌های رفت، سپس همه کارت‌های برگشت، به ترتیب مسافران قرارداد.
  return entries.sort((a:any,b:any)=>a.routeIndex-b.routeIndex||people.indexOf(a.passenger)-people.indexOf(b.passenger)).map((e:any)=>e.ticket)
}


const fetchFlightPrintableTickets=async(

  contract:any,

  flight:any

):Promise<PrintableTicket[]>=>{

  const supplier=

    getFlightSupplier(flight)

  switch(supplier){

    case 'NIRA':

      return await fetchNiraPrintableTickets(

        contract,

        flight

      )

    case 'SEPEHRAN':
      return await fetchSepehranPrintableTickets(contract,flight)

    case 'AIRTOUR':
      return await fetchAirtourPrintableTickets(contract,flight)

    case 'MAHAN':

      return await fetchMahanPrintableTickets(

        contract,

        flight

      )

    case 'PARTO':

    case 'PARTOAIR':

    case 'PARO':

      return await fetchPartoPrintableTickets(

        contract,

        flight

      )

    default:

      throw new Error(

        `دریافت اطلاعات بلیت برای تامین‌کننده ${supplier||'نامشخص'} پیاده‌سازی نشده است.`

      )

  }

}
// Convert modern CSS OKLCH/OKLAB colors to RGB in the html2canvas clone only.
// The visible page and its Tailwind styles remain unchanged.
const normalizePdfCanvasColors = (doc: Document) => {
  const convert = (input: string): string => input.replace(/oklch\([^()]*\)|oklab\([^()]*\)/gi, (token) => {
    const isLch = token.toLowerCase().startsWith('oklch(')
    const body = token.slice(token.indexOf('(') + 1, -1).replace(/,/g, ' ').trim()
    const [channels, alphaText] = body.split('\/').map(v => v.trim())
    const values = channels.split(/\s+/).filter(Boolean)
    if (values.length < 3 || values.some(v => v === 'none')) return token
    const L = parseFloat(values[0]) / (values[0].endsWith('%') ? 100 : 1)
    let a: number, b: number
    if (isLch) {
      const C = parseFloat(values[1]) / (values[1].endsWith('%') ? 100 : 1)
      const hue = parseFloat(values[2]) * (values[2].endsWith('turn') ? 2 * Math.PI : values[2].endsWith('rad') ? 1 : values[2].endsWith('grad') ? Math.PI / 200 : Math.PI / 180)
      a = C * Math.cos(hue); b = C * Math.sin(hue)
    } else {
      a = parseFloat(values[1]) / (values[1].endsWith('%') ? 100 : 1)
      b = parseFloat(values[2]) / (values[2].endsWith('%') ? 100 : 1)
    }
    if (![L, a, b].every(Number.isFinite)) return token
    const l = (L + 0.3963377774*a + 0.2158037573*b)**3
    const m = (L - 0.1055613458*a - 0.0638541728*b)**3
    const ss = (L - 0.0894841775*a - 1.291485548*b)**3
    const gamma = (v: number) => Math.round(Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92*v : 1.055*Math.pow(Math.max(v, 0), 1/2.4)-0.055))*255)
    const r = gamma(4.0767416621*l - 3.3077115913*m + 0.2309699292*ss)
    const g = gamma(-1.2684380046*l + 2.6097574011*m - 0.3413193965*ss)
    const blue = gamma(-0.0041960863*l - 0.7034186147*m + 1.707614701*ss)
    let alpha = alphaText ? parseFloat(alphaText) : 1
    if (alphaText?.endsWith('%')) alpha /= 100
    return `rgba(${r}, ${g}, ${blue}, ${Number.isFinite(alpha) ? Math.max(0, Math.min(1, alpha)) : 1})`
  })

  const win = doc.defaultView
  if (!win) return
  const colorProps = ['color','background-color','border-top-color','border-right-color','border-bottom-color','border-left-color','outline-color','text-decoration-color','column-rule-color','fill','stroke','caret-color','box-shadow','text-shadow','background-image','border-image-source']
  const nodes = [doc.documentElement, ...Array.from(doc.querySelectorAll('*'))]
  const pseudoRules: string[] = []
  let index = 0
  for (const node of nodes) {
    if (node.nodeType !== 1) continue
    const element = node as HTMLElement
    const computed = win.getComputedStyle(element)
    for (const prop of colorProps) {
      const original = computed.getPropertyValue(prop)
      if (/oklch\(|oklab\(/i.test(original)) element.style.setProperty(prop, convert(original), 'important')
    }
    for (const pseudo of ['::before', '::after']) {
      const style = win.getComputedStyle(element, pseudo)
      if (!style || style.content === 'none') continue
      const overrides = colorProps.map(prop => {
        const value = style.getPropertyValue(prop)
        return /oklch\(|oklab\(/i.test(value) ? `${prop}:${convert(value)} !important;` : ''
      }).filter(Boolean)
      if (!overrides.length) continue
      const id = `pdf-color-${index++}`
      element.setAttribute('data-pdf-color', id)
      pseudoRules.push(`[data-pdf-color="${id}"]${pseudo}{${overrides.join('')}}`)
    }
  }
  if (pseudoRules.length) {
    const sheet = doc.createElement('style')
    sheet.textContent = pseudoRules.join('\n')
    doc.head.appendChild(sheet)
  }
}

const downloadHotelVoucherPdf = async () => {

  if(typeof window === 'undefined'){
    return
  }

  const element =
    document.querySelector(
      '#ticket-print-area .hotel-voucher'
    ) as HTMLElement | null

  if(!element){

    toast.error(
      'واچر هتل برای دانلود پیدا نشد.'
    )

    return
  }
if (isDownloadingPdf.value) return

isDownloadingPdf.value = true
  try{

    const [
      { default:html2canvas },
      { jsPDF }
    ] =
      await Promise.all([
        import('html2canvas'),
        import('jspdf')
      ])

    element.classList.add(
      'pdf-exporting'
    )

    await nextTick()

    if(document.fonts?.ready){
      await document.fonts.ready
    }

    const canvas =
      await html2canvas(
        element,
        {
          scale:3,

          useCORS:true,

          backgroundColor:'#ffffff',

          logging:false,

          width:794,
          height:1123,

          windowWidth:1200,
          windowHeight:1400,

          onclone:(clonedDocument:Document)=>{
            normalizePdfCanvasColors(clonedDocument)
            const clonedPrintArea =
  clonedDocument.getElementById('ticket-print-area')

if (clonedPrintArea) {
  clonedPrintArea.style.setProperty(
    'position', 'absolute', 'important'
  )
  clonedPrintArea.style.setProperty(
    'left', '0px', 'important'
  )
  clonedPrintArea.style.setProperty(
    'top', '0px', 'important'
  )
  clonedPrintArea.style.setProperty(
    'z-index', 'auto', 'important'
  )
}
            const clonedVoucher =
              clonedDocument.querySelector(
                '#ticket-print-area .hotel-voucher'
              ) as HTMLElement | null

            const scaleLayer =
              clonedVoucher?.closest(
                '.voucher-scale-layer'
              ) as HTMLElement | null

            const shell =
              clonedVoucher?.closest(
                '.voucher-responsive-shell'
              ) as HTMLElement | null


            /*
             * Responsive Scale را برای PDF کاملاً حذف کن
             */
            if(shell){

              shell.style.width =
                '794px'

              shell.style.height =
                '1123px'

              shell.style.maxWidth =
                'none'

              shell.style.overflow =
                'visible'
            }


            if(scaleLayer){

              scaleLayer.style.position =
                'static'

              scaleLayer.style.width =
                '794px'

              scaleLayer.style.height =
                '1123px'

              scaleLayer.style.margin =
                '0'

              scaleLayer.style.left =
                'auto'

              scaleLayer.style.top =
                'auto'

              scaleLayer.style.transform =
                'none'
            }


            if(clonedVoucher){

              clonedVoucher.classList.add(
                'pdf-exporting'
              )

              clonedVoucher.style.width =
                '794px'

              clonedVoucher.style.height =
                '1123px'

              clonedVoucher.style.maxWidth =
                'none'

              clonedVoucher.style.margin =
                '0'

              clonedVoucher.style.transform =
                'none'
            }
          }
        }
      )


    const pdf =
      new jsPDF({
        orientation:'portrait',
        unit:'mm',
        format:'a4',
        compress:true
      })


    const imageData =
      canvas.toDataURL(
        'image/png'
      )


    /*
     * 794 × 1123 دقیقاً نسبت A4 دارد
     */
    pdf.addImage(
      imageData,
      'PNG',
      0,
      0,
      210,
      297,
      undefined,
      'FAST'
    )


    const contractId =
      Number(
        contractData.value?.id || 0
      )


    pdf.save(
      `hotel-voucher-${
        contractId || 'ahuan'
      }.pdf`
    )

  }
  catch(error:any){

    console.error(
      'Hotel voucher PDF error:',
      error
    )

    toast.error(
      'دانلود PDF واچر با خطا مواجه شد.'
    )

  }
 finally {
  element.classList.remove('pdf-exporting')

  isDownloadingPdf.value = false
}
}
const processContractTickets=async(

  contract:any

)=>{

  const flights=

    Array.isArray(

      contract?.contractFlights

    )

      ?contract.contractFlights

      :[]

  if(!flights.length){

    throw new Error(

      'هیچ پروازی داخل قرارداد وجود ندارد.'

    )

  }

  const processedPartoPnrs=

    new Set<string>()
  const processedSepehranReferences=new Set<string>()
  const processedAirtourPnrs=new Set<string>()

  const requests:

    Promise<PrintableTicket[]>[]=[]

  for(const flight of flights){

    const supplier=

      getFlightSupplier(flight)

    if(supplier==='AIRTOUR'){
      try{
        const pnr=getAirtourPnr(flight)
        if(processedAirtourPnrs.has(pnr))continue
        processedAirtourPnrs.add(pnr)
      }catch(error){
        requests.push(Promise.reject(error))
        continue
      }
    }

    if(supplier==='SEPEHRAN'){
      try{
        const reference=getSepehranReference(flight)
        if(processedSepehranReferences.has(reference))continue
        processedSepehranReferences.add(reference)
      }catch(error){
        // خطای مرجع سپهران مانع نمایش بلیت سایر Providerها نمی‌شود.
        requests.push(Promise.reject(error))
        continue
      }
    }

    if(

      supplier==='PARTO'||

      supplier==='PARTOAIR'||

      supplier==='PARO'

    ){

      const pnr=String(

        flight?.pnr||''

      )

        .trim()

        .toUpperCase()

      if(

        pnr&&

        processedPartoPnrs.has(pnr)

      ){

        continue

      }

      if(pnr){

        processedPartoPnrs.add(pnr)

      }

    }

    requests.push(

      fetchFlightPrintableTickets(

        contract,

        flight

      )

    )

  }

  const results=

    await Promise.allSettled(

      requests

    )

  const successfulTickets=

    results

      .filter(

        (

          result

        ):result is PromiseFulfilledResult<PrintableTicket[]>=>

          result.status==='fulfilled'

      )

      .flatMap(

        result=>result.value

      )
      .map(ticket=>{
        try {
          return getFlightSupplier(ticket.flight)==='AIRTOUR'?ticket:attachPrintableRefundRules(ticket,contract)
        } catch {
          // اختلال در داده قوانین نباید مانع نمایش بلیت صادرشده شود.
          return {...ticket,refundRules:[],refundRulesSource:undefined}
        }
      })

  const failedResults=

    results.filter(

      result=>

        result.status==='rejected'

    ) as PromiseRejectedResult[]

  // console.log(

  //   'Successful printable tickets:',

  //   successfulTickets

  // )

  console.error(

    'Failed ticket provider requests:',

    failedResults

  )

  if(!successfulTickets.length){

    throw new Error(

      failedResults[0]?.reason?.message||

      'دریافت اطلاعات تمام بلیت‌ها ناموفق بود.'

    )

  }

  // در خرید ترکیبی سپهران، ترتیب نمایش از زمان واقعی پروازها
  // مشخص می‌شود؛ ترتیب پردازش یا سرعت پاسخ Provider فرقی ندارد.
  const mixedProviders=new Set(flights.map((f:any)=>getFlightSupplier(f))).size>1&&
    flights.some((f:any)=>['SEPEHRAN','AIRTOUR'].includes(getFlightSupplier(f)))
  const namedTickets=await attachPrintableAirportNames(successfulTickets,contract)
  tickets.value=mixedProviders
    ?[...namedTickets].sort((a,b)=>{
      const first=Date.parse(a.departure.replace(' ','T'))
      const second=Date.parse(b.departure.replace(' ','T'))
      return Number.isFinite(first)&&Number.isFinite(second)?first-second:0
    })
    :namedTickets

  if(failedResults.length){

    toast.warning(

      'اطلاعات برخی بلیت‌ها دریافت نشد، اما بلیت‌های موجود نمایش داده شدند.'

    )

  }else{

    toast.success(

      'اطلاعات بلیت‌ها با موفقیت دریافت شد.'

    )

  }

}

const partoSessionCookie=

  useCookie<string|null>(

    'parto_session_id'

  )

// const printTicketsInternal = async () => {

//   if (typeof window === 'undefined') return

//   const printArea =

//     document.getElementById('ticket-print-area')

//   if (!printArea) {

//     throw new Error('بخش بلیت برای چاپ پیدا نشد.')

//   }

//   const iframe =

//     document.createElement('iframe')

//   iframe.style.position = 'fixed'

//   iframe.style.width = '0'

//   iframe.style.height = '0'

//   iframe.style.border = '0'

//   iframe.style.right = '0'

//   iframe.style.bottom = '0'

//   document.body.appendChild(iframe)

//   const iframeDocument =

//     iframe.contentDocument ||

//     iframe.contentWindow?.document

//   if (!iframeDocument) {

//     iframe.remove()

//     throw new Error('امکان ساخت صفحه چاپ وجود ندارد.')

//   }

//   const styles = Array.from(

//     document.querySelectorAll(

//       'style,link[rel="stylesheet"]'

//     )

//   )

//     .map((element) =>

//       element.outerHTML

//     )

//     .join('\n')

//   iframeDocument.open()

//   iframeDocument.write(`

//     <!DOCTYPE html>

//     <html lang="fa" dir="rtl">

//       <head>

//         <meta charset="UTF-8" />

//         ${styles}

//         <style>

//           @page {

//             size: A4 landscape;

//             margin: 7mm;

//           }

//           html,

//           body {

//             margin: 0 !important;

//             padding: 0 !important;

//             background: #fff !important;

//           }

//           body {

//             width: 100%;

//           }

//           *,

//           *::before,

//           *::after {

//             box-sizing: border-box !important;

//             -webkit-print-color-adjust: exact !important;

//             print-color-adjust: exact !important;

//           }

//           .ticket-list {

//             display: block !important;

//             width: 100% !important;

//             margin: 0 !important;

//             padding: 0 !important;

//           }

//           .ticket-sheet {

//             display: block !important;

//             width: 100% !important;

//             height: 190mm !important;

//             margin: 0 !important;

//             padding: 0 !important;

//             overflow: hidden !important;

//             break-inside: avoid !important;

//             page-break-inside: avoid !important;

//             break-after: page !important;

//             page-break-after: always !important;

//           }

//           .ticket-sheet:last-child {

//             break-after: auto !important;

//             page-break-after: auto !important;

//           }

//           .ticket-page {

//             width: 100% !important;

//             margin: 0 !important;

//             min-height: 0 !important;

//             border-radius: 0 !important;

//             box-shadow: none !important;

//             transform: scale(.82);

//             transform-origin: top center;

//           }

//         </style>

//       </head>

//       <body>

//         ${printArea.innerHTML}

//       </body>

//     </html>

//   `)

//   iframeDocument.close()

//   const printWindow =

//     iframe.contentWindow

//   if (!printWindow) {

//     iframe.remove()

//     throw new Error('پنجره چاپ در دسترس نیست.')

//   }

//   const images =

//     Array.from(

//       iframeDocument.images

//     )

//   await Promise.all(

//     images.map(

//       (image) =>

//         new Promise<void>(

//           (resolve) => {

//             if (image.complete) {

//               resolve()

//               return

//             }

//             image.onload = () =>

//               resolve()

//             image.onerror = () =>

//               resolve()

//           }

//         )

//     )

//   )

//   printWindow.focus()

//   printWindow.print()

//   setTimeout(() => {

//     iframe.remove()

//   }, 1000)

// }

// const printTickets=async()=>{

//   try{

//     await printTicketsInternal()

//   }catch(error:any){

//     console.error(

//       'Print ticket error:',

//       error

//     )

//     toast.error(

//       error?.data?.message||

//       error?.data?.title||

//       error?.message||

//       'چاپ بلیت با خطا مواجه شد.'

//     )

//   }

// }
const downloadFlightTicketsPdf =
  async () => {
    if(isBusBooking.value&&!canDownloadBusTickets.value){toast.error('شماره بلیت تمام مسافران هنوز دریافت نشده است.');return}

    if(
      typeof window === 'undefined'
    ){
      return
    }


    const printArea =
      document.getElementById(
        'ticket-print-area'
      )


    if(!printArea){

      toast.error(
        'بخش بلیت پیدا نشد.'
      )

      return
    }


    const ticketSheets =
      Array.from(
        printArea.querySelectorAll(
          '.ticket-sheet'
        )
      ) as HTMLElement[]


    if (!ticketSheets.length) {
  toast.error('بلیت برای دانلود پیدا نشد.')
  return
}

if (isDownloadingPdf.value) return

isDownloadingPdf.value = true


    try{

      const [
        { default:html2canvas },
        { jsPDF }
      ] =
        await Promise.all([
          import('html2canvas'),
          import('jspdf')
        ])


      /*
       * فعال شدن استایل مخصوص PDF پرواز
       */
      printArea.classList.add(
        'flight-pdf-exporting'
      )


      await nextTick()


      /*
       * در صورت وجود Web Font
       */
      if(
        document.fonts?.ready
      ){
        await document.fonts.ready
      }


      /*
       * بلیت پرواز Landscape است.
       */
      const pdf =
        new jsPDF({
          orientation:'landscape',
          unit:'mm',
          format:'a4',
          compress:true
        })


      const pageWidth =
        pdf.internal.pageSize
          .getWidth()


      const pageHeight =
        pdf.internal.pageSize
          .getHeight()


      /*
       * فاصله اطراف بلیت در PDF
       */
      const margin =
        4


      const availableWidth =
        pageWidth -
        margin * 2


      const availableHeight =
        pageHeight -
        margin * 2


      for(
        let index = 0;
        index < ticketSheets.length;
        index++
      ){

        const ticketSheet =
          ticketSheets[index]


        await nextTick()


        /*
         * هر ticket-sheet جداگانه
         * تبدیل به Canvas می‌شود.
         */
        const canvas =
          await html2canvas(
            ticketSheet,
            {
              scale:2,

              useCORS:true,

              backgroundColor:
                '#ffffff',

              logging:false,

              /*
               * حتی اگر کاربر موبایل باشد،
               * PDF با Layout دسکتاپ ساخته شود.
               */
              windowWidth:1440,

              windowHeight:1000,

             onclone: (clonedDocument: Document) => {
  normalizePdfCanvasColors(clonedDocument)

  const clonedPrintArea =
    clonedDocument.getElementById('ticket-print-area')

  if (clonedPrintArea) {

    clonedPrintArea.classList.add(
      'flight-pdf-exporting'
    )

    clonedPrintArea.style.setProperty(
      'position', 'absolute', 'important'
    )

    clonedPrintArea.style.setProperty(
      'left', '0px', 'important'
    )

    clonedPrintArea.style.setProperty(
      'top', '0px', 'important'
    )

    clonedPrintArea.style.setProperty(
      'z-index', 'auto', 'important'
    )
  }
}
            }
          )


        /*
         * بلیت دوم به بعد:
         * صفحه جدید
         */
        if(index > 0){

          pdf.addPage(
            'a4',
            'landscape'
          )
        }


        const imageRatio =
          canvas.width /
          canvas.height


        let imageWidth =
          availableWidth


        let imageHeight =
          imageWidth /
          imageRatio


        /*
         * اگر ارتفاع بلیت بیشتر از
         * ارتفاع قابل استفاده A4 بود،
         * کل بلیت متناسب کوچک شود.
         */
        if(
          imageHeight >
          availableHeight
        ){

          imageHeight =
            availableHeight

          imageWidth =
            imageHeight *
            imageRatio
        }


        /*
         * وسط‌چین افقی
         */
        const x =
          (
            pageWidth -
            imageWidth
          ) / 2


        /*
         * وسط‌چین عمودی
         */
        const y =
          (
            pageHeight -
            imageHeight
          ) / 2


        const imageData =
          canvas.toDataURL(
            'image/jpeg',
            0.95
          )


        pdf.addImage(
          imageData,
          'JPEG',
          x,
          y,
          imageWidth,
          imageHeight,
          undefined,
          'FAST'
        )
      }


      const contractId =
        Number(
          contractData.value?.id ||
          0
        )


      pdf.save(
        `${isBusBooking.value ? 'bus' : 'flight'}-tickets-${
          contractId ||
          'ahuan'
        }.pdf`
      )

    }
    catch(error:any){

      console.error(
        'Flight tickets PDF error:',
        error
      )


      toast.error(
        error?.message ||
        'دانلود PDF بلیت با خطا مواجه شد.'
      )

    }
  finally {
  printArea.classList.remove('flight-pdf-exporting')

  isDownloadingPdf.value = false
}
  }
const processBusTickets=async(contract:any)=>{
 const buses=Array.isArray(contract?.contractBuses)?contract.contractBuses:[]
 const passengers=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
 const requests=new Map<string,{origin:string;co:string;pnr:string;bus:any}>()
 for(const bus of buses){
  if(String(bus?.providerCode||'').toUpperCase()!=='NIRABUS')continue
  const origin=String(bus?.providerOrigin||'').trim()
  const co=String(bus?.providerCompanyCode||'').trim()
  const pnrs=[...new Set([bus?.providerPnr,...passengers.map((p:any)=>p?.goTicketPNR)].map(v=>String(v||'').trim()).filter(Boolean))]
  for(const pnr of pnrs){
   if(!origin||!co)continue
   requests.set(`${origin}|${co}|${pnr}`,{origin,co,pnr,bus})
  }
 }
 if(!requests.size)throw new Error('اطلاعات PNR، مبدأ یا شرکت اتوبوس در قرارداد کامل نیست.')
 const results:BusPrintableTicket[]=[]
 for(const {origin,co,pnr,bus} of requests.values()){
  const response=await $fetch<any>('https://api.ahuan.ir/api/nira-bus/pnr-info',{method:'GET',query:{origin,co,pnr}})
  const info=response?.data??response
  if(!info||!Array.isArray(info.passengers))throw new Error(`اطلاعات مسافران رزرو ${pnr} از نیرا دریافت نشد.`)
  const status=String(info.status||'').trim().toUpperCase()
  const used=new Set<number>()
  for(const [index,item] of info.passengers.entries()){
   const seatNo=String(item?.seatNo||'').trim()
   const contractIndex=passengers.findIndex((p:any,i:number)=>!used.has(i)&&String(p?.goTicketPNR||'').trim()===pnr&&String(p?.goBusSeatNo||'').trim()===seatNo)
   const passenger=contractIndex>=0?passengers[contractIndex]:null
   if(contractIndex>=0)used.add(contractIndex)
   const ticketNo=String(item?.ticketID||'').trim()
   const isCancelled=status==='CANCELED'||status==='REFUNDED'||String(item?.cancel||'').trim()==='2'||Boolean(String(item?.refundUser||'').trim())
   results.push({
    key:`${pnr}-${seatNo}-${index}`,pnr,ticketNo,seatNo,
    passengerName:String(item?.passengerFullName||`${passenger?.fName||''} ${passenger?.lName||''}`).trim()||'-',
    originName:String(info.originName||info.origin||origin),
    destinationName:String(info.destinationName||info.destination||bus?.providerDestination||'-'),
    departureDate:String(info.departureDate||'-'),departureTime:String(info.departureTime||'-'),
    segment:String(info.segment||bus?.providerMoveCode||'-'),
    finalDestination:String(info.serviceFinalDestinationName||info.serviceFinalDestination||'-'),
    companyName:String(bus?.companyName||bus?.providerCompanyName||co),
    sex:String(item?.sex??'').trim().toUpperCase(),
    nationalCode:String(passenger?.codeMelli??passenger?.nationalCode??'').trim(),
    isCancelled,isIssued:status==='TICKETED'&&!!ticketNo&&!isCancelled
   })
  }
 }
 if(!results.length)throw new Error('هیچ مسافری در اطلاعات رزرو نیرا یافت نشد.')
 busTickets.value=results
}

const initializePage = async () => {

  loading.value = true

  errorMessage.value = ''

  tickets.value = []
  busTickets.value = []

  try {

    const contractId =

      decodeContractId(

        route.params.id

      )

    contractData.value=
 await fetchContractDetails(
  contractId
 )

if(isBusBooking.value){
 await processBusTickets(contractData.value)
}else if(!isHotelBooking.value){
 await processContractTickets(
  contractData.value
 )
}

  } catch (error: any) {

    console.error(

      'Download ticket error:',

      error

    )

    errorMessage.value =

      error?.data?.message ||

      error?.data?.title ||

      error?.message ||

      'خطای غیرمنتظره‌ای رخ داده است.'

    toast.error(

      errorMessage.value

    )

  } finally {

    loading.value = false

  }

}

onMounted(() => {

  document.body.style.removeProperty('overflow')
  document.body.style.removeProperty('position')
  document.body.style.removeProperty('height')

  document.documentElement.style.removeProperty('overflow')

  initializePage()

})

</script>

<style>

@media print {

  @page {

    size: A4 landscape;

    margin: 7mm;

  }







}
/* ================================= */
/* Flight PDF Export */
/* ================================= */

.flight-pdf-exporting
.ticket-sheet{
  margin:0 !important;
  padding:0 !important;

  overflow:visible !important;

  break-after:auto !important;
  page-break-after:auto !important;
}


.flight-pdf-exporting
.ticket-page{
  margin:0 !important;

  transform:none !important;

  box-shadow:none !important;
}


/* ================================= */
/* Tailwind Blue */
/* ================================= */

.flight-pdf-exporting
.bg-blue-900{
  background-color:#1c398e !important;
}

.flight-pdf-exporting
.bg-blue-50{
  background-color:#eff6ff !important;
}


.flight-pdf-exporting
.text-blue-950{
  color:#162456 !important;
}

.flight-pdf-exporting
.text-blue-900{
  color:#1c398e !important;
}

.flight-pdf-exporting
.text-blue-200{
  color:#bedbff !important;
}

.flight-pdf-exporting
.text-blue-100{
  color:#dbeafe !important;
}


.flight-pdf-exporting
[class~="text-blue-950/70"]{
  color:rgba(
    22,
    36,
    86,
    .7
  ) !important;
}


.flight-pdf-exporting
.border-blue-900{
  border-color:#1c398e !important;
}

.flight-pdf-exporting
.border-blue-300{
  border-color:#8ec5ff !important;
}

.flight-pdf-exporting
.border-blue-100{
  border-color:#dbeafe !important;
}


/* ================================= */
/* Slate */
/* ================================= */

.flight-pdf-exporting
.bg-slate-50{
  background-color:#f8fafc !important;
}


.flight-pdf-exporting
.text-slate-900{
  color:#0f172b !important;
}

.flight-pdf-exporting
.text-slate-700{
  color:#314158 !important;
}

.flight-pdf-exporting
.text-slate-600{
  color:#45556c !important;
}

.flight-pdf-exporting
.text-slate-500{
  color:#62748e !important;
}


.flight-pdf-exporting
.border-slate-100{
  border-color:#f1f5f9 !important;
}


/* ================================= */
/* Emerald / Status */
/* ================================= */

.flight-pdf-exporting
.bg-emerald-100{
  background-color:#d0fae5 !important;
}

.flight-pdf-exporting
.text-emerald-700{
  color:#007a55 !important;
}


/* ================================= */
/* Amber / Baggage */
/* ================================= */

.flight-pdf-exporting
.bg-amber-50{
  background-color:#fffbeb !important;
}

.flight-pdf-exporting
.text-amber-800{
  color:#973c00 !important;
}

.flight-pdf-exporting
.border-amber-200{
  border-color:#fee685 !important;
}


/* ================================= */
/* White */
/* ================================= */

.flight-pdf-exporting
.bg-white{
  background-color:#ffffff !important;
}

.flight-pdf-exporting
.text-white{
  color:#ffffff !important;
}


/* ================================= */
/* Passenger */
/* رنگ اصلی خودت */
/* ================================= */

.flight-pdf-exporting
[class~="bg-[#d5af81]"]{
  background-color:#d5af81 !important;
}


/* ================================= */
/* Cancel stamp */
/* ================================= */

.flight-pdf-exporting
.cancel-stamp{
  color:#dc2626 !important;
  border-color:#dc2626 !important;
}


/* ================================= */
/* Ticket Sheet */
/* ================================= */

.flight-pdf-exporting
.ticket-sheet{

  position:
    relative !important;

  width:
    1120px !important;

  max-width:
    none !important;

  margin:
    0 !important;

  padding:
    0 !important;

  background:
    #ffffff !important;

  overflow:
    visible !important;

  break-after:
    auto !important;

  page-break-after:
    auto !important;
}


/* ================================= */
/* Ticket Page */
/* ================================= */

.flight-pdf-exporting
.ticket-page{

  width:
    1120px !important;

  max-width:
    none !important;

  margin:
    0 !important;

  transform:
    none !important;

  background:
    #ffffff !important;

  border-color:
    #1e3a8a !important;

  box-shadow:
    none !important;
}


/* ================================= */
/* Header */
/* ================================= */

.flight-pdf-exporting
.ticket-header{

  background:
    #1e3a8a !important;

  color:
    #ffffff !important;
}


.flight-pdf-exporting
.ticket-header *{

  color:
    #ffffff !important;
}


/* ================================= */
/* Company */
/* ================================= */

.flight-pdf-exporting
.ticket-company{

  background:
    #ffffff !important;

  color:
    #1e3a8a !important;
}


.flight-pdf-exporting
.ticket-company *{

  color:
    #1e3a8a !important;
}


/* ================================= */
/* Status */
/* ================================= */

.flight-pdf-exporting
.ticket-status{

  background:
    #d1fae5 !important;

  color:
    #047857 !important;

  border-color:
    #a7f3d0 !important;
}


.flight-pdf-exporting
.ticket-status *{

  color:
    #047857 !important;
}


/* ================================= */
/* Flight Info Box */
/* ================================= */

.flight-pdf-exporting
.ticket-info-box{

  background:
    #f8fafc !important;

  color:
    #0f172a !important;
}


/* ================================= */
/* Warning */
/* ================================= */

.flight-pdf-exporting
.ticket-warning{

  background:
    #fffbeb !important;

  color:
    #92400e !important;

  border-color:
    #fde68a !important;
}


.flight-pdf-exporting
.ticket-warning *{

  color:
    #92400e !important;
}


/* ================================= */
/* Passenger */
/* ================================= */

.flight-pdf-exporting
.ticket-passenger{

  background:
    #d5af81 !important;

  color:
    #172554 !important;
}


.flight-pdf-exporting
.ticket-passenger *{

  color:
    #172554 !important;
}


/* ================================= */
/* Price Boxes */
/* ================================= */

.flight-pdf-exporting
.ticket-price-box{

  background:
    #f8fafc !important;

  color:
    #0f172a !important;
}


.flight-pdf-exporting
.ticket-price-box *{

  color:
    #0f172a !important;
}


/* ================================= */
/* Total */
/* ================================= */

.flight-pdf-exporting
.ticket-total{

  background:
    #1e3a8a !important;

  color:
    #ffffff !important;
}


.flight-pdf-exporting
.ticket-total *{

  color:
    #ffffff !important;
}


/* ================================= */
/* Headings */
/* ================================= */

.flight-pdf-exporting
.ticket-page h2,
.flight-pdf-exporting
.ticket-page h3{

  color:
    #1e3a8a !important;
}


.flight-pdf-exporting
.ticket-header h2,
.flight-pdf-exporting
.ticket-header h3{

  color:
    #ffffff !important;
}


.flight-pdf-exporting
.ticket-passenger h3{

  color:
    #172554 !important;
}


/* ================================= */
/* Cancel Stamp */
/* ================================= */

.flight-pdf-exporting
.cancel-stamp{

  color:
    #dc2626 !important;

  border-color:
    #dc2626 !important;

  background:
    transparent !important;
}
.pdf-only-area {
  position: fixed !important;
  left: -20000px !important;
  top: 0 !important;
  width: 1200px !important;
  height: auto !important;
  display: block !important;
  visibility: visible !important;
  opacity: 1 !important;
  pointer-events: none !important;
  z-index: -1 !important;
}
</style>