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
            {{ issueReviewRequired
              ? 'وضعیت صدور نیازمند بررسی است'
              : isHotelBooking ? 'خطا در تأیید رزرو هتل' : 'خطا در صدور بلیت' }}
          </h1>

          <p class="mb-4 text-gray-700">
            {{ errorMessage }}
          </p>

          <div
            class="mb-4 rounded-lg bg-orange-50 p-4 text-right text-sm text-gray-700"
          >
            <p
              v-if="issueReviewRequired"
              class="font-semibold leading-relaxed text-orange-800"
            >
              نتیجه صدور همه پروازها هنوز تأیید نشده است. لطفاً پرداخت یا خرید را تکرار نکنید و جهت پیگیری با پشتیبانی تماس بگیرید.
            </p>
            <p
              v-else-if="isBankPayment"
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
const issueReviewRequired = ref(false)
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
  const now = new Date().toISOString()
  const initialIssue: FlightProcessDocument['issue'] = {
    provider:String(flight?.flightSupplier||'').trim().toUpperCase(),
    status:'pending',
    pnr:String(flight?.pnr||'').trim(),
    ticketNumbers:[],
    message:'',
    response:null,
    attemptedAt:''
  }

  const initial: FlightProcessDocument = {
    version:1,
    payment:createPaymentSnapshot(session),
    issue:initialIssue,
    updatedAt:now
  }

  const raw = flight?.flightJson
  if (raw == null || raw === '') return initial

  try{
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw

    // Snapshot ثبت‌شده در Add/Reserve حتی اگر version/issue نداشته
    // باشد باید حفظ شود: fare, refundRules, searchOffer, finalPricing,
    // providerPnr, referenceId و تمام متادیتای قبلی.
    if(parsed && typeof parsed === 'object' && !Array.isArray(parsed)){
      const existingIssue = parsed.issue
      const validIssue = existingIssue && typeof existingIssue === 'object' &&
        !Array.isArray(existingIssue) &&
        ['pending','success','failed','unknown'].includes(existingIssue.status)
      return {
        ...initial,
        ...parsed,
        version:1,
        payment:parsed.payment || initial.payment,
        issue:validIssue
          ? { ...initialIssue, ...existingIssue }
          : existingIssue != null
            ? { ...initialIssue, status:'unknown', message:'ساختار نتیجه صدور قبلی قابل تأیید نیست.', response:existingIssue }
            : initialIssue,
        updatedAt:parsed.updatedAt || now
      }
    }

    // سازگاری با flightJson قدیمی نیرا.
    if(Array.isArray(parsed)){
      const ticketNumbers=parsed
        .map((x:any)=>String(x?.Tickets||'').trim())
        .filter(Boolean)
      return {
        ...initial,
        issue:{
          ...initialIssue,
          status:ticketNumbers.length?'success':'pending',
          ticketNumbers,
          response:parsed,
          attemptedAt:ticketNumbers.length ? now : ''
        }
      }
    }
  }catch{}

  // داده قدیمی یا نامعتبر را حذف نکن؛ در صورت نیاز به پیگیری حفظ می‌شود.
  return {...initial, originalFlightJson:raw}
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

// سه تأمین‌کننده داخلی از مسیر مشترک صدور استفاده می‌کنند.
// Parto و سایر Providerهای قدیمی همچنان منطق قبلی خود را دارند.
type ManagedIssueProvider = 'NIRA' | 'SEPEHRAN' | 'AIRTOUR'
type ManagedIssueStatus = 'pending' | 'success' | 'failed' | 'unknown'
type IssueTicket = { Tickets:string }
type SepehranIssueDirection = 'go' | 'ret'
type SepehranIssuePassenger = {
  passengerId:string
  docId:string
  passengerType:string
}
type SepehranIssueContext = {
  directions:SepehranIssueDirection[]
  passengers:SepehranIssuePassenger[]
}
type SepehranIssuedTicket = SepehranIssuePassenger & {
  direction:SepehranIssueDirection
  airlinePnr:string
  ticketNumber:string
}
type SepehranIssuedData = {
  referenceId:number
  airlinePnrs:string[]
  passengerTickets:SepehranIssuedTicket[]
}
type ManagedIssueResult = {
  flightId: number|string|null
  flightNumber:string
  airlineCode:string
  supplier:string
  pnr:string
  status:ManagedIssueStatus
  success:boolean
  tickets:IssueTicket[]
  message:string
  raw:any
  sepehran?:SepehranIssuedData
  airtour?:AirtourIssuedData
}
type ContractIssueResult = {
  success:boolean
  ticketStatus?:any
  confirmStatus?:any
  issueResults:any[]
  contract?:any
  response?:any
  requiresReview?:boolean
  reviewMessage?:string
}
type ManagedIssueRequest = {
  supplier:ManagedIssueProvider
  pnr:string
  airlineCode:string
  referenceId?:number
  sepehranContext?:SepehranIssueContext
  airtourContext?:AirtourIssueContext
  emailAddress?:string
}
type ParsedIssueResponse = {
  status: 'success'|'failed'|'unknown'
  tickets:IssueTicket[]
  message:string
  raw:any
  finalPnr?:string
  sepehran?:SepehranIssuedData
  airtour?:AirtourIssuedData
}
const getIssueSupplier = (flight:any):string =>
  String(flight?.flightSupplier||'').trim().toUpperCase()

const isManagedIssueSupplier = (supplier:string): supplier is ManagedIssueProvider =>
  ['NIRA','SEPEHRAN','AIRTOUR'].includes(supplier)

const hasManagedIssueFlights = (contract:any):boolean =>
  (Array.isArray(contract?.contractFlights) ? contract.contractFlights : [])
    .some((flight:any)=>isManagedIssueSupplier(getIssueSupplier(flight)))

const getManagedIssueAirline = (flight:any):string => {
  const savedCode=String(flight?.airlineIataCode||'').trim().toUpperCase()
  if(savedCode==='CPN'||savedCode==='IRZ'||/^[A-Z0-9]{2}$/.test(savedCode))return savedCode
  const code=String(flightStore.getAirlineCode(Number(flight?.airlineId||0))||'').trim().toUpperCase()
  return code==='CPN'||code==='IRZ'||/^[A-Z0-9]{2}$/.test(code)?code:''
}

const sepehranText=(value:unknown):string=>String(value??'').trim()
const sepehranDocId=(value:unknown):string=>sepehranText(value)
  .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
  .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
const sepehranPassengerType=(value:unknown):string=>{
  const types:Record<string,string>={ADL:'Adult',CHD:'Child',INF:'Infant',ADULT:'Adult',CHILD:'Child',INFANT:'Infant'}
  return types[sepehranText(value).toUpperCase()]||''
}

// از PNR رزرو ثبت‌شده در هر مسافر جهت رزرو مستقل را تشخیص می‌دهیم.
// Pair سپهران یک رکورد پرواز دارد و هر دو جهت، referenceId مشترک دارند.
const buildSepehranIssueContext=(contract:any,document:FlightProcessDocument,reservationPnr:string):SepehranIssueContext=>{
  const passengers:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  const flights:any[]=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  const isPair=document.isRoundTrip===true
  if(!passengers.length || (isPair && flights.length!==1))
    throw new Error('اطلاعات مسافران یا مسیرهای رزرو سپهران معتبر نیست.')
  if(contract.passengersNo!=null && Number(contract.passengersNo)!==passengers.length)
    throw new Error('تعداد مسافران قرارداد سپهران معتبر نیست.')
  const expected:SepehranIssuePassenger[]=[]
  let directions:SepehranIssueDirection[]=[]
  for(const passenger of passengers){
    const passengerId=sepehranText(passenger.id)
    const docId=sepehranDocId(passenger.codeMelli)
    const passengerType=sepehranPassengerType(passenger.age)
    if(!/^\d+$/.test(passengerId)||Number(passengerId)<=0||!/^\d{10}$/.test(docId)||!passengerType)
      throw new Error('شناسه، کد ملی یا نوع مسافر قرارداد سپهران معتبر نیست.')
    if(expected.some(p=>p.passengerId===passengerId||p.docId===docId))
      throw new Error('شناسه یا کد ملی تکراری در مسافران سپهران وجود دارد.')
    const current:SepehranIssueDirection[]=(['go','ret'] as const).filter(direction=>
      sepehranText(passenger[`${direction}TicketPNR`])===reservationPnr)
    if((isPair && current.length!==2)||(!isPair && current.length!==1)||
       (!isPair && flights.length===1 && current[0]!=='go'))
      throw new Error('مسیر رزرو سپهران با PNR ثبت‌شده در اطلاعات مسافر مطابقت ندارد.')
    if(directions.length && directions.join(',')!==current.join(','))
      throw new Error('جهت رزرو سپهران برای همه مسافران یکسان نیست.')
    if(current.some(direction=>sepehranText(passenger[`${direction}TicketNumber`])))
      throw new Error('برای یکی از مسافران سپهران قبلاً شماره بلیت ثبت شده است.')
    directions=current
    expected.push({passengerId,docId,passengerType})
  }
  return {directions,passengers:expected}
}

const prepareManagedIssueRequest = (flight:any, document:FlightProcessDocument, contract:any, session:PaymentSession):ManagedIssueRequest => {
  const supplier=getIssueSupplier(flight)
  if(!isManagedIssueSupplier(supplier))throw new Error('تأمین‌کننده برای صدور مشترک پشتیبانی نمی‌شود.')
  const pnr=String(flight?.pnr||'').trim()
  if(!pnr || pnr==='0')throw new Error(`کد رزرو ${supplier} در قرارداد موجود نیست.`)
  if(document.originalFlightJson!=null)
    throw new Error('اطلاعات قبلی flightJson برای صدور قابل تأیید نیست.')
  const airlineCode=supplier==='NIRA'
    ?getManagedIssueAirline(flight)
    :String(flight?.airlineIataCode||document.airline||'').trim().toUpperCase()

  if(supplier==='NIRA'){
    if(!airlineCode)throw new Error('کد ایرلاین پرواز نیرا مشخص نیست.')
    return {supplier,pnr,airlineCode,emailAddress:String(session.email||contract?.contactEmail||contract?.email||'info@ahuan.ir').trim()}
  }

  if(supplier==='SEPEHRAN'){
    // مرجع رزرو سپهران مستقل از PNR نهایی ایرلاین است.
    const rawReference=document.referenceId ?? document.providerPnr ?? pnr
    const referenceId=Number(rawReference)
    if(!/^\d+$/.test(String(rawReference).trim())||!Number.isSafeInteger(referenceId)||referenceId<=0)
      throw new Error('referenceId رزرو سپهران معتبر نیست.')
    if(document.providerPnr!=null && String(document.providerPnr).trim()!==String(referenceId))
      throw new Error('referenceId و providerPnr سپهران با هم مطابقت ندارند.')
    if(pnr!==String(referenceId))
      throw new Error('کد رزرو قرارداد با referenceId سپهران مطابقت ندارد.')
    return {supplier,pnr,airlineCode,referenceId,
      sepehranContext:buildSepehranIssueContext(contract,document,pnr)}
  }

  // قبل از صدور ایرتور، PNR رزرو در flightJson و رکورد قرارداد باید یکسان باشد.
  const reservedPnr=String(document.pnr??pnr).trim()
  if(!reservedPnr||reservedPnr!==pnr)
    throw new Error('PNR رزرو ایرتور با PNR قرارداد مطابقت ندارد.')
  return {supplier,pnr:reservedPnr,airlineCode,airtourContext:buildAirtourIssueContext(contract,document,reservedPnr)}
}

const issueNiraFlight = async (request:ManagedIssueRequest) => {
  return await $fetch<any>('https://api.ahuan.ir/api/Nira/ETIssue',{
    method:'GET',
    retry:0,
    query:{AirLine:request.airlineCode,PNR:request.pnr,Email:request.emailAddress}
  })
}

const issueSepehranFlight = async (referenceId:number) => {
  return await $fetch<any>('https://api.ahuan.ir/api/Sepehran/issue',{
    method:'POST',
    retry:0,
    body:{referenceId}
  })
}

const issueAirtourFlight = async (pnr:string) => {
  return await $fetch<any>('https://api.ahuan.ir/api/AirTour/issue',{
    method:'POST',
    retry:0,
    body:{pnr}
  })
}

const parseNiraIssueResponse = (response:any):ParsedIssueResponse => {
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
  const success =
    validTickets.some(
      (item) =>
        String(
          item?.Tickets || ''
        ).trim().length > 0
    )

  const tickets = validTickets

  const message =
    String(
      parsedResponse?.Message ||
      parsedResponse?.message ||
      ''
    ).trim()

  return { status: success ? 'success' as const : 'unknown' as const, tickets, message: message || (success ? '' : 'صدور نیرا تأیید نشد؛ وضعیت PNR را بررسی کنید.'), raw: parsedResponse }
}

// پاسخ واقعی Issue سپهران: یک referenceId و یک airlinePnr برای هر مسیر.
// API در نمونه Pair، PNR رفت و برگشت را به ترتیب در airlinePnr می‌دهد.
// چون directionIndex در پاسخ وجود ندارد، ترتیب همین آرایه مبنای مسیر است؛
// ترتیب flightIssuePassengers هیچ نقشی در تطبیق مسافر ندارد.
const parseSepehranIssueResponse = (response:any,request:ManagedIssueRequest):ParsedIssueResponse => {
  const unknown=(message:string):ParsedIssueResponse=>({status:'unknown',tickets:[],message,raw:response})
  let value=response
  try{
    if(typeof value==='string')value=JSON.parse(value)
    value=value?.data??value
    if(typeof value==='string')value=JSON.parse(value)
  }catch{return unknown('ساختار پاسخ صدور سپهران معتبر نیست.')}
  if(sepehranText(value?.status).toUpperCase()!=='SUCCESS')
    return unknown(sepehranText(value?.reserveInfos?.[0]?.error?.message)||'صدور سپهران تأیید نشد؛ وضعیت رزرو باید بررسی شود.')
  const context=request.sepehranContext
  const referenceId=request.referenceId
  if(!context||!referenceId||sepehranText(value.referenceId)!==String(referenceId))
    return unknown('referenceId پاسخ صدور سپهران با رزرو مطابقت ندارد.')
  const infos=value.reserveInfos
  if(!Array.isArray(infos)||infos.length!==1||
     sepehranText(infos[0]?.providerPnr)!==String(referenceId))
    return unknown('providerPnr پاسخ صدور سپهران معتبر نیست.')
  const info=infos[0]
  const error=info?.error
  if(sepehranText(error?.code)||sepehranText(error?.message)||sepehranText(error?.duplicateReference))
    return unknown(sepehranText(error?.message)||'پاسخ صدور سپهران دارای خطاست.')
  const rawPnrs=Array.isArray(info.airlinePnr)?info.airlinePnr:
    typeof info.airlinePnr==='string'?[info.airlinePnr]:[]
  const airlinePnrs:string[]=rawPnrs.map((pnr:unknown)=>sepehranText(pnr).toUpperCase())
  if(airlinePnrs.length!==context.directions.length||
     airlinePnrs.some(pnr=>!/^[A-Z0-9]+$/.test(pnr)||pnr==='0')||
     new Set(airlinePnrs).size!==airlinePnrs.length)
    return unknown('تعداد یا مقدار PNR نهایی سپهران با مسیرهای رزرو مطابقت ندارد.')
  const rows=value.flightIssuePassengers
  if(!Array.isArray(rows)||rows.length!==context.passengers.length*context.directions.length)
    return unknown('تعداد شماره‌بلیت‌های سپهران کامل نیست.')
  const expected=new Map(context.passengers.map(p=>[p.docId,p]))
  const passengerTickets:SepehranIssuedTicket[]=[]
  const keys=new Set<string>()
  const numbers=new Set<string>()
  for(const row of rows){
    const docId=sepehranDocId(row?.docId)
    const person=expected.get(docId)
    const airlinePnr=sepehranText(row?.airlinePnr).toUpperCase()
    const directionIndex=airlinePnrs.indexOf(airlinePnr)
    const direction=context.directions[directionIndex]
    const ticketNumber=sepehranText(row?.ticketNumber)
    if(!person||sepehranText(row?.docType).toUpperCase()!=='NATIONALCODE'||
       person.passengerType!==sepehranPassengerType(row?.passengerType)||
       !direction||!/^\d+$/.test(ticketNumber)||/^0+$/.test(ticketNumber))
      return unknown('کد ملی، نوع مسافر، مسیر یا شماره‌بلیت پاسخ صدور سپهران معتبر نیست.')
    const key=`${person.passengerId}:${direction}`
    if(keys.has(key)||numbers.has(ticketNumber))
      return unknown('شماره‌بلیت یا مسافر تکراری در پاسخ صدور سپهران وجود دارد.')
    keys.add(key)
    numbers.add(ticketNumber)
    passengerTickets.push({...person,direction,airlinePnr,ticketNumber})
  }
  // ترتیب خروجی صرفاً برای خوانایی: رفت سپس برگشت، در هر مسیر ترتیب قرارداد.
  passengerTickets.sort((a,b)=>context.directions.indexOf(a.direction)-context.directions.indexOf(b.direction)||
    context.passengers.findIndex(p=>p.passengerId===a.passengerId)-context.passengers.findIndex(p=>p.passengerId===b.passengerId))
  return {
    status:'success',
    tickets:passengerTickets.map(p=>({Tickets:p.ticketNumber})),
    finalPnr:airlinePnrs[0],
    sepehran:{referenceId,airlinePnrs,passengerTickets},
    message:'',raw:response
  }
}

// فقط پس از اعتبارسنجی تمام بلیت‌ها، ستون‌های مسافر و PNR پرواز را تغییر بده.
const applySepehranIssuedTickets=(contract:any,document:FlightProcessDocument,request:ManagedIssueRequest,data:SepehranIssuedData)=>{
  const context=buildSepehranIssueContext(contract,document,request.pnr)
  const passengers:any[]=contract.contractPassengers
  const updates:{passenger:any;ticket:SepehranIssuedTicket}[]=[]
  for(const person of context.passengers){
    const passenger=passengers.find(p=>sepehranText(p.id)===person.passengerId)
    for(const direction of context.directions){
      const matches=data.passengerTickets.filter(t=>t.passengerId===person.passengerId&&t.direction===direction)
      if(matches.length!==1||matches[0]!.docId!==person.docId||
         matches[0]!.passengerType!==person.passengerType||
         matches[0]!.airlinePnr!==data.airlinePnrs[context.directions.indexOf(direction)])
        throw new Error('تطبیق بلیت سپهران با مسافران قرارداد تأیید نشد.')
      updates.push({passenger,ticket:matches[0]!})
    }
  }
  if(updates.length!==data.passengerTickets.length)
    throw new Error('تعداد بلیت‌های قابل ثبت سپهران با قرارداد مطابقت ندارد.')
  for(const {passenger,ticket} of updates){
    passenger[`${ticket.direction}TicketPNR`]=ticket.airlinePnr
    passenger[`${ticket.direction}TicketNumber`]=ticket.ticketNumber
  }
}

// بررسی پاسخ Contract/update و همچنین تشخیص صدور قبلی بعد از Refresh.
// شماره‌بلیت‌ها باید در ستون‌های واقعی مسافر ثبت شده باشند، نه فقط در JSON.
const hasSavedSepehranIssue=(contract:any,flight:any,document:FlightProcessDocument):boolean=>{
  const issue=document.issue
  const referenceId=issue.referenceId
  const pnrs=issue.airlinePnrs
  const rows=issue.passengerTickets
  const passengers:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  if(!Number.isSafeInteger(referenceId)||Number(referenceId)<=0||
     sepehranText(document.referenceId)!==String(referenceId)||
     sepehranText(document.providerPnr)!==String(referenceId)||
     sepehranText(issue.reservationPnr)!==String(referenceId)||
     !Array.isArray(pnrs)||!Array.isArray(rows)||!Array.isArray(issue.ticketNumbers)||!passengers.length||
     rows.some(t=>!t||typeof t!=='object')||
     (contract.passengersNo!=null&&Number(contract.passengersNo)!==passengers.length)||
     pnrs[0]!==sepehranText(flight.pnr)||
     !Array.isArray(document.airlinePnr)||document.airlinePnr.join(',')!==pnrs.join(',')||
     pnrs.some(pnr=>!/^[A-Z0-9]+$/.test(pnr)||pnr==='0')||
     new Set(pnrs).size!==pnrs.length)
    return false
  const isPair=document.isRoundTrip===true
  const firstDirection=rows[0]?.direction
  const directions:SepehranIssueDirection[]=isPair?['go','ret']:
    firstDirection==='go'||firstDirection==='ret'?[firstDirection]:[]
  if(!directions.length||pnrs.length!==directions.length||
     (isPair&&contract.contractFlights?.length!==1)||
     (!isPair&&contract.contractFlights?.length===1&&firstDirection!=='go')||
     rows.length!==passengers.length*directions.length||
     new Set(rows.map(t=>t.ticketNumber)).size!==rows.length||
     new Set(passengers.map(p=>sepehranText(p.id))).size!==passengers.length||
     new Set(passengers.map(p=>sepehranDocId(p.codeMelli))).size!==passengers.length)
    return false
  return passengers.every(passenger=>directions.every((direction,index)=>{
    const match=rows.filter(t=>t.passengerId===sepehranText(passenger.id)&&t.direction===direction)
    const ticket=match[0]
    return match.length===1&&!!ticket&&
      /^\d{10}$/.test(ticket.docId)&&ticket.docId===sepehranDocId(passenger.codeMelli)&&
      ticket.passengerType===sepehranPassengerType(passenger.age)&&
      ticket.airlinePnr===pnrs[index]&&
      ticket.airlinePnr===sepehranText(passenger[`${direction}TicketPNR`])&&
      /^\d+$/.test(ticket.ticketNumber)&&!/^0+$/.test(ticket.ticketNumber)&&
      ticket.ticketNumber===sepehranText(passenger[`${direction}TicketNumber`])&&
      issue.ticketNumbers.includes(ticket.ticketNumber)
  }))
}

// ایرتور: هر پاسخ موفق یک PNR و یک شماره‌بلیت برای هر مسافر دارد.
// در پیشنهاد Pair، شماره‌بلیت مشترک همان مسافر در هر دو جهت ثبت می‌شود.
type AirtourIssueDirection='go'|'ret'
type AirtourIssuePassenger={passengerId:string;docId:string;passengerType:number}
type AirtourIssueContext={directions:AirtourIssueDirection[];passengers:AirtourIssuePassenger[]}
type AirtourIssuedTicket=AirtourIssuePassenger&{ticketNumber:string}
type AirtourIssuedData={pnr:string;directions:AirtourIssueDirection[];passengerTickets:AirtourIssuedTicket[]}
const airtourIssuePassengerType=(value:unknown):number=>{
  const types:Record<string,number>={ADL:1,ADULT:1,CHD:2,CHILD:2,INF:3,INFANT:3,'1':1,'2':2,'3':3}
  return types[sepehranText(value).toUpperCase()]||0
}
const buildAirtourIssueContext=(contract:any,document:FlightProcessDocument,pnr:string,allowExisting=false):AirtourIssueContext=>{
  const passengers:any[]=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  const flights:any[]=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  const segments=Array.isArray(document.searchOffer?.flights)?document.searchOffer.flights:[]
  const hasBothDirections=segments.some((s:any)=>String(s?.directionIndex)==='0')&&
    segments.some((s:any)=>String(s?.directionIndex)==='1')
  const isPair=document.isRoundTrip===true||(document.isRoundTrip==null&&hasBothDirections)
  if(document.isRoundTrip===false&&hasBothDirections)
    throw new Error('اطلاعات رفت‌وبرگشت ایرتور در flightJson متناقض است.')
  if(!passengers.length||!flights.length||(isPair&&flights.length!==1)||
     (contract.passengersNo!=null&&Number(contract.passengersNo)!==passengers.length))
    throw new Error('تعداد مسافران یا مسیرهای رزرو ایرتور معتبر نیست.')
  const expected:AirtourIssuePassenger[]=[]
  let directions:AirtourIssueDirection[]=[]
  for(const passenger of passengers){
    const passengerId=sepehranText(passenger.id)
    const docId=sepehranDocId(passenger.codeMelli)
    const passengerType=airtourIssuePassengerType(passenger.age)
    if(!/^\d+$/.test(passengerId)||Number(passengerId)<=0||!/^\d{10}$/.test(docId)||!passengerType||
       expected.some(p=>p.passengerId===passengerId||p.docId===docId))
      throw new Error('شناسه، کد ملی یا نوع مسافر ایرتور معتبر نیست یا تکراری است.')
    const current=(['go','ret'] as const).filter(direction=>sepehranText(passenger[`${direction}TicketPNR`])===pnr)
    if((isPair&&current.length!==2)||(!isPair&&current.length!==1)||
       (!isPair&&flights.length===1&&current[0]!=='go')||
       (directions.length&&directions.join(',')!==current.join(',')))
      throw new Error('مسیر رزرو ایرتور با PNR مسافران قرارداد مطابقت ندارد.')
    if(!allowExisting&&current.some(direction=>sepehranText(passenger[`${direction}TicketNumber`])))
      throw new Error('برای یکی از مسافران ایرتور قبلاً شماره‌بلیت ثبت شده است.')
    directions=current
    expected.push({passengerId,docId,passengerType})
  }
  return {directions,passengers:expected}
}
const parseAirtourIssueResponse=(response:any,request:ManagedIssueRequest):ParsedIssueResponse=>{
  const unknown=(message:string):ParsedIssueResponse=>({status:'unknown',tickets:[],message,raw:response})
  let value=response
  try{
    if(typeof value==='string')value=JSON.parse(value)
    value=value?.data??value
    if(typeof value==='string')value=JSON.parse(value)
  }catch{return unknown('ساختار پاسخ صدور ایرتور معتبر نیست.')}
  // وضعیت ۱ طبق نمونه واقعی موفق است؛ صرف وجود PNR یا ticketNumber کافی نیست.
  if(sepehranText(value?.status)!=='1')
    return unknown(sepehranText(value?.reserveInfos?.[0]?.error?.message)||'صدور ایرتور تأیید نشد؛ وضعیت PNR را بررسی کنید.')
  const context=request.airtourContext
  const infos=value.reserveInfos
  if(!context||!Array.isArray(infos)||infos.length!==1||sepehranText(infos[0]?.pnr)!==request.pnr)
    return unknown('PNR پاسخ صدور ایرتور با رزرو قرارداد مطابقت ندارد.')
  const error=infos[0]?.error
  if(sepehranText(error?.code)||sepehranText(error?.message)||sepehranText(error?.duplicateReference))
    return unknown(sepehranText(error?.message)||'پاسخ صدور ایرتور دارای خطاست.')
  const rows=value.flightIssuePassengers
  if(!Array.isArray(rows)||rows.length!==context.passengers.length)
    return unknown('تعداد شماره‌بلیت‌های ایرتور با مسافران قرارداد مطابقت ندارد.')
  const expected=new Map(context.passengers.map(p=>[p.docId,p]))
  const mapped=new Map<string,AirtourIssuedTicket>()
  const numbers=new Set<string>()
  for(const row of rows){
    const docId=sepehranDocId(row?.docId)
    const person=expected.get(docId)
    const ticketNumber=sepehranText(row?.ticketNumber)
    if(!person||sepehranText(row?.docType)!=='1'||person.passengerType!==airtourIssuePassengerType(row?.passengerType)||
       !/^\d+$/.test(ticketNumber)||/^0+$/.test(ticketNumber))
      return unknown('کد ملی، نوع مسافر یا شماره‌بلیت در پاسخ ایرتور معتبر نیست.')
    if(mapped.has(person.passengerId)||numbers.has(ticketNumber))
      return unknown('مسافر یا شماره‌بلیت تکراری در پاسخ صدور ایرتور وجود دارد.')
    mapped.set(person.passengerId,{...person,ticketNumber})
    numbers.add(ticketNumber)
  }
  const passengerTickets=context.passengers.map(p=>mapped.get(p.passengerId)!)
  return {status:'success',tickets:passengerTickets.map(p=>({Tickets:p.ticketNumber})),message:'',raw:response,
    finalPnr:request.pnr,airtour:{pnr:request.pnr,directions:[...context.directions],passengerTickets}}
}
const applyAirtourIssuedTickets=(contract:any,document:FlightProcessDocument,request:ManagedIssueRequest,data:AirtourIssuedData,allowExisting=false)=>{
  const context=buildAirtourIssueContext(contract,document,request.pnr,allowExisting)
  if(data.pnr!==request.pnr||data.directions.join(',')!==context.directions.join(',')||
     data.passengerTickets.length!==context.passengers.length)
    throw new Error('ساختار بلیت‌های ایرتور با رزرو مطابقت ندارد.')
  const updates:{passenger:any;direction:AirtourIssueDirection;ticketNumber:string}[]=[]
  for(const person of context.passengers){
    const passenger=contract.contractPassengers.find((p:any)=>sepehranText(p.id)===person.passengerId)
    const matches=data.passengerTickets.filter(p=>p.passengerId===person.passengerId&&p.docId===person.docId&&p.passengerType===person.passengerType)
    if(!passenger||matches.length!==1||!/^\d+$/.test(matches[0]!.ticketNumber)||/^0+$/.test(matches[0]!.ticketNumber))
      throw new Error('تطبیق شماره‌بلیت ایرتور با اطلاعات مسافر ناموفق بود.')
    for(const direction of context.directions){
      const existing=sepehranText(passenger[`${direction}TicketNumber`])
      if(existing&&existing!==matches[0]!.ticketNumber)
        throw new Error('شماره‌بلیت قبلی مسافر ایرتور با نتیجه صدور مطابقت ندارد.')
      updates.push({passenger,direction,ticketNumber:matches[0]!.ticketNumber})
    }
  }
  if(new Set(data.passengerTickets.map(p=>p.ticketNumber)).size!==context.passengers.length)
    throw new Error('شماره‌بلیت ایرتور تکراری است.')
  // فقط بعد از اعتبارسنجی تمام مسافران تغییرات اعمال می‌شوند.
  for(const update of updates){
    update.passenger[`${update.direction}TicketPNR`]=request.pnr
    update.passenger[`${update.direction}TicketNumber`]=update.ticketNumber
  }
}
const hasSavedAirtourIssue=(contract:any,flight:any,document:FlightProcessDocument):boolean=>{
  try{
    const issue=document.issue
    const pnr=sepehranText(flight?.pnr)
    const data=issue.airtour
    if(!pnr||sepehranText(issue.pnr)!==pnr||sepehranText(issue.reservationPnr)!==pnr||
       sepehranText(document.pnr??pnr)!==pnr||!data||data.pnr!==pnr||
       !Array.isArray(data.directions)||!Array.isArray(data.passengerTickets)||!Array.isArray(issue.ticketNumbers))return false
    const context=buildAirtourIssueContext(contract,document,pnr,true)
    const parsed=parseAirtourIssueResponse(issue.response,{supplier:'AIRTOUR',pnr,airlineCode:'',airtourContext:context})
    const checked=parsed.airtour
    if(parsed.status!=='success'||!checked||data.directions.join(',')!==context.directions.join(',')||
       data.passengerTickets.length!==context.passengers.length||issue.ticketNumbers.length!==context.passengers.length||
       new Set(issue.ticketNumbers).size!==context.passengers.length)return false
    return checked.passengerTickets.every(t=>{
      const passenger=contract.contractPassengers.find((p:any)=>sepehranText(p.id)===t.passengerId)
      const matches=data.passengerTickets.filter(r=>r?.passengerId===t.passengerId)
      return matches.length===1&&matches[0]!.docId===t.docId&&matches[0]!.passengerType===t.passengerType&&
        matches[0]!.ticketNumber===t.ticketNumber&&issue.ticketNumbers.includes(t.ticketNumber)&&
        context.directions.every(direction=>sepehranText(passenger?.[`${direction}TicketPNR`])===pnr&&
          sepehranText(passenger?.[`${direction}TicketNumber`])===t.ticketNumber)
    })
  }catch{return false}
}

const issueFlightByProvider = async (flight:any, request:ManagedIssueRequest):Promise<ManagedIssueResult> => {
  let parsed:ParsedIssueResponse
  try{
    if(request.supplier==='NIRA'){
      parsed=parseNiraIssueResponse(await issueNiraFlight(request))
    }else if(request.supplier==='SEPEHRAN'){
      parsed=parseSepehranIssueResponse(await issueSepehranFlight(request.referenceId!),request)
    }else{
      parsed=parseAirtourIssueResponse(await issueAirtourFlight(request.pnr),request)
    }
  }catch(error:any){
    // خطای شبکه یا پاسخ نامشخص اثبات نمی‌کند که صدور انجام نشده است.
    parsed={
      status:'unknown',tickets:[],
      message:String(error?.data?.message||error?.data?.title||error?.message||'پاسخ صدور تأیید نشد.'),
      raw:error?.data??error?.response?._data??null
    }
  }
  return{
    flightId:flight?.id??null,
    flightNumber:String(flight?.flightNumber||'').trim(),
    airlineCode:request.airlineCode,
    supplier:request.supplier,
    pnr:parsed.finalPnr||request.pnr,
    status:parsed.status,
    success:parsed.status==='success' && parsed.tickets.some(t=>String(t.Tickets||'').trim()),
    tickets:parsed.tickets,
    message:parsed.message,
    raw:parsed.raw,
    ...(parsed.sepehran?{sepehran:parsed.sepehran}:{}),
    ...(parsed.airtour?{airtour:parsed.airtour}:{})
  }
}

const readManagedIssueResult = (flight:any, session:PaymentSession, contract:any):ManagedIssueResult => {
  const document=readFlightDocument(flight,session)
  const issue=document.issue
  const supplier=getIssueSupplier(flight)
  const tickets=Array.isArray(issue.ticketNumbers)
    ?issue.ticketNumbers.map(v=>({Tickets:String(v||'').trim()})).filter(x=>x.Tickets)
    :[]
  const pnr=String(issue.pnr||flight?.pnr||'').trim()
  const success=issue.status==='success'&&issue.provider===supplier&&
    !!pnr&&pnr===String(flight?.pnr||'').trim()&&tickets.length>0&&
    (supplier!=='SEPEHRAN'||hasSavedSepehranIssue(contract,flight,document))&&
    (supplier!=='AIRTOUR'||hasSavedAirtourIssue(contract,flight,document))
  return {
    flightId:flight?.id??null,flightNumber:String(flight?.flightNumber||'').trim(),
    airlineCode:String(flight?.airlineIataCode||'').trim(),supplier,pnr,
    status:issue.status==='success'&&!success?'unknown':issue.status,
    success,tickets,message:issue.message||'',raw:issue.response
  }
}

const managedIssueHasStarted = (contract:any,session:PaymentSession):boolean =>
  (contract?.contractFlights||[]).some((flight:any)=>
    isManagedIssueSupplier(getIssueSupplier(flight)) &&
    readManagedIssueResult(flight,session,contract).status!=='pending'
  )

const setManagedContractIssueStatus = (contract:any,success:boolean)=>{
  contract.ticketStatus=success?'confirm':'incomplete'
  contract.confirmStatus=success?'confirm':'incomplete'
  contract.reduceFlightLoad=null
  contract.reduceHotelLoad=null
}

// هر نتیجه صدور باید قبل از ارسال درخواست بعدی ذخیره شود.
const saveManagedIssueCheckpoint = async (
  contract:any,flightId:string,expectedStatus:ManagedIssueStatus,attemptedAt:string,step:string,session:PaymentSession
):Promise<any>=>{
  const save=await trySaveContractStep(contract,step)
  contractData.value=save.contract
  if(!save.success){
    issueReviewRequired.value=true
    throw new Error('ثبت وضعیت صدور در قرارداد ناموفق بود؛ درخواست صدور را تکرار نکنید. '+save.error)
  }
  const savedFlight=(save.contract?.contractFlights||[]).find((f:any)=>String(f?.id)===flightId)
  const savedIssue=savedFlight?readFlightDocument(savedFlight,session).issue:null
  if(!savedIssue||savedIssue.status!==expectedStatus||savedIssue.attemptedAt!==attemptedAt||
     (expectedStatus==='success'&&['SEPEHRAN','AIRTOUR'].includes(getIssueSupplier(savedFlight))&&
       !readManagedIssueResult(savedFlight,session,save.contract).success)){
    issueReviewRequired.value=true
    throw new Error('ثبت وضعیت صدور در پاسخ قرارداد تأیید نشد؛ پیش از تکرار، وضعیت PNR را بررسی کنید.')
  }
  return save.contract
}

const issueFlights = async (contract:any,session:PaymentSession):Promise<ContractIssueResult>=>{
  let working=contract
  const flights:any[]=Array.isArray(working?.contractFlights)?working.contractFlights:[]
  if(!Number.isSafeInteger(Number(working?.id))||Number(working.id)<=0||!flights.length||
      Number(working.id)!==Number(session.contractId)){
    throw new Error('شناسه یا پروازهای قرارداد برای صدور معتبر نیست.')
  }
  if(!flights.every(f=>isManagedIssueSupplier(getIssueSupplier(f)))){
    throw new Error('ترکیب تأمین‌کنندگان این قرارداد برای صدور مشترک پشتیبانی نمی‌شود.')
  }
  const ids=flights.map(f=>String(f?.id??'').trim())
  if(ids.some(id=>!/^\d+$/.test(id)||Number(id)<=0)||new Set(ids).size!==ids.length){
    throw new Error('شناسه رکوردهای پرواز برای ثبت صدور معتبر نیست.')
  }
  const finish=(reviewMessage=''):ContractIssueResult=>{
    const results:ManagedIssueResult[]=(working.contractFlights||[]).map((f:any)=>readManagedIssueResult(f,session,working))
    const allIssued=results.length===ids.length&&results.every(r=>r.success===true)
    setManagedContractIssueStatus(working,allIssued)
    return {
      success:allIssued,ticketStatus:working.ticketStatus,confirmStatus:working.confirmStatus,
      issueResults:results,contract:working,requiresReview:!allIssued,
      reviewMessage:allIssued?'':reviewMessage||'نتیجه صدور همه پروازها تأیید نشده است؛ خرید، پرداخت یا صدور را تکرار نکنید.'
    }
  }

  // بررسی اعتبار رزرو و وضعیت صدور همه پروازها پیش از اولین درخواست.
  // هر سه Provider بدون فلگ مجزا از مسیر مشترک صدور استفاده می‌کنند.
  const plans=new Map<string,ManagedIssueRequest>()
  for(const flight of flights){
    const prior=readManagedIssueResult(flight,session,working)
    if(prior.success)continue
    if(prior.status!=='pending')
      return finish('وضعیت صدور قبلی یکی از پروازها قطعی نیست؛ ابتدا PNR را بررسی کنید.')
    try{
      plans.set(String(flight.id),prepareManagedIssueRequest(flight,readFlightDocument(flight,session),working,session))
    }catch(error:any){
      return finish(String(error?.message||'اطلاعات رزرو برای صدور معتبر نیست.'))
    }
  }

  // ترتیب همان ترتیب پروازهای قرارداد است. Pair یک رکورد و یک درخواست دارد.
  for(const id of ids){
    const request=plans.get(id)
    if(!request)continue
    let flight=(working.contractFlights||[]).find((f:any)=>String(f.id)===id)
    if(!flight)throw new Error('رکورد پرواز بعد از ذخیره قرارداد موجود نیست.')
    const document=readFlightDocument(flight,session)
    if(readManagedIssueResult(flight,session,working).status!=='pending')
      return finish('وضعیت صدور پرواز تغییر کرده است؛ درخواست مجدد ارسال نشد.')

    // قبل از تماس با سرویس، وضعیت را نامشخص ثبت می‌کنیم تا refresh
    // بین ارسال درخواست و دریافت پاسخ باعث صدور دوباره نشود.
    const attemptedAt=new Date().toISOString()
    document.issue={
      provider:request.supplier,status:'unknown',pnr:request.pnr,
      reservationPnr:request.pnr,
      ...(request.referenceId!=null?{referenceId:request.referenceId}:{}),
      request: request.supplier==='SEPEHRAN'
        ?{referenceId:request.referenceId}
        :{pnr:request.pnr,...(request.supplier==='NIRA'?{airlineCode:request.airlineCode}:{})},
      ticketNumbers:[],message:'درخواست صدور در انتظار تأیید نتیجه است.',
      response:null,attemptedAt
    }
    writeFlightDocument(flight,document)
    setManagedContractIssueStatus(working,false)
    working=await saveManagedIssueCheckpoint(working,id,'unknown',attemptedAt,`issue-${id}-before`,session)
    flight=(working.contractFlights||[]).find((f:any)=>String(f.id)===id)

    const result=await issueFlightByProvider(flight,request)
    const latest=readFlightDocument(flight,session)
    // سپهران: همه شماره‌بلیت‌ها و PNR نهایی مسیرها باید در اطلاعات
    // مسافران ثبت شوند. در صورت عدم تطبیق، پاسخ خام را نگه می‌داریم
    // و صدور را موفق اعلام نمی‌کنیم.
    if(result.success&&request.supplier==='SEPEHRAN'){
      try{
        if(!result.sepehran)throw new Error('اطلاعات بلیت سپهران برای ثبت موجود نیست.')
        applySepehranIssuedTickets(working,latest,request,result.sepehran)
        // مرجع رزرو برای Issue/پیگیری حفظ می‌شود؛ PNR ایرلاین جداست.
        latest.referenceId=result.sepehran.referenceId
        latest.providerPnr=String(result.sepehran.referenceId)
        latest.airlinePnr=result.sepehran.airlinePnrs
      }catch(error:any){
        result.success=false
        result.status='unknown'
        result.message=String(error?.message||'ثبت بلیت سپهران تأیید نشد.')
      }
    }
    if(result.success&&request.supplier==='AIRTOUR'){
      try{
        if(!result.airtour)throw new Error('اطلاعات بلیت ایرتور برای ثبت موجود نیست.')
        applyAirtourIssuedTickets(working,latest,request,result.airtour)
      }catch(error:any){
        result.success=false
        result.status='unknown'
        result.message=String(error?.message||'ثبت بلیت ایرتور تأیید نشد.')
      }
    }
    const status=result.success?'success':result.status==='failed'?'failed':'unknown'
    latest.issue={
      ...latest.issue,provider:request.supplier,status,
      pnr:result.success?result.pnr:request.pnr,
      ticketNumbers:result.success?result.tickets.map(ticket=>ticket.Tickets):[],
      message:result.message,response:result.raw,attemptedAt,
      ...(result.success&&result.sepehran?{
        airlinePnrs:result.sepehran.airlinePnrs,
        passengerTickets:result.sepehran.passengerTickets
      }:{}),
      ...(result.success&&result.airtour?{airtour:result.airtour}:{})
    }
    if(result.success)flight.pnr=result.pnr
    writeFlightDocument(flight,latest)
    working=await saveManagedIssueCheckpoint(working,id,status,attemptedAt,`issue-${id}-result`,session)
    // برای نامشخص بودن پاسخ، بقیه درخواست‌ها متوقف می‌شوند.
    // نتیجه قبلاً صادرشده هرگز حذف یا لغو نمی‌شود.
    if(!result.success)return finish(result.message||'صدور این پرواز تأیید نشد.')
  }
  return finish()
}

// ترمیم محدود صدور قبلی آژانسی: فقط وقتی همان پاسخ خام موفق قبلاً
// ذخیره شده و تمام پروازهای قرارداد قابل تأییدند. عملیات مالی، SMS و Issue تکرار نمی‌شود.
const recoverSavedAgencyAirtourIssue=async(contract:any,session:PaymentSession):Promise<any|null>=>{
  if(session.type!=='agency')return null
  const flights:any[]=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  if(!flights.some(f=>getIssueSupplier(f)==='AIRTOUR'))return null
  const working=JSON.parse(JSON.stringify(contract))
  let changed=false
  for(const flight of working.contractFlights){
    if(readManagedIssueResult(flight,session,working).success)continue
    const document=readFlightDocument(flight,session)
    const issue=document.issue
    const pnr=sepehranText(flight.pnr)
    if(getIssueSupplier(flight)!=='AIRTOUR'||issue.provider!=='AIRTOUR'||issue.status!=='unknown'||
       !issue.response||!issue.attemptedAt||document.payment?.type!=='agency'||
       !pnr||sepehranText(issue.reservationPnr)!==pnr||sepehranText(document.pnr??pnr)!==pnr)return null
    try{
      const request:ManagedIssueRequest={supplier:'AIRTOUR',pnr,airlineCode:'',
        airtourContext:buildAirtourIssueContext(working,document,pnr,true)}
      const parsed=parseAirtourIssueResponse(issue.response,request)
      if(parsed.status!=='success'||!parsed.airtour)return null
      applyAirtourIssuedTickets(working,document,request,parsed.airtour,true)
      document.issue={...issue,status:'success',pnr,ticketNumbers:parsed.tickets.map(t=>t.Tickets),airtour:parsed.airtour,message:''}
      writeFlightDocument(flight,document)
      changed=true
    }catch{return null}
  }
  if(!changed||!working.contractFlights.every((f:any)=>readManagedIssueResult(f,session,working).success))return null
  setManagedContractIssueStatus(working,true)
  const save=await trySaveContractStep(working,'airtour-issued-response-recovery')
  if(!save.success||!save.contract?.contractFlights?.every((f:any)=>readManagedIssueResult(f,session,save.contract).success)||
     save.contract.contractFlights.length!==flights.length||
     save.contract.confirmStatus!=='confirm'||save.contract.ticketStatus!=='confirm'){
    issueReviewRequired.value=true
    throw new Error('ثبت نتیجه صدور قبلی ایرتور تأیید نشد؛ پرداخت یا صدور را تکرار نکنید.')
  }
  return save.contract
}

const issueContractBySupplier = async (contract: any):Promise<ContractIssueResult> => {
  const contractId=Number(contract?.id||0)
  const flights=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  if(!contractId)throw new Error('شناسه قرارداد معتبر نیست.')
  if(!flights.length)throw new Error('پروازی در این قرارداد یافت نشد.')

  const suppliers=flights.map(getIssueSupplier)

  if(suppliers.some(isManagedIssueSupplier)){
    const session=getPaymentSession()
    if(!session)throw new Error('اطلاعات پرداخت برای صدور یافت نشد.')
    return await issueFlights(contract,session)
  }

  const hasMahan=suppliers.includes('MAHAN')
  const hasParto=suppliers.includes('PARTO')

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
  [key:string]:any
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
    reservationPnr?:string
    referenceId?:number
    airlinePnrs?:string[]
    passengerTickets?:SepehranIssuedTicket[]
    airtour?:AirtourIssuedData
    request?:{pnr?:string;referenceId?:number;airlineCode?:string}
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

  let responseData = response?.data
  if((contract?.contractFlights||[]).some((flight:any)=>getIssueSupplier(flight)==='AIRTOUR')){
    const valid=(value:any)=>value&&Number(value.id)===Number(contract.id)&&
      Array.isArray(value.contractFlights)&&Array.isArray(value.contractPassengers)
    const candidate=responseData??response
    responseData=valid(candidate)?candidate:await fetchContractDetails(Number(contract.id))
    if(!valid(responseData))throw new Error('پاسخ ثبت قرارداد ایرتور قابل تأیید نیست.')
  }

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

  // در Pair موفق یا رزرو ترکیبی کاملاً صادرشده، کل مبلغ قرارداد موفق است.
  if(flights.every((f:any)=>isManagedIssueSupplier(getIssueSupplier(f)) &&
    issueResults.some((r:any)=>String(r?.flightId)===String(f?.id)&&r.success===true))){
    successfulAmount=contractTotal
  }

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
  issueReviewRequired.value=false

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
    const managedIssue = hasManagedIssueFlights(contractData.value)
    if(managedIssue){
      const managedFlights:any[]=contractData.value.contractFlights||[]
      if(Number(session.contractId)!==contractId||Number(contractData.value.id)!==contractId)
        throw new Error('شناسه قرارداد با اطلاعات پرداخت مطابقت ندارد.')
      if(!managedFlights.every(f=>isManagedIssueSupplier(getIssueSupplier(f))))
        throw new Error('ترکیب تأمین‌کنندگان قرارداد برای صدور مشترک معتبر نیست.')

      const recovered=await recoverSavedAgencyAirtourIssue(contractData.value,session)
      if(recovered){
        contractData.value=recovered
        statusStep.value='SUCCESS'
        return
      }

      // Refresh after Issue must not repeat bank Verify, Issue, deduction or SMS.
      const previous=managedFlights.map(f=>readManagedIssueResult(f,session,contractData.value))
      if(previous.length&&previous.every(r=>r.success)&&
         String(contractData.value.ticketStatus||'').toLowerCase()==='confirm'&&
         String(contractData.value.confirmStatus||'').toLowerCase()==='confirm'){
        if(['credit','travelcard','travelcard-gateway'].includes(session.type)){
          creditSettlementWarning.value='بلیط‌ها قبلاً صادر شده‌اند؛ اگر وضعیت تسویه مشخص نیست با پشتیبانی پیگیری کنید.'
        }
        statusStep.value='SUCCESS'
        return
      }
      if(managedIssueHasStarted(contractData.value,session)){
        issueReviewRequired.value=true
        throw new Error('عملیات صدور قبلاً آغاز شده است؛ برای جلوگیری از صدور یا تسویه تکراری، وضعیت PNR و پرداخت باید بررسی شود.')
      }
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
      if(managedIssue&&!verifySave.success){
        issueReviewRequired.value=true
        throw new Error('پرداخت تأیید شد ولی ثبت آن در قرارداد موفق نبود؛ هیچ درخواست صدوری ارسال نشد.')
      }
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
    const managedTicketSaveMismatch=managedIssue&&issueResult.success&&
      (issueResult.contract?.contractFlights||[]).some((flight:any)=>{
        if(!['SEPEHRAN','AIRTOUR'].includes(getIssueSupplier(flight)))return false
        const saved=(contractData.value?.contractFlights||[]).find((f:any)=>String(f.id)===String(flight.id))
        return !saved||!readManagedIssueResult(saved,session,contractData.value).success
      })
    const airtourStatusMismatch=managedIssue&&issueResult.success&&
      (issueResult.contract?.contractFlights||[]).some((f:any)=>getIssueSupplier(f)==='AIRTOUR')&&
      (contractData.value?.ticketStatus!=='confirm'||contractData.value?.confirmStatus!=='confirm')
    if(managedIssue&&(!issueSave.success||issueResult.requiresReview||managedTicketSaveMismatch||airtourStatusMismatch)){
      issueReviewRequired.value=true
      statusStep.value='ISSUE_FAILED'
      // تا وضعیت همه مسیرها قطعی نشود، Refund، کسر اعتبار/سفرکارت
      // و پیامک خودکار انجام نمی‌شوند. اطلاعات صدور و پرداخت حفظ شده‌اند.
      throw new Error(!issueSave.success||managedTicketSaveMismatch||airtourStatusMismatch
        ?'نتیجه صدور دریافت شد اما ذخیره قرارداد تأیید نشد؛ خرید، پرداخت یا صدور را تکرار نکنید.'
        :issueResult.reviewMessage||'نتیجه صدور همه پروازها تأیید نشده است.')
    }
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

const airtourFinalMismatch=managedIssue&&issueResult.success&&
  (issueResult.contract?.contractFlights||[]).some((flight:any)=>{
    if(getIssueSupplier(flight)!=='AIRTOUR')return false
    const saved=(contractData.value?.contractFlights||[]).find((f:any)=>String(f.id)===String(flight.id))
    return !saved||!readManagedIssueResult(saved,session,contractData.value).success||
      contractData.value?.ticketStatus!=='confirm'||contractData.value?.confirmStatus!=='confirm'
  })
if(!finalSave.success||airtourFinalMismatch){
  if(airtourFinalMismatch)issueReviewRequired.value=true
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
