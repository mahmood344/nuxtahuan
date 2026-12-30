<template>
  <div
    class="min-h-screen bg-gray-100 pb-24  md:bg-white md:pb-10"
    dir="rtl"
  >
    <!-- هدر و استپر -->
    <header
      class="relative -mt-10 hidden h-[97px] w-full bg-secondary md:block"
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
          :active-step="verifyActiveStep"
          active-color="#1a237e"
        />
      </div>
    </header>

    <main
      class="mx-auto mt-6 w-full max-w-7xl px-4 md:mt-[100px]"
    >
      <div
        class="mx-auto w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 shadow-md"
      >
        <!-- ۱. حالت در حال بارگذاری -->
        <div
          v-if="loading"
          class="py-8 text-center"
        >
          <div
            class="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"
          ></div>

          <p class="text-lg font-medium text-gray-700">
            {{
              partoWaiting
                ? 'صدور بلیت در حال انجام است...'
                : 'در حال بررسی پرداخت و نهایی‌سازی رزرو...'
            }}
          </p>

          <p
            v-if="partoWaiting"
            class="mt-2 text-sm leading-7 text-orange-600"
          >
            صدور بلیت ممکن است تا ۶ دقیقه زمان ببرد.
            لطفاً تا پایان فرآیند صفحه را نبندید یا بارگذاری مجدد نکنید.
          </p>

          <p
            v-else
            class="mt-2 text-sm text-gray-400"
          >
            لطفاً صفحه را نبندید یا بارگذاری مجدد نکنید.
          </p>
        </div>

        <!-- ۲. حالت خطای پرداخت بانکی -->
        <div
          v-else-if="statusStep === 'BANK_FAILED'"
          class="text-center"
        >
          <div class="mb-4 text-5xl">
            ❌
          </div>

          <h1 class="mb-2 text-xl font-bold text-red-600">
            پرداخت ناموفق بود
          </h1>

          <p class="mb-4 text-gray-700">
            {{ errorMessage }}
          </p>

          <div
            v-if="isBankPayment"
            class="space-y-2 rounded-lg bg-red-50 p-4 text-right text-sm text-gray-700"
          >
            <p>
              <b>نوع پرداخت:</b>
              {{ getPaymentTypeLabel(paymentInfo?.type) }}
            </p>

            <p v-if="paymentInfo?.payableAmount">
              <b>مبلغ تراکنش:</b>
              {{ formatPrice(paymentInfo.payableAmount) }}
              ریال
            </p>

            <p v-if="paymentInfo?.contractId">
              <b>شناسه قرارداد:</b>
              {{ paymentInfo.contractId }}
            </p>
          </div>
        </div>

        <!-- ۳. حالت خطای صدور بلیت -->
        <div
          v-else-if="statusStep === 'ISSUE_FAILED'"
          class="text-center"
        >
          <div class="mb-4 text-5xl">
            ⚠️
          </div>

          <h1 class="mb-2 text-xl font-bold text-orange-600">
            {{ isHotelBooking ? 'خطا در تأیید رزرو هتل' : 'خطا در صدور بلیت' }}
          </h1>

          <p class="mb-4 text-gray-700">
            {{ errorMessage }}
          </p>

          <div
            class="mb-4 rounded-lg bg-orange-50 p-4 text-right text-sm text-gray-700"
          >
            <p
              v-if="isBankPayment"
              class="font-semibold leading-relaxed text-orange-800"
            >
پرداخت شما با موفقیت انجام شده است اما صدور بلیت ناموفق بود.
  لطفاً جهت بررسی وضعیت پرداخت و صدور با پشتیبانی تماس بگیرید.            </p>

            <p
              v-else
              class="font-semibold leading-relaxed text-orange-800"
            >
              توجه: فرآیند صدور بلیت با خطا مواجه شد. لطفاً جهت بررسی با پشتیبانی تماس بگیرید.
            </p>
          </div>
        </div>

        <!-- ۴. حالت موفقیت کامل -->
        <div
          v-else-if="statusStep === 'SUCCESS'"
          class="text-center"
        >
          <div class="mb-4 text-5xl">
            ✅
          </div>

          <h1 class="mb-2 text-xl font-bold text-green-600">
  {{
    isHotelBooking
      ? 'رزرو و صدور واچر با موفقیت انجام شد'
      : 'خرید و صدور بلیت با موفقیت انجام شد'
  }}
</h1>

<p class="mb-6 text-gray-700">
 {{
    isHotelBooking
      ? 'واچر هتل شما آماده دریافت است.'
      : 'بلیت شما صادر شده و آماده دریافت است.'
  }}
</p>
<!-- هشدار تسویه مالی؛ رزرو هتل همچنان موفق است -->
<div v-if="isHotelBooking && hotelSettlementWarning" role="alert" class="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-right text-sm leading-7 text-amber-900">
  <strong>رزرو هتل شما تأیید شده است.</strong>
  <p>{{ hotelSettlementWarning }}</p>
  <p>لطفاً رزرو یا پرداخت را تکرار نکنید و برای پیگیری تسویه با پشتیبانی آهوان تماس بگیرید.</p>
</div>

<!-- اطلاعات تراکنش بانکی -->
<div
  v-if="successfulBankDetails"
  class="
    mb-6
    rounded-xl
    border
    border-gray-200
    bg-gray-50
    p-4
    text-right
  "
>
  <div
    class="
      mb-3
      text-[13px]
      font-bold
      text-gray-700
    "
  >
    اطلاعات تراکنش بانکی
  </div>

  <div
    class="
      space-y-3
      text-[12px]
      text-gray-600
    "
  >
    <div
      v-if="successfulBankDetails.traceNo"
      class="flex items-center justify-between gap-4"
    >
      <span>
        شماره پیگیری:
      </span>

      <span
        dir="ltr"
        class="font-bold text-gray-800"
      >
        {{ successfulBankDetails.traceNo }}
      </span>
    </div>

    <div
      v-if="successfulBankDetails.rrn"
      class="flex items-center justify-between gap-4"
    >
      <span>
        شماره مرجع بانکی (RRN):
      </span>

      <span
        dir="ltr"
        class="font-bold text-gray-800"
      >
        {{ successfulBankDetails.rrn }}
      </span>
    </div>
  </div>
</div>
          <!-- اطلاعات پرواز صادر شده -->
          <div
            v-if="contractData && !isHotelBooking && !isBusBooking" 
            class="mb-6 rounded-2xl border border-green-100 bg-green-50 p-5 text-center"
          >
            <div
              v-for="(flight,index) in contractData.contractFlights"
              :key="flight?.id || index"
              class="border-b border-green-200 py-4 first:pt-0 last:border-0 last:pb-0"
            >
              <div
                v-if="contractData.contractFlights.length > 1"
                class="mb-3"
              >
                <span
                  class="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700"
                >
                  {{ index === 0 ? 'پرواز رفت' : 'پرواز برگشت' }}
                </span>
              </div>

              <p class="text-base font-bold text-gray-800">
                از
                {{ getCityNameFromStore(flight.origin) }}
                به
                {{ getCityNameFromStore(flight.destination) }}
              </p>

              <p class="mt-2 text-sm text-gray-700">
                شماره پرواز:
                <span
                  dir="ltr"
                  class="font-bold text-gray-900"
                >
                  {{ toPersianDigits(flight.flightNumber) }}
                </span>
              </p>

              <p class="mt-2 text-sm text-gray-700">
                روز پرواز:
                <span class="font-bold text-gray-900">
                  {{ getPersianFlightDate(flight.depDate) }}
                </span>
              </p>

              <p class="mt-2 text-sm text-gray-700">
                ساعت پرواز:
                <span
                  dir="ltr"
                  class="font-bold text-gray-900"
                >
                  {{ getPersianFlightTime(flight.depTime) }}
                </span>
              </p>
            </div>
          </div>

          <!-- دکمه دانلود بلیت -->
          <!-- دکمه دانلود بلیت / واچر -->
<div class="flex justify-center">
  <NuxtLink
    v-if="contractData?.id || paymentInfo?.contractId"
    :to="getDownloadTicketRoute(
      contractData?.id ||
      paymentInfo?.contractId
    )"
    class="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition duration-200 hover:bg-blue-700"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke-width="2"
      stroke="currentColor"
      class="h-5 w-5"
    >
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3"
      />
    </svg>

    {{
      isHotelBooking
        ? 'دانلود واچر'
        : 'دانلود بلیت'
    }}
  </NuxtLink>
</div>
        </div>

        <!-- وضعیت نامشخص -->
        <div
          v-else
          class="py-8 text-center text-gray-600"
        >
          وضعیت عملیات مشخص نیست.
        </div>
        <div v-if="creditSettlementWarning" role="alert" class="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-right text-sm leading-7 text-amber-900">
          <p>{{ creditSettlementWarning }}</p>
          <p>لطفاً خرید را تکرار نکنید و با پشتیبانی تماس بگیرید.</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useFlightStore } from '~/stores/flights'
import { ref, computed, onMounted } from 'vue'
import { useRoute } from '#app'
import{
  bookParoFlight,
  issueParoFlight,
  getParoBooking
}from'~/services/providers/paro'

const flightStore = useFlightStore()
const toast=useToast()
definePageMeta({
  name: 'verify'
})

type PaymentType = 'credit' | 'agency' | 'travelcard' | 'travelcard-gateway' | 'gateway'

type PaymentSession={
 contractId:number
 type:PaymentType
 totalPrice:number
 payableAmount:number
 travelCardUsed:boolean
 travelCardAmount:number
 travelCardNumber:string
 email?:string
 mobile?:string
 travelType?:string

 bookingType?:'flight'|'hotel'|'bus'
  busReservation?:{origin:string;co:string;pnr:string}

 hotel?:{
  hotelId:number|string
  checkIn:string
  checkOut:string
  rooms:Array<{
   roomId:number|string
   roomName:string
   count:number
   unitPrice:number
   price:number
  }>
 }

 providerResults?:Array<{
  flightId:number|string|null
  supplier:string
  pnr:string
  uniqueId:string
  fareType:number|null
  partoFlow:string
  fareSourceCode?:string
 }>
}
const travelType = computed(() => {
  const value = String(
    paymentInfo.value?.travelType ||
    route.query.travelType ||
    'one-way'
  )
    .trim()
    .toLowerCase()

  return value === 'round-trip'
    ? 'round-trip'
    : 'one-way'
})

const flightSteps=computed(()=>{
 if(paymentInfo.value?.bookingType==='bus')return[{icon:'🚌',label:'انتخاب اتوبوس'},{icon:'📄',label:'تکمیل اطلاعات'},{icon:'💳',label:'تایید و پرداخت'},{icon:'🎫',label:'دریافت بلیت'}]
 if(paymentInfo.value?.bookingType==='hotel'){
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

const verifyActiveStep = computed(() => {
  return flightSteps.value.length - 1
})
const route = useRoute()
const loading = ref(true)
const errorMessage = ref('')
const hotelSettlementWarning = ref('')
const creditSettlementWarning = ref('')
const paymentInfo = ref<PaymentSession | null>(null)
const contractData = ref<any>(null)
const partoWaiting=ref(false)
const partoRetryNumber=ref(0)
const PARTO_RETRY_INTERVAL=2*60*1000
const PARTO_MAX_RETRIES=3

const statusStep = ref<'PENDING' | 'BANK_FAILED' | 'ISSUE_FAILED' | 'SUCCESS'>('PENDING')
const PAYMENT_SESSION_KEY = 'flight_payment_session'
const REFUND_ENABLED = false
const CREDIT_UPDATE_URL = 'https://api.ahuan.ir/api/Auth/UpdateCredit'
const userCookie = useCookie<any>('user_data')
const getCreditMobile = (): string => {
  const raw = userCookie.value
  const user = typeof raw === 'string' ? JSON.parse(raw) : raw
  const mobile = String(user?.data?.phoneNumber || user?.data?.mobile || user?.phoneNumber || user?.mobile || '').trim()
  if (!/^09\d{9}$/.test(mobile)) throw new Error('شماره موبایل حساب معتبر نیست.')
  return mobile
}
const creditContractAmount = (contract: any): number => {
  const amount = Number(contract?.totalPrice ?? 0) + Number(contract?.totalPrice2 ?? 0)
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('مبلغ قرارداد معتبر نیست.')
  return amount
}
const updateCreditAfterIssue = async (contract: any, amount: number) => {
  if (amount === 0) return
  if (!Number.isSafeInteger(amount) || amount < 0 || amount > creditContractAmount(contract)) throw new Error('اطلاعات تسویه اعتبار معتبر نیست.')
  const phoneNumber = getCreditMobile()
  const contractId = Number(contract?.id)
  if (!Number.isSafeInteger(contractId) || contractId <= 0) throw new Error('شناسه قرارداد معتبر نیست.')
  // بک‌اند باید مالکیت قرارداد، مبلغ و جلوگیری از کسر تکراری را کنترل کند.
  const response = await $fetch<any>(CREDIT_UPDATE_URL, {
    method: 'POST', retry: 0,
    headers: { 'Idempotency-Key': `credit-${contractId}` },
    body: { phoneNumber, contractId, amount }
  })
  const validCreditResponse = response != null &&
    typeof response === 'object' &&
    typeof response.credit === 'number' &&
    Number.isFinite(response.credit) &&
    typeof response.noLimit === 'boolean'
  if (response?.success === false || response?.error ||
      (response !== true && response?.success !== true && !validCreditResponse)) {
    throw new Error('کسر اعتبار حساب تأیید نشد.')
  }
}

// محاسبه بررسی اینکه آیا پرداخت از نوع درگاه بانکی است یا خیر
const isBankPayment = computed(() => {
  const type = paymentInfo.value?.type
  return type === 'gateway' || type === 'travelcard-gateway'
})

const formatPrice = (value: number) =>
  new Intl.NumberFormat('fa-IR').format(Number(value || 0))

const getPaymentTypeLabel = (type?: PaymentType) => {
  if (!type) return ''
  const labels: Record<PaymentType, string> = {
    agency: 'اعتباری آژانس',
    credit: 'اعتبار حساب',
    travelcard: 'سفر کارت',
    'travelcard-gateway': 'ترکیبی (سفرکارت + درگاه)',
    gateway: 'درگاه بانکی'
  }
  return labels[type] || type
}

const getPaymentSession = (): PaymentSession | null => {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(PAYMENT_SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const fetchContractDetails = async (contractId: number) => {
  try {
    const response = await $fetch<any>(`https://api.ahuan.ir/api/Contract/${contractId}`, {
      method: 'GET'
    })
    return response?.data || response
  } catch (error) {
    console.error('Error fetching contract details:', error)
    throw new Error('خطا در دریافت اطلاعات قرارداد از سرور.')
  }
}

const verifyBank = async (bankParams: {
  systemTraceAuditNumber: string
  retrievalReferenceNumber: string
  token: string
}) => {
  return await $fetch<any>('https://test.ahuan.ir/api/Tejarat/Verify', {
    method: 'POST',
    body: bankParams
  })
}



type FlightIssueStatus = {
  flightId: number | string | null
  success: boolean
  message?: string
}

type FlightSmsResult = {
  flightId: number | string | null
  flightNumber: string
  issueSucceeded: boolean
  smsSent: boolean
  error: string
  response: any
}
const toPersianDigits = (
  value: unknown
): string => {
  return String(value || '-')
    .replace(/\d/g, (digit) =>
      '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]
    )
}

const getPersianFlightTime = (
  timeValue: unknown
): string => {
  const value = String(
    timeValue || ''
  ).trim()

  if (!value) {
    return '-'
  }

  const normalizedTime =
    value.includes('T')
      ? value.split('T')[1]
      : value.includes(' ')
        ? value.split(' ')[1]
        : value

  const [hour = '', minute = ''] =
    normalizedTime.split(':')

  if (!hour || !minute) {
    return toPersianDigits(value)
  }

  return toPersianDigits(
    `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`
  )
}
const getCityNameFromStore=(
  cityCode:unknown
):string=>{
  const code=
    String(cityCode||'')
      .trim()
      .toUpperCase()

  if(!code){
    return'-'
  }

  const basicAirport=
    typeof flightStore.getAirportByCode===
      'function'
      ?flightStore.getAirportByCode(code)
      :null

  if(basicAirport){
    return String(
      basicAirport?.cityNicName||
      basicAirport?.cityName||
      basicAirport?.nicName||
      code
    ).trim()
  }

  const cities=[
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

  const city=
    cities.find(
      (item:any)=>{
        const cityCodeValue=
          String(
            item?.cityCode||''
          )
            .trim()
            .toUpperCase()

        const iataCodeValue=
          String(
            item?.iataCode||''
          )
            .trim()
            .toUpperCase()

        return(
          cityCodeValue===code||
          iataCodeValue===code
        )
      }
    )

  return String(
    city?.cityNicName||
    city?.cityName||
    city?.nicName||
    code
  ).trim()
}
const loadContractAirports=async(
  contract:any
)=>{
  const flights=
    Array.isArray(
      contract?.contractFlights
    )
      ?contract.contractFlights
      :[]

  const partoFlights=
    flights.filter(
      (flight:any)=>
        String(
          flight?.flightSupplier||''
        )
          .trim()
          .toUpperCase()==='PARTO'
    )

  if(!partoFlights.length){
    return
  }

  const codes=[
    ...new Set(
      partoFlights
        .flatMap(
          (flight:any)=>[
            flight?.origin,
            flight?.destination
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
    codes.map(
      code=>
        flightStore.loadAirportByCode(
          code
        )
    )
  )
}
const getAirlineNameFromStore=(
  airlineCode:unknown
):string=>{
  const code=
    String(
      airlineCode||''
    )
      .trim()
      .toUpperCase()

  if(!code){
    return''
  }

  const oldAirline=
    Array.isArray(
      flightStore.airlines
    )
      ?flightStore.airlines.find(
          (item:any)=>
            String(
              item?.code||
              item?.iataCode||
              ''
            )
              .trim()
              .toUpperCase()===
            code
        )
      :null

  const basicAirline=
    Array.isArray(
      flightStore.basicAirlines
    )
      ?flightStore.basicAirlines.find(
          (item:any)=>
            String(
              item?.iataCode||
              ''
            )
              .trim()
              .toUpperCase()===
            code
        )
      :null

  return String(
    oldAirline?.name||
    oldAirline?.nicName||
    basicAirline?.nicName||
    basicAirline?.name||
    code
  ).trim()
}
const getPersianFlightDate = (
  dateValue: unknown
): string => {
  const value = String(
    dateValue || ''
  ).trim()

  if (!value) {
    return '-'
  }

  const datePart =
    value.split('T')[0]
      .split(' ')[0]

  const date = new Date(
    `${datePart}T00:00:00`
  )

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return toPersianDigits(
      datePart
    )
  }

  return date.toLocaleDateString(
    'fa-IR',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }
  )
}

const encodeContractId = (contractId: number | string): string => {
  const value = String(contractId || '').trim()

  if (!value || typeof window === 'undefined') return ''

  return window.btoa(value)
}

const buildFlightSmsText = (
  contract: any,
  flight: any,
  issueSucceeded: boolean
): string => {
  const passengers =
    Array.isArray(
      contract?.contractPassengers
    )
      ? contract.contractPassengers
      : []

  const ticketWord =
    passengers.length === 1
      ? 'بلیت'
      : 'بلیت‌های'

  /*
   * ابتدا کد ایرلاین از اطلاعات پرواز گرفته می‌شود.
   * اگر فقط airlineId موجود باشد، کد از airlineIdMap
   * استور استخراج خواهد شد.
   */
  const airlineCode = String(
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

  /*
   * نام فارسی ایرلاین بر اساس کد از
   * flightStore.airlines خوانده می‌شود.
   */
  const airlineName =
    getAirlineNameFromStore(
      airlineCode
    ) ||
    String(
      flight?.airlineNameFarsi ||
      flight?.airlineName ||
      airlineCode ||
      'ایرلاین'
    ).trim()

  const flightNumber = String(
    flight?.flightNumber || '-'
  ).trim()

  const flightDate =
    getPersianFlightDate(
      flight?.depDate
    )

  const flightTime = String(
    flight?.depTime || '-'
  ).trim()

  const origin =
    getCityNameFromStore(
      flight?.origin
    )

  const destination =
    getCityNameFromStore(
      flight?.destination
    )

  const pnr = String(
    flight?.pnr || '-'
  ).trim()

  const encodedContractId =
    encodeContractId(
      contract?.id
    )

  const ticketUrl =
    `https://ahuan.ir/downloadticket/${encodedContractId}`

  const supplier=String(
    flight?.flightSupplier||''
  ).trim().toUpperCase()

  if(
    supplier==='PARTO'&&
    issueSucceeded
  ){
    return `
لینک دریافت بلیت:
${ticketUrl}

با آرزوی سفری خوش
شرکت خدمات مسافرتی آهوان`
  }

  if (issueSucceeded) {
    return `
لینک دریافت بلیت:
${ticketUrl}
با آرزوی سفری خوش
شرکت خدمات مسافرتی آهوان`
  }

  return `مسافر گرامی،
احتراماً به اطلاع می‌رساند که صدور ${ticketWord} شما در پرواز هواپیمایی ${airlineName} به شماره ${flightNumber} مورخ ${flightDate} ساعت ${flightTime} از ${origin} به ${destination} با موفقیت انجام نشد.

کد رزرو: ${pnr}
لطفاً جهت پیگیری با پشتیبانی آهوان تماس بگیرید.
شرکت خدمات مسافرتی آهوان`
}

const sendContractFlightsSms = async (
  contract: any,
  flightIssueStatuses: FlightIssueStatus[] = []
): Promise<FlightSmsResult[]> => {
  const flights = Array.isArray(contract?.contractFlights)
    ? contract.contractFlights
    : []

  if (flights.length === 0) return []

  const session = getPaymentSession()

const mobile = String(
  session?.mobile ?? ''
).trim()

if (!/^09\d{9}$/.test(mobile)) {
  throw new Error('شماره موبایل موجود در SessionStorage معتبر نیست.')
}

  const partoFlights=flights.filter(
    (flight:any)=>
      String(
        flight?.flightSupplier||''
      ).trim().toUpperCase()==='PARTO'
  )

  const nonPartoFlights=flights.filter(
    (flight:any)=>
      String(
        flight?.flightSupplier||''
      ).trim().toUpperCase()!=='PARTO'
  )

  const smsFlights=[
    ...nonPartoFlights,
    ...(partoFlights.length?[partoFlights[0]]:[])
  ]

  const results: FlightSmsResult[] = []

  for (const flight of smsFlights) {
    const matchedStatus = flightIssueStatuses.find(
      (item) => String(item?.flightId) === String(flight?.id)
    )

    const issueSucceeded = matchedStatus
      ? matchedStatus.success === true
      : String(contract?.ticketStatus || '').trim().toLowerCase() === 'confirm'

    const smsText = buildFlightSmsText(contract, flight, issueSucceeded)

    const result: FlightSmsResult = {
      flightId: flight?.id ?? null,
      flightNumber: String(flight?.flightNumber || '').trim(),
      issueSucceeded,
      smsSent: false,
      error: '',
      response: null
    }

    try {
      /*
       * آدرس و Body زیر را در صورت تفاوت، با API واقعی پیامک پروژه هماهنگ کن.
       */
      const response = await $fetch<any>(
        'https://api.ahuan.ir/api/Auth/Send-Sms',
        {
          method: 'POST',
          body: {
            mobile,
            sms: smsText
          }
        }
      )

      if (response?.success === false || response?.error) {
        throw new Error(
          response?.message ||
          'سرویس پیامک، ارسال را ناموفق اعلام کرد.'
        )
      }

      result.smsSent = true
      result.response = response
    } catch (error: any) {
      result.error =
        error?.data?.message ||
        error?.data?.title ||
        error?.message ||
        'خطا در ارسال پیامک'
      result.response = error?.data || null
    }

    results.push(result)
  }

  console.log('Contract flight SMS results:', JSON.stringify(results, null, 2))

  return results
}
const maskTravelCard=(value:unknown):string=>{
  const card=String(value||'').trim()
  return card.length<=4?card:`****${card.slice(-4)}`
}

const createPaymentSnapshot=(
  session:PaymentSession
):FlightProcessDocument['payment']=>({
  type:session.type,
  contractTotal:Math.floor(Number(session.totalPrice||0)),
  bankAmount: ['gateway','travelcard-gateway'].includes(session.type) ? Math.floor(Number(session.payableAmount||0)) : 0,
  travelCardUsed:session.travelCardUsed===true,
  travelCardAmount:Math.floor(Number(session.travelCardAmount||0)),
  travelCardNumber:maskTravelCard(session.travelCardNumber),
  recordedAt:new Date().toISOString()
})

const readFlightDocument=(
  flight:any,
  session:PaymentSession
):FlightProcessDocument=>{
  try{
    const parsed=JSON.parse(String(flight?.flightJson||''))

    if(
      parsed&&
      !Array.isArray(parsed)&&
      parsed.version===1&&
      parsed.issue
    ){
      return{
        ...parsed,
        payment:parsed.payment||createPaymentSnapshot(session)
      }
    }

    /*
     * سازگاری با flightJson قدیمی:
     * [{"Tickets":"..."}]
     */
    if(Array.isArray(parsed)){
      const ticketNumbers=parsed
        .map((x:any)=>String(x?.Tickets||'').trim())
        .filter(Boolean)

      return{
        version:1,
        payment:createPaymentSnapshot(session),
        issue:{
          provider:String(flight?.flightSupplier||'').trim().toUpperCase(),
          status:ticketNumbers.length?'success':'pending',
          pnr:String(flight?.pnr||'').trim(),
          ticketNumbers,
          message:'',
          response:parsed,
          attemptedAt:new Date().toISOString()
        },
        updatedAt:new Date().toISOString()
      }
    }
  }catch{}

  return{
    version:1,
    payment:createPaymentSnapshot(session),
    issue:{
      provider:String(flight?.flightSupplier||'').trim().toUpperCase(),
      status:'pending',
      pnr:String(flight?.pnr||'').trim(),
      ticketNumbers:[],
      message:'',
      response:null,
      attemptedAt:new Date().toISOString()
    },
    updatedAt:new Date().toISOString()
  }
}

const writeFlightDocument=(
  flight:any,
  document:FlightProcessDocument
)=>{
  document.updatedAt=new Date().toISOString()
  flight.flightJson=JSON.stringify(document)
}
const applyPaymentToFlightJson=(
  contract:any,
  session:PaymentSession
)=>{
  const flights=Array.isArray(contract?.contractFlights)
    ?contract.contractFlights
    :[]

  for(const flight of flights){
    const document=readFlightDocument(flight,session)
    document.payment=createPaymentSnapshot(session)
    writeFlightDocument(flight,document)
  }
}
// استخراج اطلاعات صدور نیرا بدون وابستگی به ترتیب مسافر یا پرواز.
const normalizeNiraName = (value: unknown): string =>
  String(value ?? '').normalize('NFKD').toUpperCase().replace(/[^A-Z]/g, '')

const niraPnr = (value: unknown): string => String(value ?? '').trim().toUpperCase()

const getNiraPassengerDirection = (contract: any, flight: any, passenger: any): 'go' | 'ret' | null => {
  const pnr = niraPnr(flight?.pnr)
  if (!pnr) return null
  const go = niraPnr(passenger?.goTicketPNR)
  const ret = niraPnr(passenger?.retTicketPNR)
  if (go === pnr && ret !== pnr) return 'go'
  if (ret === pnr && go !== pnr) return 'ret'
  if (go || ret) return null
  // سازگاری با قرارداد قدیمی یک‌طرفه که هنوز PNR مسافر ندارد.
  if (contract?.contractFlights?.length === 1) return 'go'
  return null
}

const mapNiraFlightDocument = (contract: any, flight: any, document: FlightProcessDocument) => {
  if (niraPnr(flight?.flightSupplier) !== 'NIRA' ||
      niraPnr(document.issue?.provider) !== 'NIRA' || document.issue?.status !== 'success') return
  const pnr = niraPnr(document.issue.pnr)
  if (!pnr || (niraPnr(flight.pnr) && niraPnr(flight.pnr) !== pnr)) return
  if (!niraPnr(flight.pnr)) return
  const passengers: any[] = Array.isArray(contract?.contractPassengers) ? contract.contractPassengers : []
  const matches = new Map<any, Set<string>>()
  const owners = new Map<string, Set<any>>()
  for (const value of document.issue.ticketNumbers || []) {
    const text = String(value).toUpperCase().replace(/\\[rn]/g, ' ')
    const re = /([A-Z][A-Z .'-]*)\/([A-Z][A-Z .'-]*)\s*=\s*(\d{13})(?!\d)/g
    for (const match of text.matchAll(re)) {
      const last = normalizeNiraName(match[1])
      const first = normalizeNiraName(match[2])
      const candidates = passengers.filter(p => {
        const name = normalizeNiraName(p.fName)
        return name && last === normalizeNiraName(p.lName) &&
          ['', 'MR', 'MRS', 'MS', 'MISS', 'MSTR'].some(title => first === name + title)
      })
      if (candidates.length !== 1) continue
      const passenger = candidates[0]
      const number = match[3]!
      if (!matches.has(passenger)) matches.set(passenger, new Set())
      matches.get(passenger)!.add(number)
      if (!owners.has(number)) owners.set(number, new Set())
      owners.get(number)!.add(passenger)
    }
  }
  for (const [passenger, numbers] of matches) {
    if (numbers.size !== 1) continue
    const number = [...numbers][0]!
    if (owners.get(number)?.size !== 1) continue
    const direction = getNiraPassengerDirection(contract, flight, passenger)
    if (!direction) continue
    const numberKey = `${direction}TicketNumber`
    if (passenger[numberKey] && String(passenger[numberKey]) !== number) continue
    passenger[numberKey] = number
  }
}

const applyFlightJsonContractFields = (contract: any, session: PaymentSession) => {
  if (contract?.hotel === true || session.bookingType === 'hotel') return
  const flights: any[] = Array.isArray(contract?.contractFlights) ? contract.contractFlights : []
  for (const flight of flights) {
    if (!flight?.flightJson) continue
    const document = readFlightDocument(flight, session)
    mapNiraFlightDocument(contract, flight, document)
  }
}

type PartoState='SUCCESS'|'WAITING'|'FAILED'

const delay=(ms:number)=>
  new Promise<void>(resolve=>
    setTimeout(resolve,ms)
  )

const getPartoState=(
  category:number,
  status:number
):PartoState=>{
  if([21,22,23].includes(status)){
    return'SUCCESS'
  }

  if([10,11,12,20].includes(status)){
    return'WAITING'
  }

  if([24,25,30,40,41,42].includes(status)){
    return'FAILED'
  }

  if(
    category===21&&
    [21,22,23].includes(status)
  ){
    return'SUCCESS'
  }

  if(
    (category===10&&[10,11,12].includes(status))||
    (category===20&&status===20)
  ){
    return'WAITING'
  }

  if(
    (category===21&&[24,25].includes(status))||
    (category===30&&status===30)||
    (category===40&&[40,41,42].includes(status))
  ){
    return'FAILED'
  }

  return'WAITING'
}

const waitForPartoBooking=async(
  uniqueId:string
)=>{
  partoWaiting.value=true
  partoRetryNumber.value=0

  try{
    let response=await getParoBooking(uniqueId)
    let category=Number(response?.category||0)
    let status=Number(response?.status||0)
    let state=getPartoState(category,status)

    if(state!=='WAITING'){
      return{
        state,
        category,
        status,
        response,
        timeout:false
      }
    }

    for(
      let attempt=1;
      attempt<=PARTO_MAX_RETRIES;
      attempt++
    ){
      partoRetryNumber.value=attempt
      await delay(PARTO_RETRY_INTERVAL)

      response=await getParoBooking(uniqueId)
      category=Number(response?.category||0)
      status=Number(response?.status||0)
      state=getPartoState(category,status)

      if(state!=='WAITING'){
        return{
          state,
          category,
          status,
          response,
          timeout:false
        }
      }
    }

    return{
      state:'FAILED' as const,
      category,
      status,
      response,
      timeout:true
    }
  }finally{
    partoWaiting.value=false
  }
}

const getPartoProviderResult=(
  session:PaymentSession
)=>{
  const items=Array.isArray(session?.providerResults)
    ?session.providerResults
    :[]

  return items.find(
    item=>
      String(item?.supplier||'')
        .trim()
        .toUpperCase()==='PARTO'
  )||null
}

const getPartoPassengerTypeFromContract=(
  passenger:any
):number=>{
  const type=String(
    passenger?.age||
    passenger?.type||
    'ADL'
  ).trim().toUpperCase()

  if(type==='CHD'||type==='2')return 2
  if(type==='INF'||type==='3')return 3
  return 1
}

const getPartoGenderFromContract=(
  passenger:any
):number=>{
  const value=String(
    passenger?.gender??''
  ).trim().toLowerCase()

  if(
    passenger?.gender===true||
    value==='true'||
    value==='male'||
    value==='m'||
    value==='1'
  ){
    return 0
  }

  return 1
}

const getPartoPassengerTitleFromContract=(
  passenger:any
):number=>{
  const passengerType=
    getPartoPassengerTypeFromContract(
      passenger
    )

  const isMale=
    getPartoGenderFromContract(
      passenger
    )===0

  if(
    passengerType===2||
    passengerType===3
  ){
    return isMale?4:3
  }

  return isMale?0:2
}

const mapContractPassengerToParto=(
  passenger:any
)=>{
  const nationality=String(
    passenger?.nationality||'IR'
  ).trim().toUpperCase()

  const isIranian=nationality==='IR'

  return{
    dateOfBirth:
      passenger?.birthDate||null,

    gender:
      getPartoGenderFromContract(
        passenger
      ),

    passengerType:
      getPartoPassengerTypeFromContract(
        passenger
      ),

    passengerName:{
      passengerFirstName:String(
        passenger?.fName||
        passenger?.firstName||
        ''
      ).trim(),

      passengerMiddleName:'',

      passengerLastName:String(
        passenger?.lName||
        passenger?.lastName||
        ''
      ).trim(),

      passengerTitle:
        getPartoPassengerTitleFromContract(
          passenger
        )
    },

    passport:{
      country:nationality,

      expiryDate:
        passenger?.passportExpDate||
        passenger?.passportExpireDate||
        null,

      issueDate:
        passenger?.passportIssueDate||'',

      passportNumber:String(
        passenger?.passportNo||
        passenger?.passportNumber||
        ''
      ).trim()
    },

    nationalId:isIranian
      ?String(
          passenger?.codeMelli||
          passenger?.nationalCode||
          ''
        ).trim()
      :'',

    nationality,
    extraServiceId:[],
    mealTypeServiceId:[],
    seatServiceId:[],
    frequentFlyerNumber:'',
    seatPreference:0,
    mealPreference:0,
    wheelchair:false,
    destinationAddress:''
  }
}

const buildPartoBookPayloadFromContract=(
  contract:any,
  session:PaymentSession,
  providerResult:any
)=>{
  const fareSourceCode=String(
    providerResult?.fareSourceCode||''
  ).trim()

  if(!fareSourceCode){
    throw new Error(
      'FareSourceCode پرواز Parto در اطلاعات پرداخت ذخیره نشده است.'
    )
  }

  const passengers=Array.isArray(
    contract?.contractPassengers
  )
    ?contract.contractPassengers
    :[]

  const airTravelers=passengers
    .map(mapContractPassengerToParto)

  if(!airTravelers.length){
    throw new Error(
      'اطلاعات مسافران قرارداد برای رزرو Parto موجود نیست.'
    )
  }

  const phoneNumber=String(
    session?.mobile||
    contract?.userName||
    contract?.mobile||
    contract?.contactMobile||
    ''
  ).trim()

  const email=String(
    session?.email||
    contract?.email||
    contract?.contactEmail||
    ''
  ).trim()

  return{
    fareSourceCode,
    clientUniqueId:`AHUAN-${Date.now()}`,
    markupForAdult:0,
    markupForChild:0,
    markupForInfant:0,
    cancellationGuaranteeId:'',
    travelerInfo:{
      phoneNumber,
      email,
      ownerPhoneNumber:phoneNumber,
      ownerEmail:email,
      airTravelers
    },
    payLaterServiceId:''
  }
}

const extractPartoTicketNumbers=(
  response:any
):string[]=>{
  const result=new Set<string>()
  const ticketKeys=new Set([
    'ticketnumber',
    'ticketno',
    'eticketnumber',
    'eticketno',
    'tickets'
  ])

  const walk=(value:any)=>{
    if(value==null)return

    if(Array.isArray(value)){
      value.forEach(walk)
      return
    }

    if(typeof value!=='object')return

    for(const[key,item]of Object.entries(value)){
      const normalizedKey=String(key)
        .replace(/[^a-z0-9]/gi,'')
        .toLowerCase()

      if(
        ticketKeys.has(normalizedKey)&&
        (typeof item==='string'||
         typeof item==='number')
      ){
        const ticket=String(item).trim()
        if(ticket)result.add(ticket)
      }else{
        walk(item)
      }
    }
  }

  walk(response)
  return[...result]
}

const issueContractBySupplier = async (contract: any) => {
  const contractId = Number(contract?.id || 0)

  const flights = Array.isArray(contract?.contractFlights)
    ? contract.contractFlights
    : []

  if (!contractId) {
    throw new Error('شناسه قرارداد معتبر نیست.')
  }

  if (flights.length === 0) {
    throw new Error('پروازی در این قرارداد یافت نشد.')
  }

  const suppliers = flights.map((flight: any) =>
    String(flight?.flightSupplier || '')
      .trim()
      .toUpperCase()
  )

  const hasNira = suppliers.includes('NIRA')
  const hasMahan = suppliers.includes('MAHAN')
  const hasParto = suppliers.includes('PARTO')

  /*
   * صدور پروازهای نیرا
   */
  if (hasNira) {
    const session = getPaymentSession()

    const emailAddress = String(
      session?.email ||
      contract?.contactEmail ||
      contract?.email ||
      'info@ahuan.ir'
    ).trim()

    const niraFlights = flights.filter(
      (flight: any) =>
        String(flight?.flightSupplier || '')
          .trim()
          .toUpperCase() === 'NIRA'
    )

    const issueResults: Array<{
      flightId: number | string | null
      flightNumber: string
      airlineCode: string
      pnr: string
      success: boolean
      tickets: Array<{
        Tickets: string
      }>
      message: string
      raw: any
    }> = []

    /*
     * هر پرواز نیرا جداگانه Issue می‌شود.
     */
    for (const flight of niraFlights) {
      const airlineCode = [flight?.airlineIataCode, flightStore.getAirlineCode(Number(flight?.airlineId || 0))]
  .map(value => String(value || '').trim().toUpperCase())
  .find(value =>
    value === 'CPN' ||
    value === 'IRZ' ||
    /^[A-Z0-9]{2}$/.test(value)
  ) || ''

      const pnr = String(
        flight?.pnr || ''
      ).trim()

      const issueResult = {
        flightId: flight?.id ?? null,

        flightNumber: String(
          flight?.flightNumber || ''
        ).trim(),

        airlineCode,

        pnr,

        success: false,

        tickets: [] as Array<{
          Tickets: string
        }>,

        message: '',

        raw: null as any
      }

      if (!airlineCode) {
        issueResult.message =
          'کد ایرلاین پرواز مشخص نیست.'

        issueResults.push(issueResult)
        continue
      }

      if (!pnr) {
        issueResult.message =
          'PNR پرواز مشخص نیست.'

        issueResults.push(issueResult)
        continue
      }

      try {
        const response = await $fetch<any>(
          'https://api.ahuan.ir/api/Nira/ETIssue',
          {
            method: 'GET',

            query: {
              AirLine: airlineCode,
              PNR: pnr,
              Email: emailAddress
            }
          }
        )

        /*
         * پاسخ ممکن است Object، data یا string باشد.
         */
        let responseValue: any = response

        if (
          responseValue &&
          typeof responseValue === 'object' &&
          responseValue.data !== undefined
        ) {
          responseValue = responseValue.data
        }

        let parsedResponse: any = null

        let validTickets: Array<{
          Tickets: string
        }> = []

        /*
         * یکسان‌سازی متن شماره بلیت‌ها.
         */
        const normalizeTickets = (
          value: unknown
        ): string => {
          return String(value || '')
            .replace(/\\r/g, ' ')
            .replace(/\\n/g, ' ')
            .replace(/\r/g, ' ')
            .replace(/\n/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        }

        /*
         * استخراج شماره‌بلیت از Object.
         */
        const extractTickets = (
          value: any
        ): Array<{ Tickets: string }> => {
          const ticketItems = Array.isArray(
            value?.AirNRSTICKETS
          )
            ? value.AirNRSTICKETS
            : []

          return ticketItems
            .map((item: any) => ({
              Tickets: normalizeTickets(
                item?.Tickets
              )
            }))
            .filter(
              (item: { Tickets: string }) =>
                item.Tickets.length > 0
            )
        }

        /*
         * پاسخ Object.
         */
        if (
          responseValue &&
          typeof responseValue === 'object'
        ) {
          parsedResponse = responseValue

          validTickets =
            extractTickets(parsedResponse)
        }

        /*
         * پاسخ string.
         */
        if (typeof responseValue === 'string') {
          const rawResponse =
            responseValue.trim()

          try {
            /*
             * حالت JSON string معتبر.
             */
            parsedResponse =
              JSON.parse(rawResponse)

            validTickets =
              extractTickets(parsedResponse)
          } catch {
            /*
             * حالت JSON نامعتبر به‌علت newline واقعی
             * داخل مقدار Tickets.
             */
            const ticketsMatch =
              rawResponse.match(
                /"Tickets"\s*:\s*"([\s\S]*?)"\s*}/i
              )

            const ticketsText =
              normalizeTickets(
                ticketsMatch?.[1] || ''
              )

            if (ticketsText) {
              validTickets = [
                {
                  Tickets: ticketsText
                }
              ]
            }

            const messageMatch =
              rawResponse.match(
                /"Message"\s*:\s*"([\s\S]*?)"\s*}/i
              )

            parsedResponse = {
              AirNRSTICKETS:
                validTickets,

              Message: String(
                messageMatch?.[1] || ''
              ).trim(),

              raw:
                rawResponse
            }
          }
        }

        /*
         * تنها ملاک موفقیت وجود Tickets غیرخالی است.
         */
        issueResult.success =
          validTickets.some(
            (item) =>
              String(
                item?.Tickets || ''
              ).trim().length > 0
          )

        issueResult.tickets =
          validTickets

        issueResult.message =
          String(
            parsedResponse?.Message ||
            parsedResponse?.message ||
            ''
          ).trim()

        issueResult.raw =
          parsedResponse

        issueResults.push(issueResult)
      } catch (error: any) {
        issueResult.success = false

        issueResult.message =
          error?.data?.message ||
          error?.data?.title ||
          error?.message ||
          'خطا در ارتباط با سرویس صدور نیرا'

        issueResult.raw =
          error?.data || null

        issueResults.push(issueResult)
      }
    }

    /*
     * ثبت نتیجه Issue داخل flightJson همان پرواز.
     */
    for (const flight of contract.contractFlights) {
      const flightIssueResult =
        issueResults.find(
          (result) =>
            String(result.flightId) ===
            String(flight?.id)
        )

      if (!flightIssueResult) {
        continue
      }

    if(!session){
  throw new Error(
    'اطلاعات پرداخت برای ثبت نتیجه صدور یافت نشد.'
  )
}

const document=readFlightDocument(
  flight,
  session
)

document.issue={
  provider:String(
    flight?.flightSupplier||'NIRA'
  ).trim().toUpperCase(),
  status:flightIssueResult.success
    ?'success'
    :'failed',
  pnr:String(
    flightIssueResult.pnr||
    flight?.pnr||
    ''
  ).trim(),
  ticketNumbers:Array.isArray(
    flightIssueResult.tickets
  )
    ?flightIssueResult.tickets
      .map((x:any)=>
        String(x?.Tickets||'').trim()
      )
      .filter(Boolean)
    :[],
  message:String(
    flightIssueResult.message||''
  ).trim(),
  response:flightIssueResult.raw,
  attemptedAt:new Date().toISOString()
}

writeFlightDocument(
  flight,
  document
)
    }

    /*
     * تمام پروازهای نیرا باید شماره‌بلیت داشته باشند.
     */
    const allFlightsIssued =
      niraFlights.length > 0 &&
      issueResults.length ===
        niraFlights.length &&
      issueResults.every(
        (result) =>
          result.success === true &&
          Array.isArray(result.tickets) &&
          result.tickets.some(
            (ticket) =>
              String(
                ticket?.Tickets || ''
              ).trim().length > 0
          )
      )

    const finalStatus =
      allFlightsIssued
        ? 'confirm'
        : 'incomplete'

    /*
     * خود contract مستقیماً تغییر داده می‌شود.
     */
    contract.ticketStatus =
      finalStatus

    contract.confirmStatus =
      finalStatus

    /*
     * این فیلدها در بک‌اند Nullable<byte> هستند.
     */
    contract.reduceFlightLoad =
      null

    contract.reduceHotelLoad =
      null

    console.log(
      'NIRA issue results:',
      JSON.stringify(
        issueResults,
        null,
        2
      )
    )

    console.log(
      'Contract before update:',
      {
        id:
          contract.id,

        ticketStatus:
          contract.ticketStatus,

        confirmStatus:
          contract.confirmStatus,

        reduceFlightLoad:
          contract.reduceFlightLoad,

        reduceHotelLoad:
          contract.reduceHotelLoad,

        contractFlights:
          contract.contractFlights.map(
            (flight: any) => ({
              id:
                flight?.id,

              flightNumber:
                flight?.flightNumber,

              pnr:
                flight?.pnr,

              flightJson:
                flight?.flightJson
            })
          )
      }
    )

    /*
     * خود contract مستقیماً ارسال می‌شود.
     *
     * ساختار ارسالی:
     * {
     *   id: ...,
     *   ticketStatus: ...,
     *   confirmStatus: ...,
     *   contractFlights: ...
     * }
     *
     * نه:
     * {
     *   updatedContract: { ... }
     * }
     */
    

    return{
  success:allFlightsIssued,
  ticketStatus:finalStatus,
  confirmStatus:finalStatus,
  issueResults,
  contract
}
  }

  /*
   * صدور Parto
   *
   * چه یک‌طرفه و چه رفت‌وبرگشت، Parto یک Booking
   * و یک UniqueId دارد. بنابراین Book/Issue/GetBooking
   * فقط یک بار اجرا می‌شود و نتیجه روی تمام
   * contractFlightهای Parto اعمال می‌شود.
   */
  if(hasParto){
    const session=getPaymentSession()

    if(!session){
      throw new Error(
        'اطلاعات پرداخت برای صدور Parto یافت نشد.'
      )
    }

    const partoFlights=flights.filter(
      (flight:any)=>
        String(
          flight?.flightSupplier||''
        ).trim().toUpperCase()==='PARTO'
    )

    if(!partoFlights.length){
      throw new Error(
        'پرواز Parto در قرارداد یافت نشد.'
      )
    }

    const providerResult=
      getPartoProviderResult(session)

    if(!providerResult){
      throw new Error(
        'اطلاعات رزرو اولیه Parto در PaymentSession یافت نشد.'
      )
    }

    const fareType=Number(
      providerResult?.fareType||0
    )

    let uniqueId=String(
      partoFlights[0]?.pnr||
      providerResult?.uniqueId||
      providerResult?.pnr||
      ''
    ).trim()

    let actionResponse:any=null

    try{
      if(fareType===2){
        if(!uniqueId){
          throw new Error(
            'UniqueId رزرو Parto برای Issue موجود نیست.'
          )
        }

        actionResponse=
          await issueParoFlight(
            uniqueId
          )
      }else if(fareType===4){
        const bookingPayload=
          buildPartoBookPayloadFromContract(
            contract,
            session,
            providerResult
          )

        actionResponse=
          await bookParoFlight(
            bookingPayload
          )

        uniqueId=String(
          actionResponse?.uniqueId||''
        ).trim()

        if(!uniqueId){
          throw new Error(
            'UniqueId رزرو Parto بعد از Book دریافت نشد.'
          )
        }
      }else{
        throw new Error(
          `FareType نامعتبر Parto: ${fareType}`
        )
      }

      /*
       * UniqueId کل Booking روی هر دو مسیر رفت و برگشت
       * در قرارداد ذخیره می‌شود.
       */
      for(const flight of partoFlights){
        flight.pnr=uniqueId
      }

      /*
       * GetBooking فقط یک بار برای کل Booking اجرا می‌شود.
       * در Pending سه بار با فاصله دو دقیقه بررسی می‌شود.
       */
      const finalBooking=
        await waitForPartoBooking(
          uniqueId
        )

      const success=
        finalBooking.state==='SUCCESS'

      const ticketNumbers=success
        ?extractPartoTicketNumbers(
            finalBooking.response
          )
        :[]

      const resultMessage=success
        ?'بلیت Parto با موفقیت صادر شد.'
        :finalBooking.timeout
          ?'پس از ۶ دقیقه وضعیت رزرو Parto نهایی نشد.'
          :String(
              finalBooking.response
                ?.error?.message||
              `وضعیت نهایی Parto: ${finalBooking.category}/${finalBooking.status}`
            )

      /*
       * Status Parto برای کل Booking یکی است؛ اما برای
       * سازگاری Settlement، یک نتیجه با همان status برای
       * هر contractFlight تولید می‌شود.
       */
      const issueResults=partoFlights.map(
        (flight:any)=>({
          flightId:flight?.id??null,
          flightNumber:String(
            flight?.flightNumber||''
          ).trim(),
          airlineCode:String(
            flight?.airlineIataCode||
            (
              flight?.airlineId
                ?flightStore.getAirlineCode(
                    Number(flight.airlineId)
                  )
                :''
            )||
            ''
          ).trim().toUpperCase(),
          pnr:uniqueId,
          success,
          tickets:ticketNumbers.map(
            ticket=>({Tickets:ticket})
          ),
          message:resultMessage,
          raw:{
            fareType,
            actionResponse,
            category:finalBooking.category,
            status:finalBooking.status,
            timeout:finalBooking.timeout,
            booking:finalBooking.response
          }
        })
      )

      for(const flight of partoFlights){
        const document=
          readFlightDocument(
            flight,
            session
          )

        document.issue={
          provider:'PARTO',
          status:success
            ?'success'
            :'failed',
          pnr:uniqueId,
          ticketNumbers,
          message:resultMessage,
          response:{
            fareType,
            actionResponse,
            category:finalBooking.category,
            status:finalBooking.status,
            timeout:finalBooking.timeout,
            booking:finalBooking.response
          },
          attemptedAt:
            new Date().toISOString()
        }

        writeFlightDocument(
          flight,
          document
        )
      }

      const finalStatus=success
        ?'confirm'
        :'incomplete'

      contract.ticketStatus=finalStatus
      contract.confirmStatus=finalStatus
      contract.reduceFlightLoad=null
      contract.reduceHotelLoad=null

      console.log(
        'PARTO final booking:',
        {
          uniqueId,
          fareType,
          category:finalBooking.category,
          status:finalBooking.status,
          timeout:finalBooking.timeout,
          success
        }
      )

      return{
        success,
        ticketStatus:finalStatus,
        confirmStatus:finalStatus,
        issueResults,
        contract
      }
    }catch(error:any){
      /*
       * اگر Book/Issue/GetBooking قبل از ساخت result نهایی
       * fail شود، کل Booking Parto ناموفق محسوب می‌شود تا
       * Settlement بتواند در پرداخت بانکی Refund را اجرا کند.
       */
      const message=
        error?.data?.message||
        error?.data?.title||
        error?.message||
        'خطا در فرآیند Parto'

      const failedResults=partoFlights.map(
        (flight:any)=>({
          flightId:flight?.id??null,
          flightNumber:String(
            flight?.flightNumber||''
          ).trim(),
          airlineCode:String(
            flight?.airlineIataCode||
            (
              flight?.airlineId
                ?flightStore.getAirlineCode(
                    Number(flight.airlineId)
                  )
                :''
            )||
            ''
          ).trim().toUpperCase(),
          pnr:uniqueId,
          success:false,
          tickets:[],
          message,
          raw:{
            fareType,
            actionResponse,
            error:error?.data||message
          }
        })
      )

      for(const flight of partoFlights){
        const document=
          readFlightDocument(
            flight,
            session
          )

        document.issue={
          provider:'PARTO',
          status:'failed',
          pnr:uniqueId||String(
            flight?.pnr||''
          ).trim(),
          ticketNumbers:[],
          message,
          response:{
            fareType,
            actionResponse,
            error:error?.data||message
          },
          attemptedAt:
            new Date().toISOString()
        }

        writeFlightDocument(
          flight,
          document
        )
      }

      contract.ticketStatus='incomplete'
      contract.confirmStatus='incomplete'
      contract.reduceFlightLoad=null
      contract.reduceHotelLoad=null

      return{
        success:false,
        ticketStatus:'incomplete',
        confirmStatus:'incomplete',
        issueResults:failedResults,
        contract
      }
    }
  }

  /*
   * صدور ماهان
   */
  if (hasMahan) {
    const response =
      await $fetch<any>(
        'https://api.ahuan.ir/api/Mahan/Issue',
        {
          method: 'POST',

          body: {
            contractId
          }
        }
      )

    if (
      response?.success === false ||
      response?.error
    ) {
      throw new Error(
        response?.message ||
        'خطا در صدور پرواز ماهان'
      )
    }

    return {
      success: true,

      ticketStatus:
        contract?.ticketStatus,

      confirmStatus:
        contract?.confirmStatus,

      issueResults: [],

      response
    }
  }

  /*
   * صدور سایر تأمین‌کننده‌ها
   */
  const response =
    await $fetch<any>(
      'https://api.ahuan.ir/api/Flight/Issue',
      {
        method: 'POST',

        body: {
          contractId
        }
      }
    )

  if (
    response?.success === false ||
    response?.error
  ) {
    throw new Error(
      response?.message ||
      'خطا در صدور عمومی بلیت'
    )
  }

  return {
    success: true,

    ticketStatus:
      contract?.ticketStatus,

    confirmStatus:
      contract?.confirmStatus,

    issueResults: [],

    response
  }
}

type SafarCardUpdateResult = {
  attempted: boolean
  success: boolean
  response: any
  error: string
}

const updateSafarCardAfterIssue=async(
  session:PaymentSession,
  contract:any,
  amountToUse:number
):Promise<SafarCardUpdateResult>=>{
  const cardNumber=String(
    session?.travelCardNumber||''
  ).trim()

  const amount=Math.floor(
    Number(amountToUse||0)
  )

  if(
    session?.travelCardUsed!==true||
    !cardNumber||
    !Number.isFinite(amount)||
    amount<=0
  ){
    return{
      attempted:false,
      success:true,
      response:null,
      error:''
    }
  }

  const contractId=Number(
    contract?.id||
    session?.contractId||
    0
  )

  try{
    const response=await $fetch<any>(
      'https://api.ahuan.ir/api/SafarCard/update',
      {
        method:'PUT',
        body:{
          cardNumber,
          amount,
          description:
            `کسر اعتبار سفرکارت بابت بخش صادرشده قرارداد شماره ${contractId}`
        },
        headers:{
          'Content-Type':'application/json'
        }
      }
    )

    const success=
      response===true||
      response?.data===true||
      response?.success===true

    return{
      attempted:true,
      success,
      response,
      error:success
        ?''
        :'سرویس سفرکارت عملیات کسر اعتبار را ناموفق اعلام کرد.'
    }
  }catch(error:any){
    return{
      attempted:true,
      success:false,
      response:error?.data||null,
      error:
        error?.data?.message||
        error?.data?.title||
        error?.message||
        'خطا در کسر اعتبار سفرکارت'
    }
  }
}
type BankPaymentDetails={
  amount:number
  rrn:string
  traceNo:string
  paymentId:string
  token:string
}

type PaymentSettlement={
  contractTotal:number
  successfulAmount:number
  failedAmount:number
  bankPaid:number
  travelCardPaid:number
  bankUsed:number
  travelCardUsed:number
  bankRefund:number
  travelCardUnused:number
}

type RefundResult={
  attempted:boolean
  success:boolean
  amount:number
  response:any
  error:string
}
type ProcessStatus='not-required'|'pending'|'success'|'failed'|'unknown'

type FlightProcessDocument={
  version:1
  payment:{
    type:PaymentType
    contractTotal:number
    bankAmount:number
    travelCardUsed:boolean
    travelCardAmount:number
    travelCardNumber:string
    recordedAt:string
  }
  issue:{
    provider:string
    status:'pending'|'success'|'failed'|'unknown'
    pnr:string
    ticketNumbers:string[]
    message:string
    response:any
    attemptedAt:string
  }
  refund?:{
    status:ProcessStatus
    amount:number
    response:any
    error:string
    attemptedAt:string
  }
  safarCard?:{
    status:ProcessStatus
    deductedAmount:number
    response:any
    error:string
    attemptedAt:string
  }
  updatedAt:string
}

type ContractSaveResult={
  success:boolean
  contract:any
  error:string
  step:string
}
const getBankPaymentDetails=(
  session:PaymentSession
):BankPaymentDetails=>{
  return{
    amount:Math.floor(
      Number(
        route.query.amount||
        session?.payableAmount||
        0
      )
    ),

    rrn:String(
      route.query.rrn||
      route.query.retrievalReferenceNumber||
      ''
    ).trim(),

    traceNo:String(
      route.query.traceNo||
      route.query.systemTraceAuditNumber||
      ''
    ).trim(),

    paymentId:String(
      route.query.paymentId||
      ''
    ).trim(),

    token:String(
      route.query.token||
      ''
    ).trim()
  }
}
const successfulBankDetails = computed(() => {
  if (!isBankPayment.value) {
    return null
  }

  const storedPaymentId = String(
    contractData.value?.paymentId || ''
  ).trim()

  const paymentParts =
    storedPaymentId.split('-')

  const rrn = String(
    route.query.rrn ||
    route.query.retrievalReferenceNumber ||
    paymentParts[1] ||
    ''
  ).trim()

  const traceNo = String(
    route.query.traceNo ||
    route.query.systemTraceAuditNumber ||
    paymentParts[2] ||
    ''
  ).trim()

  if (!rrn && !traceNo) {
    return null
  }

  return {
    rrn,
    traceNo
  }
})
const updateContract = async (
  contract: any
): Promise<any> => {

  contract.reduceFlightLoad = null
  contract.reduceHotelLoad = null

  const session = paymentInfo.value
  if (session) applyFlightJsonContractFields(contract, session)

  if (contract.confirmStatus === 'confirm') {
    contract.paymentType = isBankPayment.value ? 0 : 2
  }

  console.log('Contract payment update:', {
    contractId: contract.id,
    paymentMethod: session?.type,
    confirmStatus: contract.confirmStatus,
    paymentType: contract.paymentType
  })

  const isHotel =
    contract?.hotel === true ||
    paymentInfo.value?.bookingType === 'hotel'

  // مقدار stayNights در پاسخ GET
  // به nights در درخواست Update تبدیل می‌شود.
  if (isHotel && Array.isArray(contract.contractRoutes)) {
    contract.contractRoutes = contract.contractRoutes.map(
      (route: any) => ({
        ...route,
        nights:
          route.stayNights != null
            ? Number(route.stayNights)
            : route.nights
      })
    )
  }

  // فقط برای بررسی مقدار، بدون نمایش اطلاعات مسافر
  if (isHotel) {
    console.table(
      contract.contractRoutes?.map((route: any) => ({
        routeId: route.id,
        stayNights: route.stayNights,
        nights: route.nights
      }))
    )
  }

  const response = await $fetch<any>(
    'https://api.ahuan.ir/api/Contract/update',
    {
      method: 'PUT',
      body: contract,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  )

  if (
    response?.success === false ||
    response?.error
  ) {
    throw new Error(
      response?.message ||
      'ذخیره اطلاعات قرارداد ناموفق بود.'
    )
  }

  const responseData = response?.data

  if (
    responseData &&
    typeof responseData === 'object' &&
    !Array.isArray(responseData)
  ) {
    return {
      ...contract,
      ...responseData,

      // حفظ nights حتی اگر پاسخ Update آن را null برگرداند
      contractRoutes:
        Array.isArray(responseData.contractRoutes)
          ? responseData.contractRoutes.map(
              (route: any, index: number) => {

                const previousRoute =
                  contract.contractRoutes?.find(
                    (item: any) =>
                      item.id === route.id
                  ) || contract.contractRoutes?.[index]

                return {
                  ...route,
                  nights:
                    route.nights ??
                    previousRoute?.nights
                }
              }
            )
          : contract.contractRoutes,

      contractPassengers:
        Array.isArray(responseData.contractPassengers)
          ? responseData.contractPassengers
          : contract.contractPassengers,

      contractBuses:
        Array.isArray(responseData.contractBuses)
          ? responseData.contractBuses : contract.contractBuses,

      contractFlights:
        Array.isArray(responseData.contractFlights)
          ? responseData.contractFlights
          : contract.contractFlights
    }
  }

  return contract
}
const failedSaveSteps=ref<string[]>([])

const trySaveContractStep=async(
  contract:any,
  step:string
):Promise<ContractSaveResult>=>{
  try{
    const updatedContract=await updateContract(contract)

    return{
      success:true,
      contract:updatedContract,
      error:'',
      step
    }
  }catch(error:any){
    const message=
      error?.data?.message||
      error?.data?.title||
      error?.message||
      'خطا در ذخیره قرارداد'

    if(!failedSaveSteps.value.includes(step)){
      failedSaveSteps.value.push(step)
    }

    console.error(
      `Contract update failed at ${step}:`,
      error
    )

    /*
     * همان contract تغییرکرده برمی‌گردد؛
     * اطلاعات روی حافظه باقی می‌ماند.
     */
    return{
      success:false,
      contract,
      error:message,
      step
    }
  }
}
const verifyAndApplyBankPayment=async(
  session:PaymentSession,
  contract:any
):Promise<any>=>{
  const bankCode=String(
    route.query.code||''
  ).trim()

  if(bankCode==='17'){
    statusStep.value='BANK_FAILED'

    throw new Error(
      'عملیات پرداخت به‌علت انصراف از خرید لغو شد.'
    )
  }

  if(bankCode!=='00'){
    statusStep.value='BANK_FAILED'

    throw new Error(
      'عملیات پرداخت توسط بانک موفق اعلام نشد.'
    )
  }

  const bank=
    getBankPaymentDetails(
      session
    )

  if(
    !bank.rrn||
    !bank.traceNo||
    !bank.token||
    !bank.paymentId
  ){
    statusStep.value='BANK_FAILED'

    throw new Error(
      'پارامترهای بازگشتی بانک کامل نیست.'
    )
  }

  let verifyResponse:any

  try{
    verifyResponse=
      await verifyBank({
        systemTraceAuditNumber:
          bank.traceNo,

        retrievalReferenceNumber:
          bank.rrn,

        token:
          bank.token
      })
  }catch{
    statusStep.value='BANK_FAILED'

    throw new Error(
      'خطا در ارتباط با سرور برای تأیید تراکنش بانکی.'
    )
  }

  const verified=
    verifyResponse===true||
    verifyResponse?.data===true||
    verifyResponse?.success===true||
    verifyResponse?.verified===true

  if(!verified){
    statusStep.value='BANK_FAILED'

    throw new Error(
      'تراکنش بانکی توسط بانک تأیید نشد.'
    )
  }

  /*
   * ساختار موردنظر:
   * amount-rrn-traceNo-paymentId
   */
  contract.paymentId=[
  bank.amount,
  bank.rrn,
  bank.traceNo,
  bank.paymentId
].join('-')

if(session.bookingType!=='hotel'){
 applyPaymentToFlightJson(
  contract,
  session
 )
}

return contract
}
const calculatePaymentSettlement=(
  session:PaymentSession,
  contract:any,
  issueResults:any[]
):PaymentSettlement=>{
  const flights=Array.isArray(
    contract?.contractFlights
  )
    ?contract.contractFlights
    :[]

  const departurePrice=Math.max(
    Number(contract?.totalPrice||0),
    0
  )

  const returnPrice=Math.max(
    Number(contract?.totalPrice2||0),
    0
  )

  const contractTotal=
    departurePrice+
    returnPrice

  if(
    !flights.length||
    contractTotal<=0
  ){
    throw new Error(
      'قیمت یا اطلاعات پروازهای قرارداد معتبر نیست.'
    )
  }

  let successfulAmount=0

  flights.forEach(
    (flight:any,index:number)=>{
      const price=
        index===0
          ?departurePrice
          :returnPrice

      const result=
        issueResults.find(
          (item:any)=>
            String(item?.flightId)===
            String(flight?.id)
        )

      if(result?.success===true){
        successfulAmount+=price
      }
    }
  )

  // GET ممکن است مبلغ رفت و برگشت را تجمیع کند؛ فقط در نیرا
  // و در صدور بخشی از مسیرها، مبلغ را از PNR و قیمت مسافر می‌خوانیم.
  if (flights.every((f:any) => niraPnr(f.flightSupplier) === 'NIRA') && flights.length > 1) {
    const succeeded = flights.filter((f:any) => issueResults.some((r:any) =>
      String(r.flightId) === String(f.id) && r.success === true))
    if (succeeded.length === flights.length) successfulAmount = contractTotal
    else if (succeeded.length === 0) successfulAmount = 0
    else {
      const passengers: any[] = Array.isArray(contract.contractPassengers) ? contract.contractPassengers : []
      let sum = 0
      let confirmed = 0
      let valid = passengers.length > 0
      for (const flight of flights) {
        for (const passenger of passengers) {
          const direction = getNiraPassengerDirection(contract, flight, passenger)
          const raw = direction ? passenger[`${direction}TicketPrice`] : null
          const amount = Number(raw)
          if (raw == null || raw === '' || !Number.isSafeInteger(amount) || amount < 0) { valid = false; continue }
          sum += amount
          if (succeeded.includes(flight)) confirmed += amount
        }
      }
      if (!valid || sum !== contractTotal) throw new Error('تفکیک مبلغ مسیرهای نیرا برای تسویه معتبر نیست؛ خرید را تکرار نکنید و با پشتیبانی تماس بگیرید.')
      successfulAmount = confirmed
    }
  }

  successfulAmount=Math.min(
    successfulAmount,
    contractTotal
  )

  const failedAmount=
    contractTotal-
    successfulAmount

  if(session.type==='agency'||session.type==='credit'){
    return{
      contractTotal,
      successfulAmount,
      failedAmount,
      bankPaid:0,
      travelCardPaid:0,
      bankUsed:0,
      travelCardUsed:0,
      bankRefund:0,
      travelCardUnused:0
    }
  }

  const travelCardPaid=
    session.travelCardUsed
      ?Math.min(
          Math.max(
            Number(
              session.travelCardAmount||0
            ),
            0
          ),
          contractTotal
        )
      :0

  const bankPaid=Math.min(
    Math.max(
      Number(
        session.payableAmount||0
      ),
      0
    ),
    contractTotal-travelCardPaid
  )

  /*
   * پرداخت فقط سفرکارت
   */
  if(
    session.type==='travelcard'||
    bankPaid===0
  ){
    const travelCardUsed=Math.min(
      successfulAmount,
      travelCardPaid
    )

    return{
      contractTotal,
      successfulAmount,
      failedAmount,
      bankPaid:0,
      travelCardPaid,
      bankUsed:0,
      travelCardUsed,
      bankRefund:0,
      travelCardUnused:
        travelCardPaid-
        travelCardUsed
    }
  }

  /*
   * پرداخت فقط درگاه
   */
  if(
    session.type==='gateway'||
    travelCardPaid===0
  ){
    const bankUsed=Math.min(
      successfulAmount,
      bankPaid
    )

    return{
      contractTotal,
      successfulAmount,
      failedAmount,
      bankPaid,
      travelCardPaid:0,
      bankUsed,
      travelCardUsed:0,
      bankRefund:
        bankPaid-bankUsed,
      travelCardUnused:0
    }
  }

  /*
   * پرداخت ترکیبی:
   * تقسیم متناسب بین درگاه و سفرکارت
   */
  const bankRatio=
    bankPaid/contractTotal

  let bankUsed=Math.round(
    successfulAmount*
    bankRatio
  )

  bankUsed=Math.min(
    bankUsed,
    bankPaid,
    successfulAmount
  )

  const travelCardUsed=Math.min(
    successfulAmount-bankUsed,
    travelCardPaid
  )

  return{
    contractTotal,
    successfulAmount,
    failedAmount,
    bankPaid,
    travelCardPaid,
    bankUsed,
    travelCardUsed,
    bankRefund:Math.max(
      bankPaid-bankUsed,
      0
    ),
    travelCardUnused:Math.max(
      travelCardPaid-
      travelCardUsed,
      0
    )
  }
}
const getFailedFlightIds=(
  issueResults:any[]
):Set<string>=>{
  return new Set(
    issueResults
      .filter(x=>x?.success!==true)
      .map(x=>String(x?.flightId))
  )
}

const markRefundPending=(
  contract:any,
  session:PaymentSession,
  issueResults:any[],
  amount:number
)=>{
  const failedIds=getFailedFlightIds(issueResults)

  for(const flight of contract?.contractFlights||[]){
    if(!failedIds.has(String(flight?.id)))continue

    const document=readFlightDocument(flight,session)

    document.refund={
      status:'pending',
      amount:Math.floor(Number(amount||0)),
      response:null,
      error:'',
      attemptedAt:new Date().toISOString()
    }

    writeFlightDocument(flight,document)
  }
}

const applyRefundResultToFlightJson=(
  contract:any,
  session:PaymentSession,
  issueResults:any[],
  result:RefundResult
)=>{
  const failedIds=getFailedFlightIds(issueResults)

  for(const flight of contract?.contractFlights||[]){
    if(!failedIds.has(String(flight?.id)))continue

    const document=readFlightDocument(flight,session)

    document.refund={
      status:result.attempted
        ?result.success
          ?'success'
          :'failed'
        :'not-required',
      amount:result.amount,
      response:result.response,
      error:result.error,
      attemptedAt:new Date().toISOString()
    }

    writeFlightDocument(flight,document)
  }
}
const applySafarCardResultToFlightJson=(
  contract:any,
  session:PaymentSession,
  issueResults:any[],
  result:SafarCardUpdateResult,
  deductedAmount:number
)=>{
  const successfulIds=new Set(
    issueResults
      .filter(x=>x?.success===true)
      .map(x=>String(x?.flightId))
  )

  for(const flight of contract?.contractFlights||[]){
    if(!successfulIds.has(String(flight?.id)))continue

    const document=readFlightDocument(flight,session)

    document.safarCard={
      status:result.attempted
        ?result.success
          ?'success'
          :'failed'
        :'not-required',
      deductedAmount:Math.floor(
        Number(deductedAmount||0)
      ),
      response:result.response,
      error:result.error,
      attemptedAt:new Date().toISOString()
    }

    writeFlightDocument(flight,document)
  }
}
const refundBankPayment=async(
  contract:any,
  amount:number
):Promise<RefundResult>=>{
    if(!REFUND_ENABLED){
    return{
      attempted:false,
      success:true,
      amount:0,
      response:null,
      error:''
    }
  }
  const paymentId=String(
    contract?.paymentId||''
  ).trim()

 const[
  amountPart,
  rrnPart,
  traceNoPart,
  ...requestIdParts
]=paymentId.split('-')

const originalAmount=Number(
  amountPart||0
)

const rrn=String(
  rrnPart||''
).trim()

const traceNo=String(
  traceNoPart||''
).trim()

const requestId=requestIdParts
  .join('-')
  .trim()

  const refundAmount=Math.floor(
    Number(amount||0)
  )

  if(refundAmount<=0){
    return{
      attempted:false,
      success:true,
      amount:0,
      response:null,
      error:''
    }
  }

  if(
    !rrn||
    !traceNo||
    !requestId
  ){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:null,
      error:
        'اطلاعات تراکنش بانکی برای استرداد کامل نیست.'
    }
  }

  if(
    originalAmount>0&&
    refundAmount>originalAmount
  ){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:null,
      error:
        'مبلغ استرداد بیشتر از مبلغ پرداخت‌شده است.'
    }
  }

  try{
    const response=await $fetch<any>(
      'REFUND_API_URL',
      {
        method:'POST',
        body:{
          rrn,
          amount:refundAmount,
          stan:traceNo,
          terminal:'08102574',
          acceptor:'992180008102574',
          requestId,
          isSettled:false,
          checkdate:''
        },
        headers:{
          'Content-Type':'application/json'
        }
      }
    )

    const success=
      response===true||
      response?.data===true||
      response?.success===true

    return{
      attempted:true,
      success,
      amount:refundAmount,
      response,
      error:success
        ?''
        :response?.message||
          'استرداد بانکی ناموفق بود.'
    }
  }catch(error:any){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:error?.data||null,
      error:
        error?.data?.message||
        error?.message||
        'خطا در استرداد وجه'
    }
  }
}
const markHotelIncomplete=async(
 contract:any,
 step:string
)=>{
 contract.ticketStatus='incomplete'
 contract.confirmStatus='incomplete'
 contract.reduceFlightLoad=null
 contract.reduceHotelLoad=null

 const save=
  await trySaveContractStep(
   contract,
   step
  )

 contractData.value=
  save.contract

 return save
}

const bookHotelRoom = async (
  contract: any,
  session: PaymentSession
) => {
  console.log(
    'BOOK HOTEL CONTRACT:',
    contract
  )

  console.log(
    'BOOK HOTEL SESSION:',
    session?.hotel
  )

  try {
    const routes =
      Array.isArray(contract?.contractRoutes)
        ? contract.contractRoutes
        : []

    const selectedRooms =
      Array.isArray(session?.hotel?.rooms)
        ? session.hotel.rooms
        : []

    for (const routeItem of routes) {

      const selectedRoom =
        selectedRooms.find(
          item =>
            Number(item?.roomId) ===
            Number(routeItem?.roomId)
        )

      const count = Math.max(
        1,
        Number(selectedRoom?.count || 1)
      )

      await $fetch(
        'https://api.ahuan.ir/api/Hotel/room/book',
        {
          method: 'PUT',

          body: {
            roomId: routeItem.roomId,

            checkIn: new Date(
              routeItem.checkIn
            ).toISOString(),

            checkOut: new Date(
              routeItem.checkOut
            ).toISOString(),

            amount: count
          }
        }
      )
    }

    console.log(
      'Hotel room booked successfully'
    )
  }
  catch (error) {
    console.error(
      'Hotel booking failed:',
      error
    )
  }
}

const refundHotelBankPayment=async(
 session:PaymentSession,
 contract:any
)=>{
   if(!REFUND_ENABLED){
  return null
 }
 if(
  session.type!=='gateway'&&
  session.type!=='travelcard-gateway'
 ){
  return null
 }

 const amount=Math.floor(
  Number(session.payableAmount||0)
 )

 if(amount<=0){
  return null
 }

 return await refundBankPayment(
  contract,
  amount
 )
}

// SnappTrip confirmation: keep provider result on the matching ContractHotel.
type SnappTripConfirmState = 'confirmed' | 'failed' | 'pending_verification'

const isSnappTripContract = (contract: any): boolean =>
  Array.isArray(contract?.contractHotels) &&
  contract.contractHotels.some((hotel: any) =>
    String(hotel?.source || '').trim().toUpperCase() === 'SNAPPTRIP'
  )

const readSnappTripResult = (hotel: any): any | null => {
  try {
    const parsed = JSON.parse(String(hotel?.description || ''))
    return parsed?.provider === 'SNAPPTRIP' ? parsed : null
  } catch {
    return null
  }
}

const getSnappTripErrorMessage = (error: any): string =>
  String(
    error?.data?.error?.message ||
    error?.data?.message ||
    error?.data?.title ||
    error?.message ||
    'تأیید رزرو اسنپ‌تریپ ناموفق بود.'
  )

const confirmSnappTripBooking = async (reservationCode: string): Promise<any> => {
  return await $fetch<any>(
    `https://api.ahuan.ir/api/SnappTrip/booking/${encodeURIComponent(reservationCode)}/confirm`,
    { method: 'POST', retry: 0 }
  )
}

const processSnappTripConfirm = async (contract: any): Promise<void> => {
  const hotels: any[] = (contract?.contractHotels || []).filter(
    (hotel: any) => String(hotel?.source || '').trim().toUpperCase() === 'SNAPPTRIP'
  )
  if (hotels.length !== 1) {
    throw new Error('تأیید اسنپ‌تریپ برای قرارداد با دقیقاً یک رزرو اسنپ‌تریپ پشتیبانی می‌شود.')
  }

  const hotel = hotels[0]
  const reservationCode = String(contract?.mainContractNo || '').trim()
  const previous = readSnappTripResult(hotel)

  // A confirmed booking must not be confirmed twice on page refresh.
  if (previous?.status === 'confirmed' &&
      String(previous?.reservationCode || '') === reservationCode &&
      String(contract?.confirmStatus || '').toLowerCase() === 'confirm') {
    statusStep.value = 'SUCCESS'
    return
  }

  // After a timeout the provider state is unknown. Do not send a second POST automatically.
  if (previous?.status === 'pending_verification') {
    throw new Error('وضعیت تأیید قبلی اسنپ‌تریپ نامشخص است؛ پیش از تکرار درخواست، وضعیت رزرو را از پشتیبانی بررسی کنید.')
  }

  let providerResponse: any = null
  let state: SnappTripConfirmState = 'failed'
  let message = ''

  if (!reservationCode) {
    message = 'کد رزرو اسنپ‌تریپ در mainContractNo ثبت نشده است.'
  } else {
    try {
      providerResponse = await confirmSnappTripBooking(reservationCode)
      const result = providerResponse?.data ?? providerResponse
      const responseCode = String(result?.reservation_code || '').trim()
      const confirmed = String(result?.state || '').toLowerCase() === 'confirmed'
      if (confirmed && responseCode === reservationCode) {
        state = 'confirmed'
        message = 'رزرو اسنپ‌تریپ با موفقیت تأیید شد.'
      } else {
        state = 'failed'
        message = confirmed
          ? 'کد رزرو در پاسخ اسنپ‌تریپ با کد قرارداد مطابقت ندارد.'
          : String(result?.note || result?.message || 'اسنپ‌تریپ رزرو را تأیید نکرد.')
      }
    } catch (error: any) {
      providerResponse = error?.data ?? null
      message = getSnappTripErrorMessage(error)
      // A network/timeout/5xx error cannot prove the booking was rejected.
      const httpStatus = Number(error?.statusCode || error?.status || error?.response?.status || 0)
      state = (!httpStatus || httpStatus >= 500 || httpStatus === 408 || httpStatus === 429)
        ? 'pending_verification' : 'failed'
    }
  }


const sessionTotalPrice = Number(
  paymentInfo.value?.totalPrice
)

const validSessionTotalPrice =
  Number.isFinite(sessionTotalPrice) &&
  sessionTotalPrice > 0

const previousTotalPrice = Number(
  previous?.totalPrice
)

const totalPrice = validSessionTotalPrice
  ? sessionTotalPrice
  : Number.isFinite(previousTotalPrice) && previousTotalPrice > 0
    ? previousTotalPrice
    : null

hotel.description = JSON.stringify({
  provider: 'SNAPPTRIP',
  version: 1,

  originalDescription:
    previous?.originalDescription ??
    (previous ? '' : String(hotel.description || '')),

  reservationCode,
  status: state,
  message,

  // قیمت نهایی قرارداد از سشن پرداخت
  totalPrice,

  // پاسخ اصلی اسنپ‌تریپ بدون تغییر
  response: providerResponse,

  attemptedAt: new Date().toISOString(),

  ...(previous?.settlement
    ? { settlement: previous.settlement }
    : {})
})


  contract.confirmStatus = state === 'confirmed' ? 'confirm' : 'incomplete'
  contract.ticketStatus = state === 'confirmed' ? 'confirm' : 'incomplete'
  contract.reduceFlightLoad = null
  contract.reduceHotelLoad = null

  const save = await trySaveContractStep(contract, `snapptrip-${state}`)
  contractData.value = save.contract
  if (!save.success) {
    throw new Error(`نتیجه تأیید اسنپ‌تریپ دریافت شد، اما ذخیره قرارداد ناموفق بود: ${save.error}`)
  }
  if (state !== 'confirmed') {
    // Only a definitive provider rejection produces a failure SMS.
    // Timeout/network failures remain incomplete but are NOT confirmed rejections.
    if (state === 'failed') {
      await sendHotelSms(contractData.value, getPaymentSession()!, 'failed')
    }
    throw new Error(state === 'pending_verification'
      ? `وضعیت رزرو اسنپ‌تریپ نامشخص است و نیاز به استعلام دارد. ${message}`
      : message)
  }
  statusStep.value = 'SUCCESS'
  toast.success('رزرو اسنپ‌تریپ با موفقیت قطعی شد.')
}

const processHotelVerify=async(
 session:PaymentSession
)=>{
 let bankVerified=false

 try{
  /*
   * 1) پرداخت بانکی
   */
  if(
   session.type==='gateway'||
   session.type==='travelcard-gateway'
  ){
   try{
    contractData.value=
     await verifyAndApplyBankPayment(
      session,
      contractData.value
     )

    bankVerified=true
   }catch(error){
    /*
     * خود پرداخت ناموفق بوده:
     * قرارداد incomplete می‌شود.
     */
    await markHotelIncomplete(
     contractData.value,
     'hotel-payment-failed'
    )

    throw error
   }

   /*
    * Bank موفق است.
    * paymentId همین‌جا روی Contract قرار گرفته.
    * حالا سریعاً ذخیره‌اش می‌کنیم.
    */
   const bankSave=
    await trySaveContractStep(
     contractData.value,
     'hotel-bank-verify'
    )

   contractData.value=
    bankSave.contract

   if(!bankSave.success){
    /*
     * پول از بانک گرفته شده ولی
     * paymentId روی Contract ذخیره نشده.
     */
    const refund=
     await refundHotelBankPayment(
      session,
      contractData.value
     )

    await markHotelIncomplete(
     contractData.value,
     'hotel-bank-save-failed'
    )

    statusStep.value='ISSUE_FAILED'

    throw new Error(
     refund?.success
      ?'پرداخت انجام شد اما ثبت اطلاعات پرداخت قرارداد ناموفق بود و مبلغ بانکی برای استرداد ارسال شد.'
      :'پرداخت انجام شد اما ثبت اطلاعات پرداخت قرارداد ناموفق بود.'
    )
   }
  }

  /*
   * SnappTrip ONLY: confirm booking before any SafarCard deduction.
   * Leave the existing Ahuan hotel payment/booking flow unchanged.
   */
  if(isSnappTripContract(contractData.value)){
   await processSnappTripConfirm(contractData.value)
   // Booking confirmation is independent of SafarCard settlement.
   // Never downgrade an already confirmed booking if the card service fails.
   statusStep.value='SUCCESS'
   const snappHotel=(contractData.value?.contractHotels||[]).find(
    (hotel:any)=>String(hotel?.source||'').trim().toUpperCase()==='SNAPPTRIP'
   )
   const previousResult=readSnappTripResult(snappHotel)||{}
   const previousSettlement=previousResult?.settlement?.travelCard
   const needsTravelCard=session.type==='travelcard'||session.type==='travelcard-gateway'
   if(needsTravelCard){
    const travelCardAmount=Math.floor(Number(session.travelCardAmount||0))
    let safarCardResult:SafarCardUpdateResult
    // A prior attempt may have deducted the card even if its response was lost.
    // Do not repeat an already recorded attempt on page refresh.
    if(previousSettlement?.attempted===true){
     safarCardResult={
      attempted:true,
      success:previousSettlement.status==='success',
      response:null,
      error:previousSettlement.error||'وضعیت کسر سفرکارت قبلاً ثبت شده است.'
     }
    }else if(!Number.isFinite(travelCardAmount)||travelCardAmount<=0){
     safarCardResult={attempted:false,success:false,response:null,error:'مبلغ سفرکارت معتبر نیست.'}
    }else{
     safarCardResult=await updateSafarCardAfterIssue(session,contractData.value,travelCardAmount)
    }
    const settled=safarCardResult.success===true && safarCardResult.attempted===true
    if(!settled){
     hotelSettlementWarning.value='کسر اعتبار سفرکارت تأیید نشد و وضعیت تسویه نیازمند بررسی است. '+(safarCardResult.error||'')
    }
    if(snappHotel){
     const current=readSnappTripResult(snappHotel)||previousResult
     snappHotel.description=JSON.stringify({
      ...current,
      settlement:{
       ...(current?.settlement||{}),
       travelCard:{
        status:settled?'success':'unknown',
        attempted:previousSettlement?.attempted===true || safarCardResult.attempted,
        amount:travelCardAmount,
        error:settled?'':safarCardResult.error,
        updatedAt:new Date().toISOString()
       }
      }
     })
     const settlementSave=await trySaveContractStep(contractData.value,'snapptrip-safarcard-settlement')
     contractData.value=settlementSave.contract
     if(!settlementSave.success){
      hotelSettlementWarning.value=(hotelSettlementWarning.value+' ثبت وضعیت تسویه در قرارداد نیز ناموفق بود؛ لطفاً با پشتیبانی تماس بگیرید.').trim()
      console.error('SnappTrip settlement save failed:',settlementSave.error)
     }
    }
   }
   if(session.type==='credit'){
    try { await updateCreditAfterIssue(contractData.value, creditContractAmount(contractData.value)) }
    catch(error:any){ hotelSettlementWarning.value=error?.message || 'تسویه اعتبار حساب تأیید نشد.'; console.error('Credit settlement failed:',error) }
   }
   // Always send booking confirmation even if the SafarCard settlement failed.
   await sendHotelSms(contractData.value,session,'success')
   failedSaveSteps.value=[]
   statusStep.value='SUCCESS'
   toast.success('رزرو اسنپ‌تریپ با موفقیت قطعی شد.')
   return
  }

  /*
   * 2) سفرکارت
   */
  if(
   session.type==='travelcard'||
   session.type==='travelcard-gateway'
  ){
   const travelCardAmount=
    Math.floor(
     Number(
      session.travelCardAmount||0
     )
    )

   if(travelCardAmount<=0){
    if(bankVerified){
     await refundHotelBankPayment(
      session,
      contractData.value
     )
    }

    await markHotelIncomplete(
     contractData.value,
     'hotel-travelcard-invalid'
    )

    statusStep.value='ISSUE_FAILED'

    throw new Error(
     'مبلغ سفرکارت معتبر نیست.'
    )
   }

   const safarCardResult=
    await updateSafarCardAfterIssue(
     session,
     contractData.value,
     travelCardAmount
    )

   if(!safarCardResult.success){
    /*
     * در حالت ترکیبی بانک قبلاً موفق بوده،
     * بنابراین سهم بانک Refund می‌شود.
     */
    if(bankVerified){
     await refundHotelBankPayment(
      session,
      contractData.value
     )
    }

    await markHotelIncomplete(
     contractData.value,
     'hotel-travelcard-failed'
    )

    statusStep.value='ISSUE_FAILED'

    throw new Error(
     safarCardResult.error||
     'کسر اعتبار سفرکارت ناموفق بود.'
    )
   }
  }

  /*
   * 3) تمام عملیات پرداخت موفق است.
   * قرارداد هتل Confirm می‌شود.
   */
  contractData.value.ticketStatus=
   'confirm'

  contractData.value.confirmStatus=
   'confirm'

  contractData.value.reduceFlightLoad=
   null

  contractData.value.reduceHotelLoad=
   null

  /*
   * 4) Update نهایی Hotel
   */
  const finalSave=
   await trySaveContractStep(
    contractData.value,
    'hotel-final'
   )

  contractData.value=
   finalSave.contract

  if(!finalSave.success){
   /*
    * پرداخت انجام شده ولی Final Update
    * قرارداد موفق نشده.
    */
   if(bankVerified){
    await refundHotelBankPayment(
     session,
     contractData.value
    )
   }

   await markHotelIncomplete(
    contractData.value,
    'hotel-final-failed'
   )

   statusStep.value='ISSUE_FAILED'

   throw new Error(
    'پرداخت انجام شد اما ثبت نهایی قرارداد هتل ناموفق بود.'
   )
  }

  /*
   * 5) فقط بعد از Update موفق قرارداد
   * موجودی اتاق Book می‌شود.
   *
   * موفق یا ناموفق بودن این API
   * روی SUCCESS تأثیر ندارد.
   */
  await bookHotelRoom(
    contractData.value,
  session
  )
if(session.type==='credit'){
 try { await updateCreditAfterIssue(contractData.value, creditContractAmount(contractData.value)) }
 catch(error:any){ hotelSettlementWarning.value=error?.message || 'تسویه اعتبار حساب تأیید نشد.'; console.error('Credit settlement failed:',error) }
}
await sendHotelSms(
 contractData.value,
 session
)
  failedSaveSteps.value=[]

  /*
   * 6) پایان موفق
   */
  statusStep.value='SUCCESS'

  toast.success(
   'رزرو هتل با موفقیت انجام شد.'
  )

 }catch(error){
  throw error
 }
}
// Nira Bus: one PNR for all passengers. Never infer tickets from array position.
const busText=(value:any)=>String(value??'').trim()
const busError=(r:any)=>r?.success===false||r?.isSuccess===false||
  (!!busText(r?.error)&&busText(r.error).toLowerCase()!=='no error')||r?.requiresReconciliation===true
const busReservationOf=(session:PaymentSession,contract:any)=>{
  const buses=(Array.isArray(contract?.contractBuses)?contract.contractBuses:[])
    .filter((b:any)=>busText(b.providerCode).toUpperCase()==='NIRABUS')
  const passengers=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  const pnrs=[...new Set(passengers.map((p:any)=>busText(p.goTicketPNR)).filter(Boolean))]
  const sessionPnr=busText(session.busReservation?.pnr)
  const pnr=busText(sessionPnr||pnrs[0]||buses[0]?.providerPnr)
  const origin=busText(session.busReservation?.origin||buses[0]?.providerOrigin)
  const co=busText(session.busReservation?.co||buses[0]?.providerCompanyCode)
  if(!buses.length||!passengers.length||!pnr||!origin||!co)
    throw new Error('اطلاعات قرارداد اتوبوس یا PNR نیرا کامل نیست.')
  if(pnrs.some(x=>x!==pnr)||passengers.some((p:any)=>busText(p.goTicketPNR)!==pnr))
    throw new Error('PNR همه مسافران با رزرو نیرا یکسان نیست.')
  if(buses.some((b:any)=>
    (busText(b.providerPnr)&&busText(b.providerPnr)!==pnr)||
    busText(b.providerOrigin)!==origin||busText(b.providerCompanyCode)!==co))
    throw new Error('اطلاعات شرکت، مبدأ یا PNR سرویس‌های اتوبوس یکسان نیست.')
  return{pnr,origin,co,buses}
}
const busChangeStatus=async(r:ReturnType<typeof busReservationOf>,AT:'T'|'X')=>{
  const result=await $fetch<any>('https://api.ahuan.ir/api/nira-bus/change-pnr-status',{
    method:'POST',body:{origin:r.origin,co:r.co,pnr:r.pnr,AT}
  })
  if(busError(result)||busText(result?.operationStatus).toUpperCase()!=='COMPLETED')
    throw new Error(busText(result?.error||result?.message)||'نتیجه تغییر وضعیت PNR قطعی نیست.')
  if(result?.data?.pnr&&busText(result.data.pnr)!==r.pnr)
    throw new Error('PNR پاسخ تغییر وضعیت با قرارداد مطابقت ندارد.')
  return result
}
const busPnrInfo=async(r:ReturnType<typeof busReservationOf>)=>{
  const result=await $fetch<any>('https://api.ahuan.ir/api/nira-bus/pnr-info',{
    method:'GET',query:{origin:r.origin,co:r.co,pnr:r.pnr}
  })
  if(busError(result)||!result?.data||busText(result.data.pnr)!==r.pnr)
    throw new Error('اطلاعات PNR نیرا دریافت نشد یا با قرارداد مطابقت ندارد.')
  return result.data
}
const busSave=async(contract:any,step:string)=>{
  const saved=await trySaveContractStep(contract,step)
  contractData.value=saved.contract
  if(!saved.success)throw new Error(`ثبت قرارداد در مرحله ${step} ناموفق بود: ${saved.error}`)
  return saved.contract
}
const busRecordPayment=(session:PaymentSession,contract:any)=>{
  const bank=getBankPaymentDetails(session)
  if(bank.paymentId||bank.rrn||bank.traceNo)
    contract.paymentId=[bank.amount,bank.rrn,bank.traceNo,bank.paymentId].join('-')
}
const busMark=(r:ReturnType<typeof busReservationOf>,status:string,operation:string,pending:string|null=null,error:string|null=null)=>{
  for(const bus of r.buses){
    bus.providerPnr=r.pnr;bus.providerStatus=status
    bus.providerOperationStatus=operation;bus.providerPendingAction=pending;bus.lastProviderError=error
  }
}
const busSendSms=async(session:PaymentSession,contract:any)=>{
  const mobile=busText(session.mobile||contract?.userName)
  if(!/^09\d{9}$/.test(mobile))return
  const url=`https://ahuan.ir/downloadticket/${encodeContractId(contract.id)}`
  try{
    const result=await $fetch<any>('https://api.ahuan.ir/api/Auth/Send-Sms',{
      method:'POST',body:{mobile,sms:`لینک دریافت بلیت اتوبوس:
${url}
شرکت خدمات مسافرتی آهوان`}
    })
    if(result?.success===false||(result?.error&&busText(result.error).toLowerCase()!=='no error'))
      throw new Error('ارسال پیامک ناموفق بود.')
  }catch(error){console.error('Bus SMS failed:',error)}
}
// Credit belongs to the logged-in purchaser, not the SMS recipient or bus operator.
const busCreditSettlementKey=(contractId:number)=>`nira_bus_credit_${contractId}`
const busCreditWarning='بلیت اتوبوس صادر شده است، اما کسر اعتبار حساب تأیید نشد. برای پیگیری تسویه با پشتیبانی تماس بگیرید.'
const settleBusCreditAfterIssue=async(session:PaymentSession,contract:any)=>{
  if(session.type!=='credit')return
  const key=busCreditSettlementKey(session.contractId)
  try{
    const previous=sessionStorage.getItem(key)
    if(previous==='SUCCESS')return
    // Unknown/failed settlement must be reconciled, not automatically retried.
    if(previous){creditSettlementWarning.value=busCreditWarning;return}
    if(Number(contract.id)!==Number(session.contractId)||getCreditMobile()!==busText(contract.userName))
      throw new Error('مالک یا شناسه قرارداد اعتباری معتبر نیست.')
    const amount=creditContractAmount(contract)
    if(amount!==Number(session.totalPrice)||amount!==Number(session.payableAmount)||session.travelCardUsed||Number(session.travelCardAmount||0)!==0)
      throw new Error('مبلغ قرارداد با اطلاعات خرید اعتباری مطابقت ندارد.')
    sessionStorage.setItem(key,'PENDING')
    await updateCreditAfterIssue(contract,amount)
    sessionStorage.setItem(key,'SUCCESS')
  }catch(error){
    creditSettlementWarning.value=busCreditWarning
    console.error('Bus credit settlement needs reconciliation:',error)
    // A server-side idempotency guarantee is still required across devices/tabs.
    try{sessionStorage.setItem(key,'UNCONFIRMED')}catch{}
  }
}
const processBusVerify=async(session:PaymentSession)=>{
  let contract=contractData.value
  const r=busReservationOf(session,contract)
  const key=`nira_bus_final_${session.contractId}_${r.pnr}`
  const previous=sessionStorage.getItem(key)
  const bankPayment=session.type==='gateway'||session.type==='travelcard-gateway'
  const bankCode=busText(route.query.code)
  if(Number(contract?.id)!==Number(session.contractId))throw new Error('شناسه قرارداد اتوبوس معتبر نیست.')
  if(previous==='SUCCESS'||(busText(contract.ticketStatus).toLowerCase()==='confirm'&&
    (contract.contractPassengers||[]).every((p:any)=>busText(p.goTicketNumber)))){
    if(session.type==='credit'&&sessionStorage.getItem(busCreditSettlementKey(session.contractId))!=='SUCCESS')
      creditSettlementWarning.value=busCreditWarning
    statusStep.value='SUCCESS';return
  }
  if(session.type==='credit'){
    const amount=creditContractAmount(contract)
    if(getCreditMobile()!==busText(contract.userName)||amount!==Number(session.totalPrice)||
       amount!==Number(session.payableAmount)||session.travelCardUsed||Number(session.travelCardAmount||0)!==0)
      throw new Error('اطلاعات خرید اعتباری اتوبوس معتبر نیست.')
  }
  if(previous==='X'||previous==='CANCELED'){
    statusStep.value='BANK_FAILED';throw new Error('رزرو موقت اتوبوس لغو شده است.')
  }
  if(bankPayment&&bankCode!=='00'){
    // No callback or an unknown result is not proof of failed payment.
    if(!bankCode){statusStep.value='BANK_FAILED';throw new Error('نتیجه پرداخت بانکی مشخص نیست؛ از لغو رزرو خودداری شد.')}
    busRecordPayment(session,contract)
    try{
      const response=await busChangeStatus(r,'X')
      busMark(r,'CANCELED',busText(response.operationStatus))
      sessionStorage.setItem(key,'X')
    }catch(error:any){
      busMark(r,'RESERVED','Unknown','X',busText(error?.message))
      console.error('Nira bus cancel failed; temporary reservation expires automatically:',error)
    }
    contract.ticketStatus='temp-first';contract.confirmStatus='temp'
    await busSave(contract,'bus-bank-failed')
    statusStep.value='BANK_FAILED'
    throw new Error(bankCode==='17'?'پرداخت لغو شد.':'پرداخت بانکی ناموفق بود؛ وضعیت رزرو ثبت شد.')
  }
  if(bankPayment){
    try{contract=await verifyAndApplyBankPayment(session,contract)}
    catch(error){statusStep.value='BANK_FAILED';throw error}
    contract=await busSave(contract,'bus-bank-verified')
  }
  // Reconcile a previously sent T using PNR Info instead of issuing it again.
  let info:any=null
  if(previous==='T_SENT'||previous==='T_COMPLETED'){
    info=await busPnrInfo(r)
    if(busText(info.status).toUpperCase()!=='TICKETED'){
      statusStep.value='ISSUE_FAILED'
      throw new Error('')
    }
  }else{
    if(previous==='X_PENDING')throw new Error('لغو قبلی رزرو در حال بررسی است.')
    sessionStorage.setItem(key,'T_SENT')
    try{
      const response=await busChangeStatus(r,'T')
      busMark(r,'TICKETED',busText(response.operationStatus))
      sessionStorage.setItem(key,'T_COMPLETED')
    }catch(error){
      statusStep.value='ISSUE_FAILED'
      throw new Error('نتیجه تأیید نیرا نامشخص است. درخواست را تکرار نکنید؛ PNR باید بررسی شود.')
    }
    info=await busPnrInfo(r)
  }
  if(busText(info.status).toUpperCase()!=='TICKETED'){
    statusStep.value='ISSUE_FAILED'
    throw new Error(`وضعیت PNR برابر ${busText(info.status)||'نامشخص'} است.`)
  }
  const passengers=Array.isArray(contract.contractPassengers)?contract.contractPassengers:[]
  const tickets=Array.isArray(info.passengers)?info.passengers:[]
  if(!passengers.length||tickets.length!==passengers.length)
    throw new Error('تعداد مسافران نیرا با قرارداد برابر نیست.')
  const bySeat=new Map<string,any>()
  for(const ticket of tickets){
    const seat=busText(ticket.seatNo)
    if(!seat||bySeat.has(seat))throw new Error('شماره صندلی نامعتبر یا تکراری در PNR Info.')
    bySeat.set(seat,ticket)
  }
  const numbers=new Set<string>()
  for(const passenger of passengers){
    const seat=busText(passenger.goBusSeatNo)
    const ticket=bySeat.get(seat)
    const number=busText(ticket?.ticketID)
    if(!ticket||!number||numbers.has(number))
      throw new Error(`شماره بلیت صندلی ${seat||'-'} صادر نشده یا تکراری است.`)
    if(busText(ticket.refundUser)||Number(ticket.refundPenalty||0)>0||Number(ticket.refundCashPayment||0)>0||
      ['2','CANCELED','REFUNDED'].includes(busText(ticket.cancel).toUpperCase()))
      throw new Error(`صندلی ${seat} لغوشده یا مسترد است.`)
    numbers.add(number)
    passenger.goTicketPNR=r.pnr
    passenger.goTicketNumber=number
    passenger.goTicketStatus='TICKETED'
  }
  busMark(r,'TICKETED','Completed')
  contract.ticketStatus='confirm';contract.confirmStatus='confirm'
  contract=await busSave(contract,'bus-ticketed')
  sessionStorage.setItem(key,'SUCCESS')
  statusStep.value='SUCCESS'
  // Settlement is not attempted before tickets are issued and the contract is saved.
  await settleBusCreditAfterIssue(session,contract)
  if((session.type==='travelcard'||session.type==='travelcard-gateway')&&Number(session.travelCardAmount||0)>0){
    const amount=Math.floor(Number(session.travelCardAmount))
    try{
      const settlement=await updateSafarCardAfterIssue(session,contract,amount)
      if(!settlement.success||!settlement.attempted)
        throw new Error(settlement.error||'تسویه سفرکارت انجام نشد.')
    }catch(error){console.error('Bus issued but SafarCard settlement needs follow-up:',error)
      toast.error('بلیت صادر شد اما تسویه سفرکارت نیازمند پیگیری است؛ خرید را تکرار نکنید.')}
  }
  await busSendSms(session,contract)
  toast.success('بلیت اتوبوس تمام مسافران صادر شد.')
}

const processVerify=async()=>{
  loading.value=true
  errorMessage.value=''
  statusStep.value='PENDING'

  try{
    const session=
      getPaymentSession()

    if(!session){
      statusStep.value='BANK_FAILED'

      throw new Error(
        'اطلاعات پرداخت در مرورگر یافت نشد.'
      )
    }

    paymentInfo.value=session

    const contractId=Number(
      route.query.responseData||
      session.contractId
    )

    if(
      !Number.isFinite(contractId)||
      contractId<=0
    ){
      statusStep.value='BANK_FAILED'

      throw new Error(
        'شناسه قرارداد معتبر نیست.'
      )
    }

    contractData.value=
      await fetchContractDetails(
        contractId
      )
if(session.type==='credit'){
 if(Number(session.contractId)!==contractId || Number(contractData.value?.id)!==contractId) throw new Error('شناسه قرارداد معتبر نیست.')
}
if(session.bookingType==='hotel'){
 await processHotelVerify(
  session
 )
 return
}
if(session.bookingType==='bus'){
 await processBusVerify(session)
 return
}
    /*
     * فقط پرداخت‌هایی که درگاه دارند
     * باید Verify شوند.
     */
    if(
      session.type==='gateway'||
      session.type==='travelcard-gateway'
    ){
     contractData.value=
  await verifyAndApplyBankPayment(
    session,
    contractData.value
  )

const verifySave=
  await trySaveContractStep(
    contractData.value,
    'bank-verify'
  )

contractData.value=
  verifySave.contract
    }

    /*
     * آژانسی و سفرکارت مستقیم
     * بدون Verify وارد Issue می‌شوند.
     */
    const issueResult=
      await issueContractBySupplier(
        contractData.value
      )

    contractData.value=
      issueResult?.contract||
      contractData.value
const issueSave=
  await trySaveContractStep(
    contractData.value,
    'flight-issue'
  )

contractData.value=
  issueSave.contract
    const issueResults=
      Array.isArray(
        issueResult?.issueResults
      )
        ?issueResult.issueResults
        :[]

    const settlement=
      calculatePaymentSettlement(
        session,
        contractData.value,
        issueResults
      )

    console.log(
      'Payment settlement:',
      settlement
    )

    let safarCardResult:
      SafarCardUpdateResult|null=null

    let refundResult:
      RefundResult|null=null

    /*
     * عملیات مالی براساس نوع پرداخت
     */
    switch(session.type){
      case'credit':
        try { await updateCreditAfterIssue(contractData.value, settlement.successfulAmount) }
        catch (error: any) {
          creditSettlementWarning.value = 'کسر اعتبار حساب تأیید نشد.'
          console.error('Credit settlement failed:', error)
        }
        break
      case'agency':
        /*
         * بدون Verify، سفرکارت و Refund
         */
        break

      case'travelcard':
  safarCardResult=
    await updateSafarCardAfterIssue(
      session,
      contractData.value,
      settlement.travelCardUsed
    )

  applySafarCardResultToFlightJson(
    contractData.value,
    session,
    issueResults,
    safarCardResult,
    settlement.travelCardUsed
  )

  {
    const save=await trySaveContractStep(
      contractData.value,
      'safar-card'
    )

    contractData.value=save.contract
  }
  break

     case'travelcard-gateway':
  safarCardResult=
    await updateSafarCardAfterIssue(
      session,
      contractData.value,
      settlement.travelCardUsed
    )

  applySafarCardResultToFlightJson(
    contractData.value,
    session,
    issueResults,
    safarCardResult,
    settlement.travelCardUsed
  )

  {
    const save=await trySaveContractStep(
      contractData.value,
      'safar-card'
    )

    contractData.value=save.contract
  }

  if( REFUND_ENABLED &&
  settlement.bankRefund > 0){
    markRefundPending(
      contractData.value,
      session,
      issueResults,
      settlement.bankRefund
    )

    {
      const save=await trySaveContractStep(
        contractData.value,
        'refund-pending'
      )

      contractData.value=save.contract
    }

    refundResult=
      await refundBankPayment(
        contractData.value,
        settlement.bankRefund
      )

    applyRefundResultToFlightJson(
      contractData.value,
      session,
      issueResults,
      refundResult
    )

    {
      const save=await trySaveContractStep(
        contractData.value,
        'refund-result'
      )

      contractData.value=save.contract
    }
  }
  break

      case'gateway':
  if( REFUND_ENABLED &&
  settlement.bankRefund > 0){
    markRefundPending(
      contractData.value,
      session,
      issueResults,
      settlement.bankRefund
    )

    {
      const save=await trySaveContractStep(
        contractData.value,
        'refund-pending'
      )

      contractData.value=save.contract
    }

    refundResult=
      await refundBankPayment(
        contractData.value,
        settlement.bankRefund
      )

    applyRefundResultToFlightJson(
      contractData.value,
      session,
      issueResults,
      refundResult
    )

    {
      const save=await trySaveContractStep(
        contractData.value,
        'refund-result'
      )

      contractData.value=save.contract
    }
  }
  break
    }
const finalSave=
  await trySaveContractStep(
    contractData.value,
    'final'
  )

contractData.value=
  finalSave.contract

if(!finalSave.success){
  statusStep.value='ISSUE_FAILED'

  throw new Error(
    'عملیات انجام شد اما ثبت نهایی اطلاعات قرارداد ناموفق بود. لطفاً عملیات پرداخت یا صدور را مجدداً اجرا نکنید و با پشتیبانی تماس بگیرید.'
  )
}

failedSaveSteps.value=[]
   console.log(
  'SafarCard result:',
  safarCardResult
)

console.log(
  'Refund result:',
  refundResult
)

/*
 * ذخیره نهایی تمام اطلاعات انباشته‌شده
 */


/*
 * پیامک هر پرواز مستقل ارسال می‌شود.
 */
try{
  await sendContractFlightsSms(
    contractData.value,
    issueResults
  )
}catch(smsError){
  console.error(
    'Error sending contract SMS:',
    smsError
  )
}

    /*
     * صدور ناقص یا کاملاً ناموفق
     */
    if(!issueResult?.success){
      statusStep.value='ISSUE_FAILED'

      const failedFlights=
        issueResults
          .filter(
            (item:any)=>
              item?.success!==true
          )
          .map(
            (item:any)=>
              String(
                item?.flightNumber||
                item?.pnr||
                ''
              ).trim()
          )
          .filter(Boolean)
          .join('، ')

      if(
        refundResult?.attempted&&
        !refundResult.success
      ){
        throw new Error(
          `صدور ${failedFlights||'یک یا چند پرواز'} ناموفق بود و استرداد بانکی نیز با خطا مواجه شد: ${refundResult.error}`
        )
      }

      if(
        safarCardResult?.attempted&&
        !safarCardResult.success
      ){
        throw new Error(
          `صدور ${failedFlights||'یک یا چند پرواز'} ناموفق بود و کسر سهم سفرکارت بخش موفق نیز با خطا مواجه شد: ${safarCardResult.error}`
        )
      }

      const messages:string[]=[
        `صدور ${failedFlights||'یک یا چند پرواز'} ناموفق بود.`
      ]

      if(refundResult?.amount){
        messages.push(
          `مبلغ ${formatPrice(refundResult.amount)} ریال برای استرداد بانکی ارسال شد.`
        )
      }

      if(settlement.travelCardUsed>0){
        messages.push(
          `مبلغ ${formatPrice(settlement.travelCardUsed)} ریال از سفرکارت بابت پرواز صادرشده کسر شد.`
        )
      }

      if(
        session.type==='travelcard'&&
        settlement.successfulAmount===0
      ){
        messages.push(
          'هیچ مبلغی از سفرکارت کسر نشد.'
        )
      }

      throw new Error(
        messages.join(' ')
      )
    }

    /*
     * همه پروازها موفق
     */
    if(
      safarCardResult?.attempted&&
      !safarCardResult.success
    ){
      statusStep.value='ISSUE_FAILED'

      throw new Error(
        `بلیت صادر شد اما کسر اعتبار سفرکارت با خطا مواجه شد: ${safarCardResult.error}`
      )
    }

    statusStep.value='SUCCESS'

    toast.success(
      'خرید و صدور بلیت با موفقیت انجام شد.'
    )
  }catch(err:any){
    if(statusStep.value==='PENDING'){
      statusStep.value='ISSUE_FAILED'
    }

    errorMessage.value=
      err?.data?.message||
      err?.message||
      'خطای غیرمنتظره‌ای رخ داده است.'

    if(statusStep.value==='BANK_FAILED'){
      toast.error(
        errorMessage.value
      )
    }else if(statusStep.value==='ISSUE_FAILED'){
      toast.error(
        errorMessage.value
      )
    }
  }finally{
    loading.value=false
  }
}
type HotelSmsStatus = 'success' | 'failed'

const sendHotelSms = async (
  contract: any,
  session: PaymentSession | null,
  status: HotelSmsStatus = 'success'
): Promise<void> => {
  const AHUAN_ADMIN_MOBILE = '09367974439'
  const SNAPPTRIP_ADMIN_MOBILE = '' // شماره مدیر اسنپ‌تریپ را وارد کنید
  const adminMobile = isSnappTripContract(contract)
    ? SNAPPTRIP_ADMIN_MOBILE
    : AHUAN_ADMIN_MOBILE
  const buyerMobile = String(
    session?.mobile ||
    contract?.mobile ||
    contract?.contactMobile ||
    contract?.userName ||
    ''
  ).trim()

  const hotelItem = Array.isArray(contract?.contractHotels)
    ? contract.contractHotels[0]
    : null
  const sessionHotel: any = session?.hotel
  const hotelName = String(
    hotelItem?.hotelName || hotelItem?.name || hotelItem?.hotel?.name ||
    hotelItem?.hotel?.hotelName || contract?.hotelName ||
    sessionHotel?.hotelName || sessionHotel?.name || ''
  ).trim()
  const hotelLine = hotelName ? `نام هتل: ${hotelName}\n` : ''

  const contractId = Number(contract?.id || session?.contractId || 0)
  if (!contractId) {
    console.error('Hotel SMS: ContractId not found')
    return
  }

  const voucherUrl = `${window.location.origin}/downloadticket/${encodeContractId(contractId)}`
  const passengers = Array.isArray(contract?.contractPassengers)
    ? contract.contractPassengers
    : []
  const passengerText = passengers.map((passenger: any) =>
    `${passenger?.codeMelli || ''} به‌نام ${(passenger?.lName || '').toUpperCase()}/${(passenger?.fName || '').toUpperCase()}`
  ).join('\n')

  const buyerSms = status === 'success'
    ? `
لینک دانلود واچر:
${voucherUrl}
با آرزوی سفری خوش
شرکت خدمات مسافرتی آهوان`
    : `مسافر گرامی،
متأسفانه رزرو هتل شما انجام نشد.

شماره قرارداد: ${contractId}
${hotelLine}
لطفاً جهت بررسی وضعیت رزرو و پرداخت با پشتیبانی آهوان تماس بگیرید.

شرکت خدمات مسافرتی آهوان`

  const sendSms = async (mobile: string, sms: string, recipient: string) => {
    try {
      const response = await $fetch<any>('https://api.ahuan.ir/api/Auth/Send-Sms', {
        method: 'POST',
        body: { mobile, sms }
      })
      if (response?.success === false || response?.error) {
        throw new Error(response?.message || 'سرویس پیامک ارسال را ناموفق اعلام کرد.')
      }
    } catch (error) {
      console.error(`Hotel ${recipient} SMS failed:`, error)
    }
  }

  // Preserve the existing admin notification only for successful bookings.
  if (status === 'success' && adminMobile) {
    const adminSms = `رزرو جدید

شماره قرارداد: ${contractId}
${hotelLine}
لینک دانلود واچر:
${voucherUrl}`
    await sendSms(adminMobile, adminSms, 'admin')
  }

  if (buyerMobile && (!adminMobile || buyerMobile !== adminMobile)) {
    await sendSms(buyerMobile, buyerSms, 'buyer')
  } else if (!buyerMobile) {
    console.error('Hotel SMS: Buyer mobile not found')
  }
}
const isBusBooking=computed(()=>paymentInfo.value?.bookingType==='bus')
const isHotelBooking=computed(
 ()=>paymentInfo.value?.bookingType==='hotel'
)
onMounted(() => {
  processVerify()
})


const getDownloadTicketRoute = (
  contractId: number | string | null | undefined
): string => {
  const encodedContractId =
    encodeContractId(contractId)

  if (!encodedContractId) {
    return '/'
  }

  return `/downloadticket/${encodedContractId}`
}
</script>
