<template>
  <div class="min-h-screen bg-gray-100 pb-24 md:bg-white md:pb-10 mt-[60px]" dir="ltr">
    <!-- هدر/استپر فقط دسکتاپ -->
    <header class="hidden md:block relative h-[97px] w-full bg-secondary -mt-10">
      <div class="absolute inset-0" style="background-image: url('/imgs/flight/header.png');"></div>
      <div class="absolute -bottom-15 left-0 right-0 z-10 mx-auto max-w-3xl px-4">
        <Stepper :steps="flightSteps" :active-step="flightStore.currentStep" active-color="#1a237e" />

      </div>
    </header>
    <!-- {{ flightStore.selectedFlights  }} -->
    <main class="mx-auto mt-0 md:mt-[100px] max-w-7xl px-0 md:px-4">
      <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">

        <!-- سایدبار دسکتاپ -->
        <aside class="hidden lg:block lg:col-span-3 order-1 lg:order-2">
            <!-- sticky -->
  <div class=" top-24 space-y-4">
   <FlightSearchPanel
  mode="aside"
  :showServices="true"
  @flight-search="handleNewFlightSearch"
/>
<!-- showSearchResults -->
    <FilterFlight
      v-if="showSearchResults"
      v-model:filters="activeFilters"
      :allFlightsData="flights"
    />
  </div>
</aside>

        <!-- نتایج -->
        <div class="lg:col-span-9 order-2 lg:order-1 relative">

<!-- Full loading -->
<Transition name="fade">
  <div
     v-if="flightStore.loading"
    class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/10 backdrop-blur-[3px]"
  >
    <div
      class="flex flex-col items-center rounded-3xl bg-white p-8 shadow-2xl"
    >
      <div
        class="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-primary)]"
      >
        <!-- دایره چرخان -->
        <div
          class="absolute inset-0 animate-spin rounded-full border-4 border-blue-300  border-t-blue-100"
        ></div>

        <!-- GIF آهو -->
         <img
          src="/imgs/flight/loading.gif"
          alt="در حال جستجوی پروازها"
          class="relative z-10 h-[60px] w-[60px] object-contain"
        />
      </div>

      <h4 class="mt-5 text-normal font-bold text-gray-800" dir="rtl">
        در حال جستجوی پروازها...
      </h4>
    </div>
  </div>
</Transition>



          <!-- Sticky loading -->
          <transition name="fade">
            <div
              v-if="flightStore.backgroundLoading && !flightStore.loading"
              class="sticky top-3 z-40 mb-4"
            >
              <div class="bg-blue-50 border border-blue-200 text-blue-700 text-small md:text-normal px-4 py-3 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div class="flex items-center w-full justify-center gap-2">
                  <div v-for="(n , index) in 3" :key="index" class="w-2.5 h-2.5 rounded-full bg-primary animate-pulse"></div>
                  <span class="font-medium font-bold">
                    جستجو هنوز در حال انجام است
                  </span>
                </div>
                <!-- <span class="font-bold">
                  {{ pricedFlightsCount }} پرواز دارای قیمت
                </span> -->
              </div>
            </div>
          </transition>

          <!-- تاریخ -->
          <div v-if="showSearchResults" class="mb-4 md:mb-6 bg-gray-100 md:bg-white px-2 py-3 md:p-2 overflow-hidden rounded-2xl">
            <DateCarousel
              :days-count="21"
              :start-date="getStartDateForCarousel(selectedDate)"
              :selected-date="selectedDate"
              @date-selected="handleDateChange"
            />
          </div>

          <!-- کنترل‌های موبایل -->
          <div class="lg:hidden mb-4 px-2" dir="rtl" v-if="showSearchResults">
            <div class="flex items-center justify-start gap-2">
              <div class="relative">
                <UiBaseButton
                  @click="isSortDropdownOpen = !isSortDropdownOpen"
                  label="مرتب‌سازی"
                  variant="soft"
                  color="primary"
                  class="inline-flex items-center justify-end gap-1.5 !rounded-full bg-white shadow-xl px-5 py-4 text-small font-bold text-gray-600 border border-gray-100 shadow-sm"
                  icon="↕️"
                />
                <transition name="fade">
                  <div
                    v-if="isSortDropdownOpen"
                    class="absolute right-0 top-full mt-2 z-50 min-w-[160px] rounded-2xl bg-white p-2 shadow-xl"
                  >
                    <button
                      v-for="tab in sortOptions"
                      :key="tab"
                      @click="selectSortOption(tab)"
                      class="w-full text-right rounded-xl px-3 py-2 text-small font-bold transition-all"
                      :class="activeTab === tab ? 'bg-[var(--color-primary-dark)] text-white' : 'text-gray-600 hover:bg-gray-50'"
                      type="button"
                    >
                      {{ tab }}
                    </button>
                  </div>
                </transition>
              </div>
              <UiBaseButton
                @click="isFilterModalOpen = true"
                label="فیلترها"
                variant="soft"
                color="primary"
                class="inline-flex items-center justify-end gap-1.5 !rounded-full bg-white px-5 py-4 text-small shadow-xl font-bold text-gray-600 border border-gray-100 shadow-sm"
                icon="⚙️"
              />
              <button
                type="button"
                aria-label="جستجوی مجدد"
                title="جستجوی مجدد"
                aria-haspopup="dialog"
                :aria-expanded="isSearchModalOpen"
                class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-100 bg-white text-primary shadow-sm transition hover:bg-gray-50"
                @click="openMobileSearch"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
              </button>
            </div>
          </div>


          <!-- شمارش -->
          <div class="mb-4 text-center text-small text-gray-400 font-medium px-2" v-if="showSearchResults">
            <!-- <img src="/imgs/flight/puzzled_stag_animated_original_color.gif" alt=""> -->
            <span v-if="flightStore.loading">در حال جستجوی پروازها...</span>
            <span v-else>تعداد {{ pricedFlightsCount }} پرواز یافت شد</span>
          </div>

          <!-- Tabs دسکتاپ -->
          <div class="hidden lg:flex mb-6 items-center gap-1 rounded-xl p-1 text-small" v-if="showSearchResults">
            <UiBaseTabs :items="sortOptions" v-model="activeTab" />
          </div>
           <div v-if="showSelectedSection" class="space-y-4 px-2 md:px-0">
  <div class="rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
    <div class="space-y-4">
      <FlightTicketCard
        v-for="(flight, index) in selectedTicketsForView"
        :key="`selected-${flight.id || index}`"
        :tickets="[flight]"
        :passenger="passengerInfo"
        :hide-select-button="true"
        :is-main-page="true"
        :is-next-page="false"
        :choose-step="1"
        :flight="flight"
        @showDetailes="showFlightDetails"
      />
    </div>

    <div class="mt-3 ml-2 flex items-center justify-between" dir="ltr">
      <UiBaseButton
  :label="editFlightButtonLabel"
  variant="filled"
  color="primary"
  class="!rounded-3xl !px-6 h-12 text-normal"
  @click="handleEditFlight"
/>
    </div>
  </div>

  <div v-if="flightStore.currentStep === formStep" class="space-y-4">
  <PassengerInfoForm
    :show-company="true"
    ref="passengerFormRef"
  />

  <ContactInfoForm
    ref="contactFormRef"
  :loading="continueShoppingLoading"
  @submit="onContinueShopping"
  />
</div>
<div v-else-if="flightStore.currentStep === previewStep" class="space-y-4">

  <BookingInfoTable
    mode="passengers"
    :show-company="true"
    :flight-type="flightType"
    :passengers="bookingData.passengers"
    @update:passengers="bookingData.passengers = $event"
  />

 <BookingInfoTable
  mode="contact"
  :contact="bookingData.contact"
  @update:contact="
    bookingData.contact = {
      ...bookingData.contact,
      ...$event,
      phone: getLoggedInMobile()
    }
  "
/>

<PaymentSummary
  :original-price="flightStore.finalBookingPrice"
  :final-price="priceAfterTravelCard"
  :loading="paymentLoading"
  :travel-card-credit="travelCardCredit"
  :travel-card-loading="travelCardLoading"
  :travel-card-applied="travelCardApplied"
  :travel-card-owner-name="travelCardOwnerName"
  :travel-card-error-message="travelCardError"
  @back="flightStore.setCurrentStep(formStep)"
  @submit="handleFinalPayment"
  @apply-travel-card="handleApplyTravelCard"
  @clear-travel-card-error="travelCardError = ''"
  @reset-travel-card="handleResetTravelCard"  
/>
</div>
</div>

          <!-- لیست پروازها -->
          <div v-if="showSearchResults && sortedFlights.length > 0" class="space-y-4 px-2 md:px-0">
            <!-- استفاده از TransitionGroup برای انیمیشن لیست -->
            <TransitionGroup
              name="list"
              tag="div"
              class="space-y-4"
              enter-active-class="animate-enter"
              leave-active-class="animate-leave"
            >
              <FlightTicketCard
                v-for="(flight, index) in sortedFlights"
                :key="flight.id || index"  
                :tickets="[flight]"
                :passenger="passengerInfo"
                :is-main-page="true"
                :is-next-page="false"
                :choose-step="1"
                :hide-select-button="false"
                @firstChoosed="handleFlightSelect"
                @showDetailes="showFlightDetails"
                :flight="flight"
                @select="handleSelectFlight"
              />
            </TransitionGroup>
          </div>

          <!-- عدم یافتن پرواز -->
          <div
  v-else-if="showSearchResults && searchStarted && flightStore.searchFinished && !flightStore.loading"
  class="text-center py-20 text-gray-500 border-2 border-dashed border-gray-100 rounded-[2rem] bg-white shadow-sm mx-2 md:mx-0"
>
            <p class="font-bold text-gray-700">پروازی در تاریخ انتخاب‌شده یافت نشد.</p>
            <p class="text-small text-gray-400 mt-2">لطفاً تاریخ یا مسیر دیگری را امتحان کنید.</p>
          </div>
       

        </div>
      </div>
    </main>

  <!-- مودال مستقل جستجوی مجدد در موبایل -->
  <Transition name="fade">
    <div
      v-if="isSearchModalOpen"
      class="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm lg:hidden"
      @click.self="isSearchModalOpen = false"
      @keydown.esc="isSearchModalOpen = false"
    >
      <section
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-flight-search-title"
        class="flex max-h-[90dvh] w-full flex-col rounded-t-[2rem] bg-white shadow-2xl sm:max-w-lg"
      >
        <div class="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h3 id="mobile-flight-search-title" class="text-large font-black text-gray-800">
              جستجوی مجدد
            </h3>
            <p class="mt-1 text-small text-gray-400">سرویس مورد نظر خود را انتخاب و جستجو کنید.</p>
          </div>
          <button
            type="button"
            aria-label="بستن جستجو"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-large text-gray-500"
            @click="isSearchModalOpen = false"
          >×</button>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <FlightSearchPanel
            mode="aside"
            :show-services="true"
            @flight-search="handleNewFlightSearch"
            @hotel-search="isSearchModalOpen = false"
            @bus-search="isSearchModalOpen = false"
          />
        </div>
      </section>
    </div>
  </Transition>

  <!-- مودال فیلتر موبایل -->
<transition name="fade">
 <div
  v-if="isFilterModalOpen"
  class="
   fixed
   inset-0
   z-[9999]
   flex
   items-end
   justify-center
   bg-slate-900/50
   backdrop-blur-sm
   lg:hidden
  "
  @click.self="isFilterModalOpen=false"
 >
  <div
   dir="rtl"
   class="
    flex
    max-h-[90vh]
    w-full
    flex-col
    rounded-t-[2rem]
    bg-white
    shadow-2xl
   "
  >
   <!-- Header -->
   <div
    class="
     flex
     shrink-0
     items-center
     justify-between
     border-b
     border-gray-100
     px-5
     py-4
    "
   >
    <div>
     <h3
      class="
       text-large
       font-black
       text-gray-800
      "
     >
      فیلترهای جستجو
     </h3>

     <p
      class="
       mt-1
       text-small
       text-gray-400
      "
     >
      نتایج پرواز را دقیق‌تر کنید
     </p>
    </div>

    <button
     type="button"
     class="
      flex
      h-9
      w-9
      items-center
      justify-center
      rounded-full
      bg-gray-100
      text-large
      text-gray-500
     "
     @click="isFilterModalOpen=false"
    >
     ×
    </button>
   </div>


   <!-- Scrollable Content -->
   <div
    class="
     flex-1
     overflow-y-auto
     px-4
     py-5
    "
   >
    <div class="space-y-5">

     <!-- فیلتر واقعی پرواز -->
     <FilterFlight
      v-model:filters="activeFilters"
      :allFlightsData="flights"
     />

    </div>
   </div>


   <!-- Footer -->
   <div
    class="
     shrink-0
     border-t
     border-gray-100
     bg-white
     p-4
    "
   >
    <UiBaseButton
     label="اعمال فیلترها"
     variant="filled"
     color="primary"
     class="
      w-full
      !rounded-2xl
      !py-4
      text-normal
      font-bold
      shadow-lg
     "
     @click="isFilterModalOpen=false"
    />
   </div>

  </div>
 </div>
</transition>
    <form
  ref="formshaparakRef"
  name="PostForm"
  method="POST"
  action="https://ikc.shaparak.ir/iuiv3/IPG/Index"
  class="hidden"
>
  <input
    name="tokenIdentity"
    type="hidden"
    :value="formshaparak.bankToken"
  />
</form>
<Transition name="fade">
  <button
    v-if="showBackToTop"
    type="button"
    aria-label="بازگشت به بالای صفحه"
    title="بازگشت به بالا"
    class="
    hidden md:flex
      fixed
      bottom-24 right-5
      md:bottom-8 md:right-8
      z-[100]
      flex h-12 w-12
      items-center justify-center
      rounded-full
      bg-primary text-white
      shadow-xl
      transition-all duration-300
      hover:scale-110
      hover:bg-primary-dark
    "
    @click="scrollToTop"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  </button>
</Transition>
  </div>
</template>

<script setup>
import moment from 'moment-jalaali'
import jalaali from 'jalaali-js'

const { toGregorian } = jalaali
import {
  ref,
  reactive,
  computed,
  onMounted,
  onUnmounted,
  watch,
  nextTick
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useFlightStore } from '~/stores/flights'
import { useHotelStore } from '~/stores/hotels'
import { searchAllProviders } from '~/services/searchFlights'
import{
  getParoCredit,
  revalidateParoFlight,
  bookParoFlight
}from'~/services/providers/paro'
import { reserveSepehranFlight } from '~/services/providers/sepehran.js'
import {
  getAirtourCabin,
  buildAirtourReservePayload,
  reserveAirtourFlight
} from '~/services/providers/airtour.js'
moment.loadPersian({ usePersianDigits: false, dialect: 'persian-modern' })

const route = useRoute()
const router = useRouter()
const flightStore = useFlightStore()
const hotelStore = useHotelStore()

function resetBookingSelection() {
  flightStore.cancelAllPendingRequests()
  flightStore.clearSelectedFlights()
  hotelStore.clearRooms()
}
const showBackToTop = ref(false)

function handleWindowScroll() {
  showBackToTop.value = window.scrollY > 400
}
// console.log(flightStore.finalBookingPrice, 'flightStore.finalBookingPrice')
const toast=useToast()

// رزرو سپهران و ایرتور در محیط توسعه فعال است.
// فقط این فلگ توقف مسیر پرداخت و Verify را کنترل می‌کند.
const DEBUG_STOP_BEFORE_PAYMENT = false
const debugPaymentEnabled = import.meta.dev && DEBUG_STOP_BEFORE_PAYMENT
const isProviderReservationTestEnabled = supplier =>
  import.meta.dev && ['SEPEHRAN', 'AIRTOUR'].includes(supplier)
const debugReservationAttempts = new Set()

const selectedDate = ref('')
const activeTab = ref('ارزان‌ترین')
const searchStarted = ref(false)
const isFilterModalOpen = ref(false)
const isSearchModalOpen = ref(false)

function openMobileSearch() {
  isFilterModalOpen.value = false
  isSortDropdownOpen.value = false
  isSearchModalOpen.value = true
}
const isSortDropdownOpen = ref(false)

const sortOptions = ['نام ایرلاین', 'دیرترین', 'زودترین', 'ارزان‌ترین', 'گران‌ترین']

const activeFilters=ref({
  departureTimeRange:null,

  economy:false,
  premiumEconomy:false,

  business:false,
  premiumBusiness:false,

  first:false,
  premiumFirst:false,

  airlines:[]
})
const scrollToTop = async () => {
  await nextTick()
  if (typeof window !== 'undefined') {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }
}
const travelType = computed(() => String(route.query.travelType || 'one-way'))

const flightSteps = computed(() => {
  if (travelType.value === 'round-trip') {
    return [
      { icon: '✈️', label: 'انتخاب پرواز رفت' },
      { icon: '🔁', label: 'انتخاب پرواز برگشت' },
      { icon: '📄', label: 'تکمیل اطلاعات' },
      { icon: '💳', label: 'تایید و پرداخت' },
      { icon: '🎫', label: 'دریافت بلیط' }
    ]
  }

  return [
    { icon: '✈️', label: 'انتخاب پرواز' },
    { icon: '📄', label: 'تکمیل اطلاعات' },
    { icon: '💳', label: 'تایید و پرداخت' },
    { icon: '🎫', label: 'دریافت بلیط' }
  ]
})
function getErrorMessage(
  error,
  fallback='خطایی رخ داده است'
){
  return String(
    error?.response?._data?.error?.message||
    error?.response?._data?.message||
    error?.response?.data?.error?.message||
    error?.response?.data?.message||
    error?.data?.error?.message||
    error?.data?.message||
    error?.error?.message||
    error?.message||
    fallback
  )
}
const getContractFlightClass=(flight)=>{
  const provider=
    String(
      flight?.provider||
      flight?.flightSupplier||
      ''
    )
      .trim()
      .toUpperCase()

  /*
   * PARTO
   * cabinType:
   * 1 = Economy
   * 2 = Premium Economy
   * 3 = Business
   * 4 = Premium Business
   * 5 = First
   * 6 = Premium First
   */
  if(provider==='PARTO'){
    const cabinType=
      Number(
        flight?.cabinType
      )

    switch(cabinType){
      case 1:return'Y'
      case 2:return'S'
      case 3:return'C'
      case 4:return'J'
      case 5:return'F'
      case 6:return'P'
    }

    const code=
      String(
        flight?.bookingClass||
        flight?.rbd||
        ''
      )
        .trim()
        .toUpperCase()

    if(
      ['Y','S','C','J','F','P']
        .includes(code)
    ){
      return code
    }

    return''
  }

  /*
   * NIRA / MAHAN
   * منطق فعلی دست نمی‌خورد
   */
  return String(
    flight?.bookingClass||
    flight?.rbd||
    flight?.flightClass||
    ''
  ).trim()
}
const getStartDateForCarousel = (dateStr) => {
  if (!dateStr) return moment().format('YYYY-MM-DD')

  const parsed = moment(String(dateStr).replace(/\//g, '-').trim(), 'YYYY-MM-DD', true)

  if (!parsed.isValid()) {
    const fallbackParsed = moment(
      String(dateStr).replace(/\//g, '-').trim(),
      ['YYYY-MM-DD', 'YYYY/MM/DD', 'jYYYY/jMM/jDD']
    )

    if (fallbackParsed.isValid()) {
      return fallbackParsed.subtract(10, 'days').format('YYYY-MM-DD')
    }

    return moment().format('YYYY-MM-DD')
  }

  return parsed.subtract(10, 'days').format('YYYY-MM-DD')
}

function handlePassengersSubmit(passengers) {
  // console.log(passengers)
}

const normalizeDateForApi = (dateValue) => {
  if (!dateValue) return ''

  const faDigits = '۰۱۲۳۴۵۶۷۸۹'
  const arDigits = '٠١٢٣٤٥٦٧٨٩'

  let value = String(dateValue).trim()

  value = value
    .split('')
    .map((ch) => {
      const faIndex = faDigits.indexOf(ch)
      if (faIndex > -1) return String(faIndex)

      const arIndex = arDigits.indexOf(ch)
      if (arIndex > -1) return String(arIndex)

      return ch
    })
    .join('')

  return value.replace(/-/g, '/')
}

const baseSearchParamsFromRoute = computed(() => {
  return {
    from: String(route.query.origin || ''),
    to: String(route.query.destination || ''),
    departureDate: String(route.query.departDate || ''),
    returnDate: route.query.returnDate ? String(route.query.returnDate) : '',
    adults: Number.parseInt(route.query.adl || 1, 10),
    children: Number.parseInt(route.query.chd || 0, 10),
    infants: Number.parseInt(route.query.inf || 0, 10),
    flightType: String(route.query.flightType || 'domestic'),
    travelType: String(route.query.travelType || 'one-way')
  }
})

const flights = computed(() => flightStore.flights || [])

const showSelectedSection = computed(() => {
  if (travelType.value === 'one-way') {
    return !!flightStore.selectedDepartureFlight
  }

  if (
    flightStore.selectedDepartureFlight?.isRoundTrip &&
    flightStore.selectedDepartureFlight?.provider !== 'NIRA'
  ) {
    return true
  }

  return !!flightStore.selectedDepartureFlight && !!flightStore.selectedReturnFlight
})

const showSearchResults = computed(() => !showSelectedSection.value)

const hasValidPrice = (price) => {
  if (price === null || price === undefined || price === '' || price === '-') return false
  const parsedPrice = Number(price)
  return !Number.isNaN(parsedPrice) && parsedPrice > 0
}

const pricedFlightsCount = computed(() => {
  return flights.value.filter((flight) => hasValidPrice(flight?.priceFrom)).length
})

function isFlightUnavailable(flight) {
  const text = [
    flight?.status,
    flight?.availabilityStatus,
    flight?.state,
    flight?.ticketStatus,
    flight?.statusMessage,
    flight?.description
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  const price = Number(flight?.priceFrom)
  const capacity = Number(flight?.capacity)
  const returnCapacity = Number(flight?.returnCapacity)

  const isCanceled =
    flight?.canceled === true ||
    flight?.cancelled === true ||
    text.includes('cancel') ||
    text.includes('canceled') ||
    text.includes('cancelled') ||
    text.includes('کنسل') ||
    text.includes('باطل')

  const isSoldOut =
    flight?.disabled === true ||
    text.includes('sold out') ||
    text.includes('soldout') ||
    text.includes('unavailable') ||
    text.includes('full') ||
    text.includes('تکمیل') ||
    text.includes('تکمیل ظرفیت') ||
    text.includes('غیرقابل خرید') ||
    (Number.isFinite(capacity) && capacity <= 0) ||
    (Number.isFinite(returnCapacity) && returnCapacity <= 0)

  const invalidPrice = !Number.isFinite(price) || price <= 0

  return isCanceled || isSoldOut || invalidPrice
}

const getFlightTimeAsNumber = (departureValue) => {
  if (!departureValue) return null

  const normalized = String(departureValue).trim()
  const timePart = normalized.includes('T')
    ? normalized.split('T')[1]
    : normalized.includes(' ')
      ? normalized.split(' ')[1]
      : normalized

  const match = String(timePart || '').match(
    /^([01]?\d|2[0-3]):([0-5]\d)/
  )

  if (!match) return null

  return Number(match[1]) * 60 + Number(match[2])
}
const flightClasses = {
  IV: { business: ['C', 'CR', 'CM'] },
  VR: { business: ['WB'] },
  Y9: { business: ['CPA', 'C'] },
  J1: { business: ['Z'] }
}
function normalizeCabinCode(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
}
function getFlightAirlineCode(flight) {
  return normalizeCabinCode(
    flight?.airline ||
    flight?.airlineCode ||
    flight?.carrierCode ||
    flight?.stepfindip ||
    flight?.stepFindIp ||
    flight?.marketingAirline ||
    flight?.operatingAirline ||
    flight?.meta?.raw?.Airline ||
    flight?.meta?.raw?.airline ||
    flight?.meta?.raw?.airlineCode ||
    flight?.meta?.raw?.OperatingAirline ||
    ''
  )
}
function getFlightBookingClass(flight) {
  return normalizeCabinCode(
    flight?.bookingClass ||
    flight?.rbd ||
    flight?.cabinClass ||
    flight?.flightClass ||
    flight?.classCode ||
    flight?.meta?.rbd ||
    flight?.meta?.bookingClass ||
    flight?.meta?.raw?.RBD ||
    flight?.meta?.raw?.rbd ||
    flight?.meta?.raw?.BookingClass ||
    flight?.meta?.raw?.bookingClass ||
    flight?.meta?.raw?.ClassCode ||
    flight?.meta?.raw?.classCode ||
    ''
  )
}
function getFlightCabinTypesForFilter(flight) {
  const provider = normalizeCabinCode(flight?.provider)
  const names = {
    ECONOMY: 'economy', PREMIUMECONOMY: 'premiumEconomy',
    BUSINESS: 'business', PREMIUMBUSINESS: 'premiumBusiness',
    FIRST: 'first', PREMIUMFIRST: 'premiumFirst',
    'اکونومی': 'economy', 'بیزینس': 'business',
    'فرست': 'first'
  }
  const codeMap = { Y: 'economy', S: 'premiumEconomy',
    C: 'business', J: 'premiumBusiness', F: 'first', P: 'premiumFirst' }
  const byName = value => names[normalizeCabinCode(value).replace(/[\s_-]/g, '')] ||
    names[normalizeCabinCode(value)] || null

  if (provider === 'NIRA') {
    const cabin = byName(flight?.cabinTypeName) || byName(flight?.cabinLabel)
    if (cabin) return [cabin]
    const cabinCode = normalizeCabinCode(flight?.cabinClassCode)
    return codeMap[cabinCode] ? [codeMap[cabinCode]] : []
  }

  if (provider === 'AIRTOUR') {
    const outbound = getAirtourCabin(flight?.cabinClassCode, flight?.cabinType)
    const inbound = flight?.isRoundTrip
      ? getAirtourCabin(flight?.returnCabinClassCode, flight?.returnCabinType)
      : null
    return [...new Set([byName(outbound.cabinTypeName), byName(inbound?.cabinTypeName)].filter(Boolean))]
  }

  if (provider === 'PARTO') {
    const segments = [...(Array.isArray(flight?.segments) ? flight.segments : []),
      ...(Array.isArray(flight?.returnSegments) ? flight.returnSegments : [])]
    const candidates = segments.length ? segments : [flight]
    const result = new Set()
    for (const segment of candidates) {
      const numeric = Number(segment?.cabinType)
      const type = Number.isInteger(numeric) && numeric >= 1 && numeric <= 6
        ? ['economy','premiumEconomy','business','premiumBusiness','first','premiumFirst'][numeric - 1]
        : codeMap[normalizeCabinCode(segment?.bookingClass || segment?.rbd)]
      if (type) result.add(type)
    }
    return [...result]
  }

  const airlineCode = getFlightAirlineCode(flight)
  const bookingClass = getFlightBookingClass(flight)
  if (flightClasses[airlineCode]?.business?.includes(bookingClass)) return ['business']
  const cabinName = normalizeCabinCode(flight?.cabinName || flight?.cabin || flight?.cabinTitle)
  if (cabinName.includes('BUSINESS') || cabinName.includes('بیزینس')) return ['business']
  const cabinType = Number(flight?.cabinType ?? flight?.meta?.raw?.CabinType)
  if (cabinType === 2 || cabinType === 5) return ['business']
  return ['economy']
}
function getFlightAirlineFilterCode(flight) {
  return normalizeCabinCode(
    flight?.airline ||
    flight?.airlineCode ||
    flight?.carrierCode ||
    flight?.stepfindip ||
    flight?.stepFindIp ||
    flight?.marketingAirline ||
    flight?.operatingAirline ||
    flight?.meta?.raw?.Airline ||
    flight?.meta?.raw?.airline ||
    flight?.meta?.raw?.airlineCode ||
    flight?.meta?.raw?.OperatingAirline ||
    ''
  )
}

const sortedFlights = computed(() => {
  if (!Array.isArray(flights.value)) return []

  const range =
    activeFilters.value?.departureTimeRange

  const selectedAirlines =
    Array.isArray(
      activeFilters.value?.airlines
    )
      ? activeFilters.value.airlines
          .map(normalizeCabinCode)
          .filter(Boolean)
      : []

  const filteredList =
    flights.value.filter((flight) => {
      /*
       * فیلتر ساعت حرکت
       */
      if (
        Array.isArray(range) &&
        range.length === 2
      ) {
        const flightTime =
          getFlightTimeAsNumber(
            flight?.departure
          )

        if (flightTime === null) {
          return false
        }

        const minTime =
          Number(range[0])

        const maxTime =
          Number(range[1])

        if (
          Number.isFinite(minTime) &&
          Number.isFinite(maxTime) &&
          (
            flightTime < minTime ||
            flightTime > maxTime
          )
        ) {
          return false
        }
      }

      // تا وقتی هیچ تیکی انتخاب نشده، کلاس پرواز محدود نمی‌شود.
      const cabinKeys = ['economy', 'premiumEconomy', 'business',
        'premiumBusiness', 'first', 'premiumFirst']
      const selectedCabins = cabinKeys.filter(key => activeFilters.value?.[key] === true)
      if (selectedCabins.length > 0) {
        const flightCabins = getFlightCabinTypesForFilter(flight)
        if (!flightCabins.some(key => selectedCabins.includes(key))) return false
      }

      /*
       * فیلتر ایرلاین
       */
      if (selectedAirlines.length) {
        const airlineCode =
          getFlightAirlineFilterCode(
            flight
          )

        if (
          !selectedAirlines.includes(
            airlineCode
          )
        ) {
          return false
        }
      }

      return true
    })

  const list = [
    ...filteredList
  ]

  const getOutboundDepartureTime = (
    flight
  ) => {
    const departure =
      flight?.departure

    if (!departure) return 0

    const normalized =
      String(departure).includes('T')
        ? String(departure)
        : String(departure).replace(
            ' ',
            'T'
          )

    const parsed =
      new Date(normalized).getTime()

    return Number.isNaN(parsed)
      ? 0
      : parsed
  }

  switch (activeTab.value) {
    case 'ارزان‌ترین':
      list.sort(
        (a,b) =>
          Number(a?.priceFrom || 0) -
          Number(b?.priceFrom || 0)
      )
      break

    case 'گران‌ترین':
      list.sort(
        (a,b) =>
          Number(b?.priceFrom || 0) -
          Number(a?.priceFrom || 0)
      )
      break

    case 'نام ایرلاین':
      list.sort((a,b) =>
        String(
          a?.airlineName ||
          a?.airline ||
          ''
        ).localeCompare(
          String(
            b?.airlineName ||
            b?.airline ||
            ''
          ),
          'fa'
        )
      )
      break

    case 'زودترین':
      list.sort(
        (a,b) =>
          getOutboundDepartureTime(a) -
          getOutboundDepartureTime(b)
      )
      break

    case 'دیرترین':
      list.sort(
        (a,b) =>
          getOutboundDepartureTime(b) -
          getOutboundDepartureTime(a)
      )
      break
  }

  return [
    ...list.filter(
      (flight) =>
        !isFlightUnavailable(flight)
    ),
    ...list.filter(
      (flight) =>
        isFlightUnavailable(flight)
    )
  ]
})
const selectedTicketsForView = computed(() => {
  if (
    flightStore.selectedDepartureFlight?.isRoundTrip &&
    flightStore.selectedDepartureFlight?.provider !== 'NIRA'
  ) {
    return [flightStore.selectedDepartureFlight]
  }

  return [flightStore.selectedDepartureFlight, flightStore.selectedReturnFlight].filter(Boolean)
})

const passengerInfo = computed(() => ({
  adults: baseSearchParamsFromRoute.value.adults,
  children: baseSearchParamsFromRoute.value.children,
  infants: baseSearchParamsFromRoute.value.infants
}))

const selectSortOption = (option) => {
  activeTab.value = option
  isSortDropdownOpen.value = false
}

const buildSearchPayload = ({
  from,
  to,
  departureDate,
  returnDate,
  travelType: customTravelType
}) => {
  const base = baseSearchParamsFromRoute.value

  return {
    from,
    to,
    departureDate: normalizeDateForApi(departureDate),
    returnDate: returnDate ? normalizeDateForApi(returnDate) : '',
    adults: base.adults,
    children: base.children,
    infants: base.infants,
    flightType: base.flightType,
    travelType: customTravelType || base.travelType
  }
}


const performSearch = async (payload) => {
  if (!payload?.from || !payload?.to || !payload?.departureDate) {
    return
  }

  // ریست فیلترهای کلاس پروازی قبل از سرچ جدید
  activeFilters.value = {
    ...activeFilters.value,

    economy: false,
    premiumEconomy: false,
    business: false,
    premiumBusiness: false,
    first: false,
    premiumFirst: false,

    airlines: [],
    departureTimeRange: null
  }

  searchStarted.value = false

  try {
    await flightStore.searchFlights(payload)
  } finally {
    searchStarted.value = true
  }
}


// const handleDateChange = async (dateObj) => {
//   const newDate = dateObj?.fullDate
//   if (!newDate) return

//   const cleanedDate = String(newDate)
//     .replace(/\//g, '-')
//     .trim()

//   selectedDate.value = cleanedDate

//   const isSelectingReturnFlight =
//     travelType.value === 'round-trip' &&
//     flightStore.currentStep === 1 &&
//     !!flightStore.selectedDepartureFlight

//   await router.replace({
//     query: {
//       ...route.query,
//       ...(isSelectingReturnFlight
//         ? { returnDate: cleanedDate }
//         : { departDate: cleanedDate })
//     }
//   })

//   if (isSelectingReturnFlight) {
//     await performSearch(
//       buildSearchPayload({
//         from: baseSearchParamsFromRoute.value.to,
//         to: baseSearchParamsFromRoute.value.from,
//         departureDate: cleanedDate,
//         returnDate: '',
//         travelType: 'one-way'
//       })
//     )

//     return
//   }

//   await performSearch(
//     buildSearchPayload({
//       from: baseSearchParamsFromRoute.value.from,
//       to: baseSearchParamsFromRoute.value.to,
//       departureDate: cleanedDate,
//       returnDate: baseSearchParamsFromRoute.value.returnDate,
//       travelType: baseSearchParamsFromRoute.value.travelType
//     })
//   )
// }
const handleDateChange=async dateObj=>{
  const newDate=dateObj?.fullDate
  if(!newDate)return

  const cleanedDate=String(newDate)
    .replace(/\//g,'-')
    .trim()

  if(
    cleanedDate===selectedDate.value
  ){
    return
  }

  selectedDate.value=cleanedDate

  const isSelectingReturnFlight=
    travelType.value==='round-trip'&&
    flightStore.currentStep===1&&
    !!flightStore.selectedDepartureFlight

  await router.replace({
    query:{
      ...route.query,

      ...(isSelectingReturnFlight
        ?{returnDate:cleanedDate}
        :{departDate:cleanedDate}
      )
    }
  })

  /*
   * اینجا دیگر performSearch نزن.
   * watcher تغییر route خودش Search را اجرا می‌کند.
   */
}

const formStep = computed(() => {
  return travelType.value === 'round-trip' ? 2 : 1
})

const previewStep = computed(() => {
  return travelType.value === 'round-trip' ? 3 : 2
})

const handleSelectFlight = async (flight) => {
  const plainFlight = JSON.parse(JSON.stringify(flight))

  flightStore.cancelAllPendingRequests()

  if (travelType.value === 'one-way') {
    flightStore.selectDepartureFlight(plainFlight)
    flightStore.setCurrentStep(1)
    return
  }

  if (
    plainFlight?.isRoundTrip &&
    plainFlight?.provider !== 'NIRA'
  ) {
    flightStore.selectDepartureFlight(plainFlight)
    flightStore.setCurrentStep(formStep.value)
    return
  }

  if (flightStore.currentStep === 0) {
  flightStore.selectDepartureFlight(plainFlight)
  flightStore.setCurrentStep(1)

  const returnFlightDate = String(
    baseSearchParamsFromRoute.value.returnDate || ''
  )
    .replace(/\//g, '-')
    .trim()

  if (!returnFlightDate) {
    throw new Error('تاریخ پرواز برگشت مشخص نیست')
  }

  selectedDate.value = returnFlightDate

  await performSearch(
    buildSearchPayload({
      from: baseSearchParamsFromRoute.value.to,
      to: baseSearchParamsFromRoute.value.from,
      departureDate: returnFlightDate,
      returnDate: '',
      travelType: 'one-way'
    })
  )

  return
}

  flightStore.selectReturnFlight(plainFlight)
  flightStore.setCurrentStep(formStep.value)
}

const handleEditFlight = async () => {
  resetBookingSelection()

  const departureDate = String(
    baseSearchParamsFromRoute.value.departureDate || ''
  )
    .replace(/\//g, '-')
    .trim()

  selectedDate.value = departureDate

  await performSearch(
    buildSearchPayload({
      from: baseSearchParamsFromRoute.value.from,
      to: baseSearchParamsFromRoute.value.to,
      departureDate,
      returnDate: baseSearchParamsFromRoute.value.returnDate,
      travelType: baseSearchParamsFromRoute.value.travelType
    })
  )

  await scrollToTop()
}

// FlightSearchPanel emits before router.push. Changed search parameters are
// handled by the existing route watcher; unchanged parameters need a new search.
const handleNewFlightSearch = async (searchData) => {
  isSearchModalOpen.value = false
  isFilterModalOpen.value = false
  isSortDropdownOpen.value = false

  const keys = [
    'origin', 'destination', 'departDate', 'returnDate',
    'adl', 'chd', 'inf', 'flightType', 'travelType'
  ]
  const nextQuery = router.resolve({ path: '/flights', query: searchData }).query
  const sameSearch = keys.every(key => nextQuery[key] === route.query[key])

  if (sameSearch) {
    await handleEditFlight()
    return
  }

  // A deliberate new search restarts selection, including a return-date-only edit.
  // The route watcher will perform the search after the new query is applied.
  if (flightStore.selectedDepartureFlight || flightStore.selectedReturnFlight || flightStore.currentStep > 0) {
    resetBookingSelection()
  }
}

const editFlightButtonLabel = computed(() => {
  return selectedTicketsForView.value.length > 1
    ? 'تغییر پروازهای انتخابی'
    : 'تغییر پرواز انتخابی'
})

const isSelectedFlightCard = (flight) => {
  const departureId = flightStore.selectedDepartureFlight?.id
  const returnId = flightStore.selectedReturnFlight?.id

  return flight?.id === departureId || flight?.id === returnId
}

const showFlightDetails = async (flight) => {
  const plainFlight = JSON.parse(JSON.stringify(flight))
  await flightStore.loadFlightDetails(plainFlight)
}
async function loadRouteBasicInfo(){
  try{
    await flightStore.loadBasicAirlines()

    const type=
      String(
        route.query.flightType||
        'domestic'
      )
        .trim()
        .toLowerCase()

    if(type!=='international'){
      return
    }

    const origin=
      String(
        route.query.origin||''
      )
        .trim()
        .toUpperCase()

    const destination=
      String(
        route.query.destination||''
      )
        .trim()
        .toUpperCase()

    const codes=[
      ...new Set(
        [
          origin,
          destination
        ].filter(Boolean)
      )
    ]

    if(!codes.length){
      return
    }

    await Promise.all(
      codes.map(
        code=>
          flightStore
            .loadAirportByCode(code)
      )
    )
  }catch(error){
    console.error(
      'Load route basic info error:',
      error
    )
  }
}
onMounted(async()=>{
  resetBookingSelection()
  window.addEventListener('scroll', handleWindowScroll, {
    passive: true
  })

  handleWindowScroll()
  await loadRouteBasicInfo()

  const qDate=
    String(
      route.query.departDate||''
    )

  if(qDate){
    selectedDate.value=
      qDate
        .replace(/\//g,'-')
        .trim()
  }else{
    selectedDate.value=
      moment()
        .format('YYYY-MM-DD')

    await router.replace({
      query:{
        ...route.query,
        departDate:
          selectedDate.value
      }
    })
  }

  await performSearch(
    buildSearchPayload({
      from:
        baseSearchParamsFromRoute
          .value.from,

      to:
        baseSearchParamsFromRoute
          .value.to,

      departureDate:
        selectedDate.value,

      returnDate:
        baseSearchParamsFromRoute
          .value.returnDate,

      travelType:
        baseSearchParamsFromRoute
          .value.travelType
    })
  )
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleWindowScroll)
})
watch(
  ()=>[
    route.query.origin,
    route.query.destination,
    route.query.departDate,
    route.query.returnDate,
    route.query.adl,
    route.query.chd,
    route.query.inf,
    route.query.flightType,
    route.query.travelType
  ],
  async(newValues, oldValues)=>{
    // با تغییر سرویس، جستجوی پرواز را روی مسیر هتل یا اتوبوس اجرا نکن.
    if (route.path !== '/flights') return
    const searchParams=
      baseSearchParamsFromRoute.value

    if(
      !searchParams.from||
      !searchParams.to||
      !searchParams.departureDate
    ){
      return
    }

    // Preserve the outbound only when changing the return date alone.
    const returnDateOnlyChanged = Array.isArray(oldValues) &&
      newValues[3] !== oldValues[3] &&
      newValues.every((value, index) => index === 3 || value === oldValues[index])

    const isSelectingReturnFlight =
      returnDateOnlyChanged &&
      searchParams.travelType === 'round-trip' &&
      flightStore.currentStep === 1 &&
      !!flightStore.selectedDepartureFlight

    if (isSelectingReturnFlight) {
      flightStore.cancelAllPendingRequests()
      hotelStore.clearRooms()
    } else {
      resetBookingSelection()
    }

    await loadRouteBasicInfo()

    const activeDate=
      isSelectingReturnFlight
        ?searchParams.returnDate
        :searchParams.departureDate

    selectedDate.value=
      String(activeDate||'')
        .replace(/\//g,'-')
        .trim()

    if(isSelectingReturnFlight){
      await performSearch(
        buildSearchPayload({
          from:
            searchParams.to,

          to:
            searchParams.from,

          departureDate:
            searchParams.returnDate,

          returnDate:'',

          travelType:'one-way'
        })
      )

      return
    }

    await performSearch(
      buildSearchPayload({
        from:
          searchParams.from,

        to:
          searchParams.to,

        departureDate:
          searchParams.departureDate,

        returnDate:
          searchParams.returnDate,

        travelType:
          searchParams.travelType
      })
    )
  }
)
watch(
  () => flightStore.currentStep,
  () => {
    scrollToTop()
  }
)
const passengerFormRef = ref(null)
const contactFormRef = ref(null)
const continueShoppingLoading=ref(false)
// توابع کمکی ساخت تاریخ و زمان جاری
function getCurrentDate() {
  return moment().format('YYYY-MM-DD')
}

function getCurrentTime() {
  return moment().format('HH:mm')
}

// تبدیل ارقام فارسی و عربی به انگلیسی
function normalizeDigits(value) {
  const faDigits = '۰۱۲۳۴۵۶۷۸۹'
  const arDigits = '٠١٢٣٤٥٦٧٨٩'

  return String(value ?? '')
    .split('')
    .map((character) => {
      const faIndex = faDigits.indexOf(character)
      if (faIndex !== -1) return String(faIndex)

      const arIndex = arDigits.indexOf(character)
      if (arIndex !== -1) return String(arIndex)

      return character
    })
    .join('')
}
function getLoggedInMobile() {
  const user = getUserData()

  const mobile = normalizeDigits(
    user?.mobile ?? user?.data?.mobile ?? ''
  ).replace(/\D/g, '')

  if (!/^09\d{9}$/.test(mobile)) {
    throw new Error('شماره موبایل حساب کاربری معتبر نیست')
  }

  return mobile
}
// تبدیل تاریخ تولد به فرمت استاندارد میلادی ISO
function toIsoBirthDate(birthDate) {
  if (!birthDate) return ''

  let year
  let month
  let day

  if (typeof birthDate === 'object') {
    year = normalizeDigits(birthDate.year)
    month = normalizeDigits(birthDate.month)
    day = normalizeDigits(birthDate.day)
  }

  if (typeof birthDate === 'string') {
    const normalizedDate = normalizeDigits(birthDate).trim().replace(/-/g, '/')
    const dateParts = normalizedDate.split('/')
    year = dateParts[0]
    month = dateParts[1]
    day = dateParts[2]
  }

  if (!year || !month || !day) return ''

  const formattedBirthDate = [
    String(year).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0')
  ].join('/')

  const isJalaliDate = Number(year) < 1700

  const parsedDate = isJalaliDate
    ? moment(formattedBirthDate, 'jYYYY/jMM/jDD', true)
    : moment(formattedBirthDate, 'YYYY/MM/DD', true)

  if (!parsedDate.isValid()) {
    console.error('Invalid passenger birth date:', birthDate)
    return ''
  }

  return parsedDate.startOf('day').toISOString()
}

// استخراج مالیات‌های مربوط به هر مسافر
function getFlightPassengerTaxes(flight, passengerType) {
  if (!flight) return []

  const normalizedType = String(passengerType || 'ADL').toUpperCase()
  const taxesByPassengerType =
    flight?.contractPassengerTaxes ||
    flight?.passengerTaxes ||
    flight?.taxesByPassengerType ||
    flight?.pricing?.taxesByPassengerType ||
    null

  if (Array.isArray(taxesByPassengerType)) {
    return taxesByPassengerType.map((tax) => ({
      ...tax,
      id: Number(tax?.id || 0),
      contractPassengerId: Number(tax?.contractPassengerId || 0)
    }))
  }

  const typeTaxes =
    taxesByPassengerType?.[normalizedType] ||
    taxesByPassengerType?.[normalizedType.toLowerCase()] ||
    []

  if (Array.isArray(typeTaxes)) {
    return typeTaxes.map((tax) => ({
      ...tax,
      id: Number(tax?.id || 0),
      contractPassengerId: Number(tax?.contractPassengerId || 0)
    }))
  }

  return []
}
function getPassengerUnitPrice(flight, passengerType) {
  if (!flight) return 0

  const pricingItem =
    flightStore.selectedFlightsFinalPricing.find(
      item =>
        String(item?.flightId) === String(flight?.id)
    )

  const passengerPrice =
    pricingItem?.passengerPrices?.find(
      item => item.type === passengerType
    )

  const unitPrice = passengerPrice?.unitPrice

  if (
    unitPrice === undefined ||
    unitPrice === null ||
    String(unitPrice).trim() === '' ||
    !Number.isFinite(Number(unitPrice)) ||
    Number(unitPrice) < 0
  ) {
    throw new Error(
      `قیمت مسافر ${passengerType} مشخص نیست`
    )
  }

  return Number(unitPrice)
}
// نگاشت داده‌های مسافران فرم ورودی به ساختار جدول مسافران API
function mapPassengersToPayload(
  passengers,
  selectedFlights = []
) {
  const departureFlight = selectedFlights[0] || null
  const returnFlight = selectedFlights[1] || null

  if (!departureFlight) {
    throw new Error('پرواز رفت مشخص نیست')
  }

  const isCombinedRoundTrip =
    ['PARTO', 'AIRTOUR'].includes(getFlightSupplier(departureFlight)) &&
    departureFlight.isRoundTrip === true &&
    !returnFlight

  return passengers.map(p => {

    const passengerType = String(
      p?.type || 'ADL'
    ).trim().toUpperCase()

    const departurePrice = getPassengerUnitPrice(
      departureFlight,
      passengerType
    )

    const returnPrice = getPassengerUnitPrice(
      returnFlight,
      passengerType
    )

    const totalPassengerPrice =
      departurePrice + returnPrice

    const nationalCode = normalizeDigits(
      p?.nationalCode
    ).trim()

    const passportNumber = String(
      p?.passportNumber || ''
    ).trim().toUpperCase()

    const nationalityCode = String(
      p?.nationality === 'IR'
        ? 'IR'
        : p?.countryCode || p?.nationality || ''
    ).trim().toUpperCase()

    const isIranianPassenger =
      nationalityCode === 'IR'

    return {
      id: 0,
      contractId: 0,

      fName: String(
        p?.firstName || ''
      ).trim(),

      lName: String(
        p?.lastName || ''
      ).trim(),

      age: passengerType,

      gender:
        p?.gender === 'male' ||
        p?.gender === true,

      birthDate: toIsoBirthDate(
        p?.birthDate
      ),

      codeMelli: nationalCode,

      passportNo:
        passportNumber ||
        (isIranianPassenger
          ? nationalCode
          : ''),

      passportIssueDate:
        p?.passportIssueDate
          ? toIsoBirthDate(p.passportIssueDate)
          : null,

      passportExpDate:
        p?.passportExpDate
          ? toIsoBirthDate(p.passportExpDate)
          : null,

      nationality: nationalityCode,

      // اطلاعات مالی مسافر
      price: totalPassengerPrice,
      paymentable: totalPassengerPrice,

      goTicketPrice: departurePrice,

retTicketPrice:
  isCombinedRoundTrip
    ? 0
    : returnPrice,

      description: '',

      contractPassengerTaxes:
        getFlightPassengerTaxes(
          departureFlight,
          passengerType
        )
    }
  })
}

// فرمت تاریخ پرواز
function formatFlightDate(dateValue) {
  if (!dateValue) return ''

  if (dateValue instanceof Date) {
    const parsed = moment(dateValue)
    return parsed.isValid() ? parsed.format('YYYY-MM-DD') : ''
  }

  if (typeof dateValue === 'number') {
    const parsed = moment(dateValue)
    return parsed.isValid() ? parsed.format('YYYY-MM-DD') : ''
  }

  const normalizedValue = normalizeDigits(String(dateValue)).trim()
  if (!normalizedValue) return ''

  let parsedDate = moment(normalizedValue)
  if (parsedDate.isValid()) {
    return parsedDate.format('YYYY-MM-DD')
  }

  parsedDate = moment(
    normalizedValue,
    [
      'YYYY-MM-DD HH:mm:ss',
      'YYYY/MM/DD HH:mm:ss',
      'YYYY-MM-DD HH:mm',
      'YYYY/MM/DD HH:mm',
      'YYYY-MM-DD',
      'YYYY/MM/DD'
    ],
    true
  )

  if (parsedDate.isValid()) {
    return parsedDate.format('YYYY-MM-DD')
  }

  console.error('Invalid flight date:', dateValue)
  return ''
}

// فرمت ساعت پرواز
function formatFlightTime(dateTimeValue, fallbackTime = '') {
  const value = dateTimeValue || fallbackTime
  if (!value) return ''

  if (value instanceof Date) {
    const parsed = moment(value)
    return parsed.isValid() ? parsed.format('HH:mm') : ''
  }

  if (typeof value === 'number') {
    const parsed = moment(value)
    return parsed.isValid() ? parsed.format('HH:mm') : ''
  }

  const normalizedValue = normalizeDigits(String(value)).trim()
  if (!normalizedValue) return ''

  const timeMatch = normalizedValue.match(/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/)
  if (timeMatch) {
    return `${String(timeMatch[1]).padStart(2, '0')}:${timeMatch[2]}`
  }

  let parsedTime = moment(normalizedValue)
  if (parsedTime.isValid()) {
    return parsedTime.format('HH:mm')
  }

  parsedTime = moment(
    normalizedValue,
    [
      'YYYY-MM-DD HH:mm:ss',
      'YYYY/MM/DD HH:mm:ss',
      'YYYY-MM-DD HH:mm',
      'YYYY/MM/DD HH:mm'
    ],
    true
  )

  if (parsedTime.isValid()) {
    return parsedTime.format('HH:mm')
  }

  console.error('Invalid flight time:', value)
  return ''
}
function resolveAirlineCode(flight){
  return String(
    flight?.airline||
    flight?.airlineCode||
    flight?.airline_code||
    flight?.carrierCode||
    flight?.validatingAirlineCode||
    flight?.marketingAirline||
    flight?.operatingAirline||
    flight?.stepfindip||
    flight?.stepFindIp||
    ''
  )
    .trim()
    .toUpperCase()
}
// دریافت شناسه ایرلاین از استور بر اساس کد ایرلاین
function resolveAirlineId(flight){
  const airlineCode=
    resolveAirlineCode(flight)

  let mappedAirlineId=0

  if(
    typeof flightStore.getAirlineId===
    'function'
  ){
    mappedAirlineId=
      Number(
        flightStore.getAirlineId(
          airlineCode
        )
      )
  }

  if(
    (
      !Number.isInteger(mappedAirlineId)||
      mappedAirlineId<=0
    )&&
    flightStore.airlineIdMap
  ){
    mappedAirlineId=
      Number(
        flightStore
          .airlineIdMap[airlineCode]||0
      )
  }

  if(
    Number.isInteger(mappedAirlineId)&&
    mappedAirlineId>0
  ){
    return mappedAirlineId
  }

  const directAirlineId=
    Number(
      flight?.airlineId
    )

  if(
    Number.isInteger(directAirlineId)&&
    directAirlineId>0
  ){
    return directAirlineId
  }

  console.error(
    'Airline ID not found:',{
      airlineCode,
      flight
    }
  )

  return 0
}
function expandPartoFlightForContract(flight){
  if(
    !flight||
    !isPartoFlight(flight)||
    flight?.isRoundTrip!==true
  ){
    return[flight]
  }

  const outbound={
    ...flight,

    __sourceFlightId:
      flight?.id||null,

    __partoDirection:'OUTBOUND',

    origin:
      flight?.origin||'',

    destination:
      flight?.destination||'',

    departure:
      flight?.departure||'',

    arrival:
      flight?.arrival||'',

    flightNumber:
      flight?.flightNumber||'',

    bookingClass:
      flight?.bookingClass||
      flight?.rbd||
      '',

    rbd:
      flight?.rbd||
      flight?.bookingClass||
      '',

    cabinType:
      flight?.cabinType,

    capacity:
      flight?.capacity,

    aircraftTypeCode:
      flight?.aircraftTypeCode||'',

    aircraftTypeName:
      flight?.aircraftTypeName||'',

    aircraft:
      flight?.aircraftTypeCode||
      flight?.aircraftTypeName||
      '',

    isCharter:
      flight?.isCharter===true,

    isReturn:false,

    segments:
      Array.isArray(flight?.segments)
        ?flight.segments
        :[],

    provider:'PARTO',
    flightSupplier:'PARTO'
  }

  const inbound={
    ...flight,

    __sourceFlightId:
      flight?.id||null,

    __partoDirection:'RETURN',

    origin:
      flight?.returnOrigin||'',

    destination:
      flight?.returnDestination||'',

    departure:
      flight?.returnDeparture||'',

    arrival:
      flight?.returnArrival||'',

    flightNumber:
      flight?.returnFlightNumber||'',

    bookingClass:
      flight?.returnBookingClass||
      flight?.returnRbd||
      '',

    rbd:
      flight?.returnRbd||
      flight?.returnBookingClass||
      '',

    cabinType:
      flight?.returnCabinType,

    capacity:
      flight?.returnCapacity,

    aircraftTypeCode:
      flight?.returnAircraftTypeCode||'',

    aircraftTypeName:
      flight?.returnAircraftTypeName||'',

    aircraft:
      flight?.returnAircraftTypeCode||
      flight?.returnAircraftTypeName||
      '',

    isCharter:
      Array.isArray(
        flight?.returnSegments
      )
        ?flight.returnSegments.some(
            x=>x?.isCharter===true
          )
        :flight?.isCharter===true,

    isReturn:true,

    segments:
      Array.isArray(
        flight?.returnSegments
      )
        ?flight.returnSegments
        :[],

    provider:'PARTO',
    flightSupplier:'PARTO'
  }

  return[
    outbound,
    inbound
  ]
}
function expandFlightsForContract(
  selectedFlights
){
  return(
    Array.isArray(selectedFlights)
      ?selectedFlights
      :[]
  )
    .filter(Boolean)
    .flatMap(flight=>
      isPartoFlight(flight)
        ?expandPartoFlightForContract(
            flight
          )
        :[flight]
    )
}
// اطلاعات شهر از استور؛ بدون حدس نام شهر از روی کد فرودگاه
function getContractAirportInfo(airportCode) {
  const code = String(airportCode || '').trim().toUpperCase()
  const local = [
    ...(flightStore.popularCities || []),
    ...(flightStore.iranAirports || [])
  ].find(item => String(item?.iataCode || '').trim().toUpperCase() === code)
    || [...(flightStore.popularCities || []), ...(flightStore.iranAirports || [])]
      .find(item => String(item?.cityCode || '').trim().toUpperCase() === code)
  const cached = code ? flightStore.getAirportByCode(code) : null
  return {
    cityFarsi: String(cached?.cityNicName || local?.cityNicName || '').trim(),
    cityEnglish: String(cached?.cityName || local?.cityName || '').trim()
  }
}

function getContractFlightCities(flight) {
  const origin = getContractAirportInfo(flight?.origin || flight?.from || flight?.originCode)
  const destination = getContractAirportInfo(flight?.destination || flight?.to || flight?.destinationCode)
  return {
    orgAirportCityFarsi: origin.cityFarsi,
    orgAirportCity: origin.cityEnglish,
    dstAirportCityFarsi: destination.cityFarsi,
    dstAirportCity: destination.cityEnglish
  }
}

async function loadSelectedContractAirports(selectedFlights) {
  const codes = [...new Set(expandFlightsForContract(selectedFlights)
    .flatMap(f => [f?.origin || f?.from || f?.originCode,
      f?.destination || f?.to || f?.destinationCode])
    .map(code => String(code || '').trim().toUpperCase())
    .filter(Boolean))]
  await Promise.all(codes.map(async code => {
    const info = getContractAirportInfo(code)
    if (info.cityFarsi && info.cityEnglish) return
    try {
      await flightStore.loadAirportByCode(code)
    } catch (error) {
      console.warn('Airport basic info unavailable:', code, error)
    }
  }))
}

function getContractPassengerCounts(passengers) {
  const list = Array.isArray(passengers) ? passengers : []
  const count = type => list.filter(p => String(p?.type || 'ADL').trim().toUpperCase() === type).length
  return {
    passengersNo: list.length,
    adultNo: count('ADL'),
    childNoBedNo: count('CHD'),
    infantNo: count('INF')
  }
}

function getContractRouteCities(flight) {
  const cities = getContractFlightCities(flight)
  return {
    sourceCity: cities.orgAirportCityFarsi || cities.orgAirportCity || flight?.origin || '',
    destCity: cities.dstAirportCityFarsi || cities.dstAirportCity || flight?.destination || ''
  }
}

// خواندن داده قبلی flightJson بدون حذف خصوصیات موجود.
function readSepehranFlightJson(value) {
  if (value == null || value === '') return {}

  const data = typeof value === 'string' ? JSON.parse(value) : value

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('اطلاعات flightJson پرواز سپهران معتبر نیست')
  }

  return data
}

function buildSepehranFlightJson(flight) {
  const pricing = (flightStore.selectedFlightsFinalPricing || []).find(
    item => String(item?.flightId) === String(flight?.id)
  )

  const fare = pricing?.fare

  if (!fare || typeof fare !== 'object') {
    throw new Error('اطلاعات Fare پرواز سپهران برای ثبت قرارداد موجود نیست')
  }

  // اطلاعات کامل انتخاب و پاسخ Fare را نگه می‌داریم.
  const { flightJson, ...flightData } = flight

  return JSON.stringify({
    ...readSepehranFlightJson(flightJson),
    ...flightData,
    fare,
    refundRules: fare.refundRules ?? [],
    finalPricing: {
      passengerPrices: pricing.passengerPrices,
      totalPrice: pricing.totalPrice,
      currency: pricing.currency
    }
  })
}

// نیرا: قوانین همان Fare نهایی که قبل از Contract/add دریافت شده است.
function readNiraFlightJson(value) {
  if (value == null || value === '') return {}
  const data = typeof value === 'string' ? JSON.parse(value) : value
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('اطلاعات flightJson پرواز نیرا معتبر نیست')
  }
  return data
}

function buildNiraRefundRules(flight, fare) {
  // مطابق FlightTicketCard: ساختار خام CRCNRules حفظ می‌شود و
  // برای استفاده آسان، هر قانون به title/penalty/type تفکیک می‌شود.
  // درصد و نوع جریمه را از خود وب‌سرویس می‌گیریم، نه مقادیر فرضی.
  let rules = []
  if (fare?.CRCNRules) {
    rules = String(fare.CRCNRules)
      .split('/')
      .map(item => item.trim())
      .filter(Boolean)
      .map(item => {
        const parts = item.split(',')
        return {
          title: String(parts[0] || '').trim(),
          penalty: String(parts[1] || '').trim(),
          type: String(parts[2] || '').trim()
        }
      })
      .filter(item => item.title)
  } else {
    const fallback = flight?.meta?.raw?.refundPolicyDetails ||
      flight?.refundPolicyDetails || []
    rules = Array.isArray(fallback) ? fallback : []
  }

  // مانند سپهران، قوانین هر مسیر در گروه جداگانه آن مسیر قرار می‌گیرند.
  return rules.length ? [{
    refNumber: flight?.id ?? null,
    origin: flight?.origin || '',
    destination: flight?.destination || '',
    rules
  }] : []
}

function buildNiraFlightJson(flight) {
  const pricing = (flightStore.selectedFlightsFinalPricing || []).find(
    item => String(item?.flightId) === String(flight?.id)
  )
  const fare = pricing?.fare ?? null
  const { flightJson, ...flightData } = flight

  return JSON.stringify({
    ...readNiraFlightJson(flightJson),
    ...flightData,
    pricingSource: 'fare',
    fare,
    refundRules: buildNiraRefundRules(flight, fare),
    finalPricing: pricing ? {
      passengerPrices: pricing.passengerPrices,
      totalPrice: pricing.totalPrice,
      currency: pricing.currency
    } : null
  })
}

function buildNiraReservedFlightJson(flight, addedFlight, savedFlight, reserve) {
  // اطلاعات ثبت‌شده در Add باید حتی در صورت نبود flightJson در پاسخ API حفظ شود.
  // اطلاعات اضافیِ ذخیره‌شده توسط API نیز حذف نمی‌شوند.
  const snapshot = {
    ...readNiraFlightJson(savedFlight?.flightJson),
    ...readNiraFlightJson(addedFlight?.flightJson)
  }

  let base = snapshot
  if (!snapshot.fare || !Array.isArray(snapshot.refundRules) || !snapshot.finalPricing) {
    const fallback = readNiraFlightJson(buildNiraFlightJson(flight))
    const fare = snapshot.fare ?? fallback.fare
    base = {
      ...fallback,
      ...snapshot,
      fare,
      refundRules: Array.isArray(snapshot.refundRules)
        ? snapshot.refundRules
        : buildNiraRefundRules(flight, fare),
      finalPricing: snapshot.finalPricing ?? fallback.finalPricing
    }
  }

  return JSON.stringify({
    ...base,
    pnr: reserve?.pnr || base.pnr || ''
  })
}

// AirTour یک پیشنهاد کامل Search برای رفت‌وبرگشت دارد؛
// بدون نرخ تفکیکی مسیرها، به‌صورت یک رکورد با اطلاعات هر دو جهت ثبت می‌شود.
function buildAirtourFlightJson(flight) {
  const pricing = (flightStore.selectedFlightsFinalPricing || []).find(
    item => String(item?.flightId) === String(flight?.id)
  )
  const searchOffer = flight?.meta?.raw
  if (!searchOffer || !pricing || pricing.provider !== 'AIRTOUR') {
    throw new Error('اطلاعات قیمت جستجوی ایرتور برای ثبت قرارداد موجود نیست')
  }

  const { flightJson, ...flightData } = flight
  return JSON.stringify({
    ...flightData,
    pricingSource: 'search',
    searchOffer,
    finalPricing: {
      passengerPrices: pricing.passengerPrices,
      totalPrice: pricing.totalPrice,
      currency: pricing.currency
    }
  })
}

function readAirtourFlightJson(value) {
  if (value == null || value === '') return {}
  const data = typeof value === 'string' ? JSON.parse(value) : value
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('اطلاعات flightJson پرواز ایرتور معتبر نیست')
  }
  return data
}

function buildAirtourReservedFlightJson(flight, addedFlight, savedFlight, reserve) {
  if (reserve?.supplier !== 'AIRTOUR' || !reserve?.pnr || reserve?.status !== 3) {
    throw new Error('رزرو تأییدشده ایرتور برای ثبت قرارداد موجود نیست')
  }

  const snapshot = {
    ...readAirtourFlightJson(addedFlight?.flightJson),
    ...readAirtourFlightJson(savedFlight?.flightJson)
  }

  // قیمت و اطلاعات کامل Search و قوانین کنسلی از Contract/add حفظ می‌شوند.
  let base = snapshot
  if (!snapshot.searchOffer || !snapshot.finalPricing) {
    const fallback = readAirtourFlightJson(buildAirtourFlightJson(flight))
    base = {
      ...fallback,
      ...snapshot,
      searchOffer: snapshot.searchOffer || fallback.searchOffer,
      finalPricing: snapshot.finalPricing || fallback.finalPricing
    }
  }

  return JSON.stringify({
    ...base,
    pnr: reserve.pnr,
    reserveStatus: reserve.status,
    reserveWarnings: reserve.warnings,
    reserveResponse: reserve.reserveResponse
  })
}

// نگاشت داده‌های پروازهای انتخابی استور به ساختار جدول پروازهای API
function mapFlightsToPayload(
  selectedFlights
){
  const contractFlights=
    expandFlightsForContract(
      selectedFlights
    )

  return contractFlights.map(
    f=>{
      const departureValue=
        f?.departure||
        f?.departureDateTime||
        f?.depDateTime||
        ''

      const arrivalValue=
        f?.arrival||
        f?.arrivalDateTime||
        f?.arrDateTime||
        ''

      return{
        contractId:0,
        ...getContractFlightCities(f),
        ...(getFlightSupplier(f) === 'NIRA'
          ? { flightJson: buildNiraFlightJson(f) }
          : {}),
        ...(getFlightSupplier(f) === 'SEPEHRAN'
          ? { flightJson: buildSepehranFlightJson(f) }
          : {}),
        ...(getFlightSupplier(f) === 'AIRTOUR'
          ? { flightJson: buildAirtourFlightJson(f) }
          : {}),

        origin:
          String(
            f?.origin||''
          ).trim(),

        destination:
          String(
            f?.destination||''
          ).trim(),

        flightClass:
  getContractFlightClass(f),

        airlineId:
          resolveAirlineId(f),
         

        flightNumber:
          String(
            f?.flightNumber||''
          ).trim(),

        depDate:
          formatFlightDate(
            departureValue
          ),

        depTime:
          formatFlightTime(
            departureValue
          ),

        arrDate:
          formatFlightDate(
            arrivalValue
          ),

        arrTime:
          formatFlightTime(
            arrivalValue
          ),

        airplaneType:
          String(
            f?.aircraftTypeCode||
            f?.aircraftTypeName||
            f?.aircraft||
            ''
          ).trim(),

        charterFlight:
          f?.isCharter===true,

        description:'',

        flightSupplier:
          String(
            f?.provider||
            f?.flightSupplier||
            ''
          ).trim()
      }
    }
  )
}
async function addContract(payload){
  try{
    return await $fetch(
      'https://api.ahuan.ir/api/Contract/add',
      {
        method:'POST',
        body:payload,
        headers:{
          'Content-Type':'application/json'
        }
      }
    )
  }catch(error){
    console.error(
      'Contract add error:',
      error
    )

    throw new Error(
      'اطلاعات به دیتابیس اضافه نشد.'
    )
  }
}

// ثبت قرارداد و ادامه خرید
// ثبت قرارداد و ادامه خرید
async function onContinueShopping(){
  if(continueShoppingLoading.value)return

 const passengerValid=
  await passengerFormRef.value?.validateAll?.()??false

  const contactValid=
    contactFormRef.value?.validateAll?.()??false

  if(!passengerValid||!contactValid)return

  if(!flightStore.isLoggedIn){
    flightStore.openModal()
    flightStore.pendingAction=()=>onContinueShopping()
    return
  }

  continueShoppingLoading.value=true

  try{
    const passengers=
      passengerFormRef.value?.getData?.()??[]

    const contact=
      contactFormRef.value?.getData?.()??{}

    if(!passengers.length)return

    bookingData.value.passengers=passengers
    bookingData.value.contact=contact

    const passengerCounts={
      adult:passengers.filter(p=>p.type==='ADL').length,
      child:passengers.filter(p=>p.type==='CHD').length,
      infant:passengers.filter(p=>p.type==='INF').length
    }

    try{
      await flightStore.refreshSelectedFlightsPricing(
        passengerCounts
      )
    }catch(error){
      console.error(
        'Error on refreshing fare:',
        error
      )

      

toast.error(
  (flightStore.selectedFlights || []).some(flight => getFlightSupplier(flight) === 'AIRTOUR')
    ? (error?.message || 'دریافت اطلاعات بلیت ایرتور ناموفق بود')
    : 'دریافت اطلاعات بلیت ناموفق بود'
)

      return
    }

    const selectedFlights=
      Array.isArray(flightStore.selectedFlights)
        ?flightStore.selectedFlights.filter(Boolean)
        :[
            flightStore.selectedDepartureFlight,
            flightStore.selectedReturnFlight
          ].filter(Boolean)

    await loadSelectedContractAirports(selectedFlights)

    const contractFlights=
      mapFlightsToPayload(
        selectedFlights
      )

    const contractPassengers=
      mapPassengersToPayload(
        passengers,
        selectedFlights
      )

    const departureFlight=
      flightStore.selectedDepartureFlight||
      selectedFlights[0]||
      null

    const returnFlight=
      flightStore.selectedReturnFlight||
      selectedFlights[1]||
      null

    const totalPrice=
      getFinalFlightPrice(
        departureFlight
      )

    const totalPrice2=
      returnFlight
        ?getFinalFlightPrice(
            returnFlight
          )
        :0

    if(
      !Number.isFinite(totalPrice)||
      totalPrice<=0
    ){
     toast.error(
  'دریافت اطلاعات بلیت ناموفق بود'
)

      return
    }

    if(
      returnFlight&&
      (
        !Number.isFinite(totalPrice2)||
        totalPrice2<=0
      )
    ){
    
      toast.error(
        'قیمت نهایی  پرواز برگشت معتبر نیست.'
)

      return
    }
const passengersTotal = contractPassengers.reduce(
  (sum, passenger) =>
    sum + Number(passenger.price),
  0
)

const contractTotal =
  Number(totalPrice) + Number(totalPrice2)

if (passengersTotal !== contractTotal) {
  throw new Error(
    'مجموع قیمت مسافران با مبلغ کل قرارداد مطابقت ندارد'
  )
}
    const payload={
      id:0,
      salesUnitId: getLoggedInSalesUnitId(),
     userName: getLoggedInMobile(),
      companyId: getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany
        ? normalizeCompanyId(flightStore.selectedContractCompany.companyId) ?? getLoggedInCompanyId()
        : getLoggedInCompanyId(),
      ...(getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany ? { accountCode: flightStore.selectedContractCompany.code } : {}),

      email:
        String(
          contact.email||''
        ).trim(),

      issueDate:getCurrentDate(),
      issueTime:getCurrentTime(),

      ipAddress:'0',
      confirmStatus:'temp',
      contractType:0,
      contractingPartyType:
  getLoggedInCompanyId() === 1 &&
  flightStore.selectedContractCompany
    ? 2
    : 0,
      ...getContractPassengerCounts(passengers),
      ...getContractRouteCities(departureFlight),
      cruise:false,
      hotel:false,
      insurance:false,
      manualOrAutomatic:true,
      other:false,
      showDetail:false,
      systemOrCharter:false,
      taxType:0,
      ticket:true,
      ticketStatus:'temp-first',
      tour:false,
      travelVehicle:'هواپیما',
      visa:false,

      totalPrice,
      totalPrice2,

      contractFlights,
      contractPassengers
    }

    const contractResponse=
      await addContract(
        payload
      )

    currentContractData.value={
      addPayload:payload,
      addResponse:contractResponse
    }

    // console.log(
    //   currentContractData.value.addResponse,
    //   'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
    // )

    flightStore.setCurrentStep(
      previewStep.value
    )
  }
  catch(error){
  console.error(
    'Continue shopping error:',
    error
  )

  toast.error(
    getErrorMessage(
      error,
      'ادامه فرایند با خطا مواجه شد.'
    )
  )
}
  finally{
    continueShoppingLoading.value=false
  }
}



const flightType = computed(() => {
  return route.query.flightType === 'international'
    ? 'international'
    : 'domestic'
})

const bookingData = ref({
  contact: {
    phone: '',
    email: '',
  },
  passengers: [],
})
const travelCardCredit = ref(0)
const travelCardApplied = ref(false)
const travelCardLoading = ref(false)
const travelCardOwnerName = ref('')
const travelCardError = ref('') 
const travelCardData = ref(null)
const appliedTravelCardNumber = ref('')
const priceAfterTravelCard = computed(() => {
  const original = Number(flightStore.finalBookingPrice || 0)
  const credit = Number(travelCardCredit.value || 0)
  return Math.max(original - credit, 0)
})
const handleResetTravelCard = () => {
  travelCardCredit.value = 0
  travelCardApplied.value = false
  travelCardOwnerName.value = ''
  travelCardError.value = ''
  travelCardData.value = null
  appliedTravelCardNumber.value = ''
  // console.log('Travel card reset. Price reverted to original.')
}
const handleApplyTravelCard = async (cardNumber) => {
  if (travelCardLoading.value || paymentLoading.value) return
  const user = getUserData()
  const account = user?.data ?? user
  if (account?.noLimit !== false || ![0, '0'].includes(account?.credit)) {
    handleResetTravelCard()
    travelCardError.value = 'امکان استفاده از سفر کارت برای حساب شما وجود ندارد.'
    return
  }
  try {
    travelCardLoading.value = true
    travelCardApplied.value = false
    travelCardCredit.value = 0
    travelCardOwnerName.value = ''
    travelCardError.value = ''
    travelCardData.value = null
    appliedTravelCardNumber.value = ''

    const normalizedCardNumber =
      String(cardNumber || '').trim()

    const response = await $fetch(
      `https://api.ahuan.ir/api/SafarCard/${encodeURIComponent(normalizedCardNumber)}`
    )

    if (
      response &&
      response.credit !== undefined &&
      Number.isFinite(Number(response.credit)) && Number(response.credit) > 0
    ) {
      travelCardData.value = response
      travelCardCredit.value =
        Number(response.credit)

      travelCardOwnerName.value =
        `${response.firstName || ''} ${response.lastName || ''}`.trim()

      /*
       * شماره‌ای که کاربر وارد کرده و API
       * آن را تأیید کرده است.
       */
      appliedTravelCardNumber.value =
        normalizedCardNumber

      travelCardApplied.value = true
    } else {
      travelCardError.value =
        'اطلاعات کارت معتبر نیست.'
    }
  } catch (error) {
    travelCardApplied.value = false
    travelCardCredit.value = 0
    travelCardOwnerName.value = ''
    travelCardData.value = null
    appliedTravelCardNumber.value = ''

    if (
      error.data &&
      typeof error.data === 'string'
    ) {
      travelCardError.value = error.data
    } else if (error.data?.message) {
      travelCardError.value =
        error.data.message
    } else {
      travelCardError.value =
        'چنین شماره کارتی یافت نشد.'
    }

    console.error(
      'Travel card API error:',
      error
    )
  } finally {
    travelCardLoading.value = false
  }
}


























const currentContractData = ref(null)
const paymentLoading = ref(false)

function getNiraAirlineCode(flight) {
  return String(
    flight?.airlineCode ||
    flight?.carrierCode ||
    flight?.airline?.code ||
    flight?.airline ||
    ''
  ).trim().toUpperCase()
}
function getJalaliDayMonth(dateValue) {
  const formatted = formatFlightDate(dateValue)
  if (!formatted) {
    return { day: '', month: '' }
  }

  const jDate = moment(formatted, 'YYYY-MM-DD').format('jDD/jMM')
  const [day, month] = jDate.split('/')

  return {
    day: day || '',
    month: month || ''
  }
}

function getPassengerGenderTitle(passenger) {
  const isMale = passenger?.gender === 'male' || passenger?.gender === true
  return isMale ? 'MR' : 'MISS'
}
function getPassengerGenderCode(passenger) {
  const isMale = passenger?.gender === 'male' || passenger?.gender === true
  return isMale ? 'M' : 'F'
}
function getPassengerAgeForNira(passenger, referenceDate = null) {
  const birth = parsePassengerBirthDate(passenger?.birthDate)
  if (!birth) return ''

  const ref = referenceDate ? moment(referenceDate) : moment.utc()
  if (!ref.isValid()) return ''

  const ageInYears = ref.diff(birth, 'years')
  return String(Math.max(0, ageInYears))
}
function formatBirthDateForNira(birthDate) {
  return formatNiraDate(birthDate)
}
function buildNiraEdtId(passenger, flightType) {
  const nationality = String(passenger?.nationality || 'IR').toUpperCase()
  const isIranian =
    nationality === 'IR' || nationality === 'IRAN' || nationality === 'ایرانی'

  const isDomestic = flightType === 'domestic'
  const gender = getPassengerGenderCode(passenger)
  const birthDate = formatBirthDateForNira(passenger?.birthDate)

  const nationalId = normalizeDigits(passenger?.nationalCode || '').trim()
  const passportNo = normalizeDigits(passenger?.passportNumber || '').trim()

  const firstName = String(passenger?.firstName || '').trim().toUpperCase()
  const lastName = String(passenger?.lastName || '').trim().toUpperCase()

  if (isIranian && isDomestic) {
    return [
      'I',
      '',
      nationalId,
      '',
      birthDate,
      gender,
      '',
      '',
      ''
    ].join('_')
  }

  return [
    'P',
    isIranian ? 'IRN' : nationality || '',
    passportNo,
    isIranian ? 'IRN' : nationality || '',
    birthDate,
    gender,
    '',
    lastName,
    firstName
  ].join('_')
}
function buildNiraContact(contact) {
  const mobile = normalizeDigits(contact?.phone || contact?.mobile || '').replace(/\D/g, '')
  const email = String(contact?.email || '').trim()

  return [mobile, '', email].filter((item, index) => item || index !== 1).join('|')
}
async function reserveNiraFlight(
  flight,
  passengers,
  contact
){
  try{
    const params=
      new URLSearchParams()

    params.set(
      'AirLine',
      getNiraAirlineCode(flight)
    )

    params.set(
      'cbSource',
      String(
        flight?.origin||''
      ).trim()
    )

    params.set(
      'cbTarget',
      String(
        flight?.destination||''
      ).trim()
    )

    const flightClass = String(
  flight?.bookingClass || flight?.rbd || ''
).trim().toUpperCase()

if (!flightClass) {
  throw new Error('کلاس رزرو پرواز نیرا مشخص نیست')
}

params.set('FlightClass', flightClass)

    params.set(
      'FlightNo',
      String(
        flight?.flightNumber||''
      ).trim()
    )

    params.set(
      'Day',
      getJalaliDayMonth(
        flight?.departure
      ).day
    )

    params.set(
      'Month',
      getJalaliDayMonth(
        flight?.departure
      ).month
    )

    params.set(
      'DepartureDate',
      formatFlightDate(
        flight?.departure
      )
    )

    params.set(
      'No',
      String(passengers.length)
    )

    params.set(
      'edtContact',
      buildNiraContact(contact)
    )

    const passengersInfo=
      passengers
        .map(
          (passenger,index)=>{
            const n=index+1

            return[
              `edtName${n}=${encodeURIComponent(
                `${String(
                  passenger?.firstName||''
                ).trim()}${getPassengerGenderTitle(passenger)}`
              )}`,

              `edtLast${n}=${encodeURIComponent(
                String(
                  passenger?.lastName||''
                ).trim()
              )}`,

              `edtAge${n}=${encodeURIComponent(
                getPassengerAgeForNira(
                  passenger
                )
              )}`,

              `edtID${n}=${encodeURIComponent(
                buildNiraEdtId(
                  passenger,
                  flightType.value
                )
              )}`
            ].join('&')
          }
        )
        .join('&')

    params.set(
      'PassengersInfo',
      passengersInfo
    )

    const url=
      `https://api.ahuan.ir/api/Nira/GetReserve?${params.toString()}`

    const response=
      await $fetch(
        url,
        {
          method:'GET'
        }
      )

    let parsedResponse=response

    if(
      typeof parsedResponse==='string'
    ){
      parsedResponse=
        JSON.parse(parsedResponse)
    }

    const result=
      parsedResponse?.AirReserve?.[0]

    if(!result){
      throw new Error()
    }

    const errorText=
      String(
        result?.Error||''
      ).trim()

    const pnr=
      String(
        result?.PNR||''
      ).trim()

    if(
      errorText&&
      errorText!=='Success'&&
      errorText!=='No Err'
    ){
      console.error(
        'Nira reserve provider error:',
        errorText
      )

      throw new Error()
    }

    if(!pnr){
      throw new Error()
    }

    return{
      pnr,
      raw:parsedResponse
    }
  }catch(error){
    console.error(
      'Nira reserve error:',
      error
    )

    throw new Error(
      'رزرو پرواز با موفقیت انجام نشد.'
    )
  }
}

async function reserveNiraFlights(selectedFlights, passengers, contact) {
  const results = []

  for (const flight of selectedFlights) {
    if (!isNiraFlight(flight)) {
      throw new Error('فعلاً فقط رزرو پروازهای NIRA در این متد پیاده‌سازی شده است')
    }

    const reserveResult = await reserveNiraFlight(flight, passengers, contact)
    results.push({
      flightId: flight?.id || null,
      airline: getNiraAirlineCode(flight),
      pnr: reserveResult.pnr,
      reserveResponse: reserveResult.raw
    })
  }

  return results
}

async function saveOrUpdateContract(
  payload
){
  try{
    return await $fetch(
      'https://api.ahuan.ir/api/Contract/update',
      {
        method:'PUT',
        body:payload,
        headers:{
          'Content-Type':'application/json'
        }
      }
    )
  }catch(error){
    console.error(
      'Contract update error:',
      error
    )

    throw new Error(
      'افزودن اطلاعات به دیتابیس موفقیت‌آمیز نبود.'
    )
  }
}




function formatNiraDate(dateInput) {
  const m = parsePassengerBirthDate(dateInput)
  if (!m) return ''

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const day = String(m.date()).padStart(2, '0')
  const month = monthNames[m.month()]
  const year = String(m.year()).slice(-2)

  return `${day}${month}${year}`
}


function getFinalFlightPrice(flight) {
  if (!flight) return 0

  const pricingItems = Array.isArray(
    flightStore.selectedFlightsFinalPricing
  )
    ? flightStore.selectedFlightsFinalPricing
    : []

  const pricingItem = pricingItems.find(
    item =>
      String(item?.flightId || '') ===
      String(flight?.id || '')
  )

  const price = Number(
    pricingItem?.totalPrice || 0
  )

  return Number.isFinite(price)
    ? price
    : 0
}

async function checkNiraCredit(selectedFlights) {
  const flights = Array.isArray(selectedFlights)
    ? selectedFlights.filter(Boolean)
    : []

  const finalPricingItems = Array.isArray(
    flightStore.selectedFlightsFinalPricing
  )
    ? flightStore.selectedFlightsFinalPricing
    : []

  const niraFlights = flights.filter(
    (flight) =>
      String(flight?.provider || '')
        .trim()
        .toUpperCase() === 'NIRA'
  )

  if (!niraFlights.length) {
    return []
  }

  if (!finalPricingItems.length) {
    throw new Error(
      'قیمت نهایی پروازها هنوز دریافت نشده است'
    )
  }

  /*
   * گروه‌بندی بر اساس airline
   *
   * HH + HH => یک درخواست اعتبار
   * HH + PA => دو درخواست اعتبار
   */
  const airlineGroups = new Map()

  for (const flight of niraFlights) {
    const airlineCode = String(
      flight?.airline || ''
    )
      .trim()
      .toUpperCase()

    if (!airlineCode) {
      throw new Error(
        `کد ایرلاین پرواز ${
          flight?.flightNumber || ''
        } مشخص نیست`
      )
    }

    /*
     * قیمت نهایی همین پرواز را از
     * selectedFlightsFinalPricing پیدا می‌کنیم.
     */
    const pricingItem =
      finalPricingItems.find(
        (item) =>
          item?.flightId === flight?.id
      )

    if (!pricingItem) {
      console.error(
        'Final pricing item not found:',
        {
          flight,
          finalPricingItems
        }
      )

      throw new Error(
        `قیمت نهایی پرواز ${
          flight?.flightNumber || ''
        } پیدا نشد`
      )
    }

    const flightPrice = Number(
      pricingItem?.totalPrice || 0
    )

    if (
      !Number.isFinite(flightPrice) ||
      flightPrice <= 0
    ) {
      throw new Error(
        `قیمت نهایی پرواز ${
          flight?.flightNumber || ''
        } معتبر نیست`
      )
    }

    if (!airlineGroups.has(airlineCode)) {
      airlineGroups.set(
        airlineCode,
        {
          airlineCode,
          requiredAmount: 0,
          flights: []
        }
      )
    }

    const group =
      airlineGroups.get(airlineCode)

    group.requiredAmount += flightPrice

    group.flights.push({
      flightId:
        flight?.id || null,

      flightNumber:
        flight?.flightNumber || '',

      origin:
        flight?.origin || '',

      destination:
        flight?.destination || '',

      price:
        flightPrice
    })
  }

  const results = []

  /*
   * برای هر ایرلاین فقط یک درخواست CRD
   */
for(const group of airlineGroups.values()){
  try{
    const response=
      await $fetch(
        'https://api.ahuan.ir/api/Nira/Command',
        {
          method:'GET',

          query:{
            AirLine:
              group.airlineCode,

            Command:'CRD'
          }
        }
      )

    const responseText=
      typeof response==='string'
        ?response
        :String(
            response
              ?.AirNRSCommand
              ?.Response||
            ''
          )

    const creditMatch=
      responseText.match(
        /CREDIT\s*:\s*([\d,]+)\s*IRR/i
      )

    if(!creditMatch){
      throw new Error()
    }

    const credit=
      Number(
        creditMatch[1]
          .replace(/,/g,'')
      )

    if(
      !Number.isFinite(credit)
    ){
      throw new Error()
    }

    if(
      credit<
      group.requiredAmount
    ){
      throw new Error()
    }

    results.push({
      airlineCode:
        group.airlineCode,

      credit,

      requiredAmount:
        group.requiredAmount,

      remainingCredit:
        credit-
        group.requiredAmount,

      flights:
        group.flights,

      raw:
        response
    })
  }catch(error){
    console.error(
      'Nira credit error:',
      error
    )

    throw new Error(
      'پرواز فاقد اعتبار است.'
    )
  }
}

  return results
}

function parsePassengerBirthDate(birthDate) {
  if (!birthDate) return null

  if (
    typeof birthDate === 'object' &&
    birthDate.calendar === 'jalali' &&
    birthDate.year &&
    birthDate.month &&
    birthDate.day
  ) {
    const jy = Number(birthDate.year)
    const jm = Number(birthDate.month)
    const jd = Number(birthDate.day)

    const g = toGregorian(jy, jm, jd)
    const parsed = moment.utc(`${g.gy}-${g.gm}-${g.gd}`, 'YYYY-M-D', true)
    return parsed.isValid() ? parsed : null
  }

  if (typeof birthDate === 'string') {
    const parsed = moment.utc(birthDate)
    return parsed.isValid() ? parsed : null
  }

  return null
}


















function getFlightSupplier(flight) {
  return String(
    flight?.provider ||
    flight?.flightSupplier ||
    ''
  ).trim().toUpperCase()
}
function isNiraFlight(flight) {
  return getFlightSupplier(flight) === 'NIRA'
}

function isMahanFlight(flight) {
  return getFlightSupplier(flight) === 'MAHAN'
}
function isPartoFlight(flight){
  return getFlightSupplier(flight)==='PARTO'
}
function hasPartoFlights(flights){
  return(flights||[])
    .some(isPartoFlight)
}
function getPartoFareSourceCode(flight){
  return String(
    flight?.fareSourceCode||
    flight?.meta?.fareSourceCode||
    flight?.meta?.raw?.fareSourceCode||
    ''
  ).trim()
}

function getPartoFareType(flight){
  return Number(
    flight?.meta?.fareType??
    flight?.meta?.raw
      ?.airItineraryPricingInfo
      ?.fareType??
    flight?.fareType
  )
}
function getPartoPassengerType(
  passenger
){
  const type=String(
    passenger?.type||
    passenger?.age||
    'ADL'
  )
    .trim()
    .toUpperCase()

  if(type==='CHD')return 2
  if(type==='INF')return 3

  return 1
}

function getPartoGender(
  passenger
){
  const value=String(
    passenger?.gender??''
  )
    .trim()
    .toLowerCase()

  if(
    passenger?.gender===true||
    value==='male'||
    value==='m'
  ){
    return 0
  }

  return 1
}

function getPartoPassengerTitle(
  passenger
){
  const passengerType=
    getPartoPassengerType(
      passenger
    )

  const isMale=
    getPartoGender(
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
function mapPassengerToParto(
  passenger
){
  const partoNationality=
    passenger?.nationality==='IR'
      ?'IR'
      :String(
          passenger?.countryCode||
          passenger?.nationality||
          ''
        )
          .trim()
          .toUpperCase()

  return{
    dateOfBirth:
      toIsoBirthDate(
        passenger?.birthDate
      ),

    gender:
      getPartoGender(
        passenger
      ),

    passengerType:
      getPartoPassengerType(
        passenger
      ),

    passengerName:{
      passengerFirstName:
        passenger?.firstName||'',

      passengerMiddleName:'',

      passengerLastName:
        passenger?.lastName||'',

      passengerTitle:
        getPartoPassengerTitle(
          passenger
        )
    },

    passport:{
      country:
        partoNationality,

      expiryDate:
        toIsoBirthDate(
          passenger?.passportExpDate
        )||null,

      issueDate:
        toIsoBirthDate(
          passenger?.passportIssueDate
        )||'',

      passportNumber:
        passenger?.passportNumber||''
    },

    nationalId:
      partoNationality==='IR'
        ?String(
            passenger?.nationalCode||''
          )
        :'',

    nationality:
      partoNationality,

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

async function checkPartoCredit(
  flight
){
  const response=
    await getParoCredit()

  if(response?.success!==true){
    throw new Error(
      response?.error?.message||
      'دریافت اعتبار Parto ناموفق بود'
    )
  }

  const balance=
    Number(
      response?.balance
    )

  const requiredAmount=
    Number(
      flight?.priceFrom||
      flight?.meta?.totalFare||
      0
    )

  if(
    !Number.isFinite(balance)
  ){
    throw new Error(
      'موجودی Parto معتبر نیست'
    )
  }

  if(
    !Number.isFinite(requiredAmount)||
    requiredAmount<=0
  ){
    throw new Error(
      'مبلغ پرواز Parto معتبر نیست'
    )
  }

  if(
    balance<requiredAmount
  ){
    throw new Error(
      'اعتبار Parto برای رزرو این پرواز کافی نیست'
    )
  }

  return{
    balance,
    requiredAmount,
    remainingBalance:
      balance-requiredAmount,

    raw:response
  }
}
function getMahanRawFlight(flight) {
  return flight?.meta?.raw || {}
}

function getMahanItineraries(flight) {
  const raw = getMahanRawFlight(flight)
  return Array.isArray(raw?.flightItinerary) ? raw.flightItinerary : []
}

function isMahanRoundTrip(flight) {
  return Boolean(
    flight?.isRoundTrip ||
    getMahanItineraries(flight).length > 1
  )
}
function getMahanPassengerType(passenger) {
  const type = String(
    passenger?.type ||
    passenger?.passengerType ||
    passenger?.PassengerType ||
    ''
  ).trim().toLowerCase()

  if (type === 'infant' || type === 'inf' || type === '3') return 3
  if (type === 'child' || type === 'chd' || type === '2') return 2
  return 1
}

function getMahanGender(gender) {
  const value = String(gender || '').trim().toLowerCase()

  if (
    value === 'female' ||
    value === 'f' ||
    value === '2' ||
    value === 'زن'
  ) {
    return 2
  }

  return 1
}

function getMahanDocType(passenger) {
  if (passenger?.passportNumber) return 2
  return 1
}

function toMahanIsoDate(value) {
  const isoDate = toIsoBirthDate(value)
  return isoDate || null
}

function mapPassengerToMahan(passenger, contactInfo = {}) {
  return {
    firstName: passenger?.firstNameEn || passenger?.englishName || passenger?.firstName || '',
    persianFirstName: passenger?.firstNameFa || passenger?.persianName || '',
    lastName: passenger?.lastNameEn || passenger?.englishFamily || passenger?.lastName || '',
    persianLastName: passenger?.lastNameFa || passenger?.persianFamily || '',
    docId: passenger?.passportNumber || passenger?.nationalCode || '',
    docType: getMahanDocType(passenger),
    birthDate: toMahanIsoDate(
      passenger?.birthDateGregorian ||
      passenger?.birthDateIso ||
      passenger?.birthDate
    ),
    passengerType: getMahanPassengerType(passenger),
    passportExpireDate: toMahanIsoDate(
      passenger?.passportExpireDateGregorian ||
      passenger?.passportExpireDateIso ||
      passenger?.passportExpireDate
    ),
    phoneNumber: contactInfo?.mobile || passenger?.mobile || '',
    email: contactInfo?.email || passenger?.email || '',
    gender: getMahanGender(passenger?.gender),
    passportIssueCountry: passenger?.passportIssueCountry || 'IR',
    issueCountry: passenger?.issueCountry || 'IR'
  }
}
function buildMahanReservePayload({
  flight,
  passengers,
  contactInfo,
  credentials
}) {
  const raw = getMahanRawFlight(flight)

  const searchToken =
    raw?.searchToken ||
    flight?.searchToken ||
    ''

  const threshold =
    raw?.threshold ||
    flight?.threshold ||
    ''

  const officialFactorId =
    raw?.officialFactorId ||
    flight?.officialFactorId ||
    ''

  const flightId =
    flight?.id ||
    raw?.id ||
    ''

  if (!flightId) {
    throw new Error('شناسه پرواز ماهان برای رزرو موجود نیست')
  }

  return {
    //  request:{
    searchToken,
    reserveRequest: {
      searchToken,
      flightId,
      threshold,
      officialFactorId,
      passengers: (passengers || []).map((passenger) =>
        mapPassengerToMahan(passenger, contactInfo)
      )
    },
    handlerParameterRequest: {
      providerName: raw?.providerName || 'Mahan',
      userName: credentials?.userName || '',
      password: credentials?.password || '',
      baseUrl: credentials?.baseUrl || '',
      agancyName: raw?.agancyName || credentials?.agancyName || 'Ahuan'
    }
    //  }
    
  }
}
async function reserveMahanFlight(
  flight,
  passengers,
  contactInfo
){
  try{
    if(
      !flight||
      !isMahanFlight(flight)
    ){
      throw new Error()
    }

    const payload=
      buildMahanReservePayload({
        flight,
        passengers,
        contactInfo,

        credentials:{
          userName:'APIAHOVAN',
          password:'AHVN@3298',

          baseUrl:
            'https://reservations.mahanair.co.ir/webservices/services/AAResWebServices',

          agancyName:'Ahuan'
        }
      })

    const response=
      await $fetch(
        'https://api.ahuan.ir/api/Mahan/Reserve',
        {
          method:'POST',
          body:payload,

          headers:{
            'Content-Type':
              'application/json'
          }
        }
      )

    const reserveInfo=
      Array.isArray(
        response?.reserveInfos
      )
        ?response.reserveInfos[0]
        :null

    if(!reserveInfo){
      throw new Error()
    }

    if(
      reserveInfo?.error?.code&&
      reserveInfo.error.code!==0
    ){
      console.error(
        'Mahan provider error:',
        reserveInfo?.error
      )

      throw new Error()
    }

    const pnr=
      reserveInfo?.airlinePnr||
      reserveInfo?.providerPnr||
      reserveInfo?.pnr||
      ''

    if(!pnr){
      throw new Error()
    }

    return{
      pnr,
      reserveResponse:response
    }
  }catch(error){
    console.error(
      'Mahan reserve error:',
      error
    )

    throw new Error(
      'رزرو ماهان موفقیت‌آمیز نبود.'
    )
  }
}
async function reservePartoFlight(
  flight,
  passengers,
  contactInfo
){
  try{
    if(
      !flight||
      !isPartoFlight(flight)
    ){
      throw new Error(
        'پرواز خارجی معتبر نیست.'
      )
    }

    const fareSourceCode=
      getPartoFareSourceCode(
        flight
      )

    if(!fareSourceCode){
      throw new Error(
        'اطلاعات پرواز خارجی کامل نیست.'
      )
    }

    /*
     * 1. CREDIT
     */
    const credit=
      await checkPartoCredit(
        flight
      )

    /*
     * 2. REVALIDATE
     */
    const revalidate=
      await revalidateParoFlight(
        fareSourceCode
      )

    if(
      !revalidate
    ){
      throw new Error(
        'تأیید اطلاعات پرواز خارجی ناموفق بود.'
      )
    }

    const fareType=
      Number(
        revalidate
          ?.pricedItinerary
          ?.airItineraryPricingInfo
          ?.fareType??
        getPartoFareType(
          flight
        )
      )

    // console.log(
    //   'PARTO REVALIDATE:',
    //   revalidate
    // )

    // console.log(
    //   'PARTO FARE TYPE:',
    //   fareType
    // )

    /*
     * WEB FARE
     *
     * قبل از پرداخت Book انجام نمی‌شود.
     */
    if(fareType===4){
      return{
        flightId:
          flight?.id||null,

        supplier:'PARTO',

        airline:
          flight?.airline||'',

        pnr:'',
        uniqueId:'',

        fareType,

        partoFlow:
          'BOOK_AFTER_PAYMENT',

        fareSourceCode,

        creditResponse:
          credit,

        revalidateResponse:
          revalidate,

        reserveResponse:null
      }
    }

    /*
     * NORMAL FARE
     */
    const airTravelers=
      (passengers||[])
        .map(
          mapPassengerToParto
        )

    if(!airTravelers.length){
      throw new Error(
        'اطلاعات مسافران پرواز خارجی موجود نیست.'
      )
    }

    const bookingPayload={
      fareSourceCode,

      clientUniqueId:
        `AHUAN-${Date.now()}`,

      markupForAdult:0,
      markupForChild:0,
      markupForInfant:0,

      cancellationGuaranteeId:'',

      travelerInfo:{
        phoneNumber:
          contactInfo?.mobile||
          contactInfo?.phone||
          '',

        email:
          contactInfo?.email||
          '',

        ownerPhoneNumber: getLoggedInMobile(),

        ownerEmail:
          contactInfo?.email||
          '',

        airTravelers
      },

      payLaterServiceId:''
    }

    // console.log(
    //   'PARTO BOOK PAYLOAD:',
    //   bookingPayload
    // )

    /*
     * BOOK
     */
    const book=
      await bookParoFlight(
        bookingPayload
      )

    // console.log(
    //   'PARTO BOOK RESPONSE:',
    //   book
    // )

    if(
      !book||
      book?.success!==true
    ){
      throw new Error(
        'رزرو پرواز خارجی موفقیت‌آمیز نبود.'
      )
    }

    if(!book?.uniqueId){
      throw new Error(
        'شناسه رزرو پرواز خارجی دریافت نشد.'
      )
    }

    return{
      flightId:
        flight?.id||null,

      supplier:'PARTO',

      airline:
        flight?.airline||'',

      pnr:
        book.uniqueId,

      uniqueId:
        book.uniqueId,

      fareType,

      fareSourceCode,

      category:
        book?.category,

      status:
        book?.status,

      priceChange:
        book?.priceChange===true,

      warningMessage:
        book?.warningMessage||[],

      partoFlow:
        'ISSUE_AFTER_PAYMENT',

      creditResponse:
        credit,

      revalidateResponse:
        revalidate,

      reserveResponse:
        book
    }
  }catch(error){
    console.error(
      'Foreign flight reserve error:',
      error
    )

    const message=
      String(
        error?.response?._data?.message||
        error?.data?.message||
        error?.message||
        ''
      )

    /*
     * خطاهای مشخص خودمان را حفظ می‌کنیم.
     */
    if(
      message.includes('پرواز خارجی')||
      message.includes('مسافران')
    ){
      throw new Error(
        message
      )
    }

    /*
     * هیچ نام فنی Parto به کاربر نمایش داده نشود.
     */
    throw new Error(
      'رزرو پرواز خارجی موفقیت‌آمیز نبود.'
    )
  }
}
// TODO: استعلام اعتبار واقعی ایرتور پس از دریافت API Credit.
async function checkAirtourCredit(selectedFlights) {
  return true
}

// Enumهای تأییدشده AirTour.Core.Enums.
const AIRTOUR_RESERVE_ENUMS = {
  passengerType: { ADL: 1, CHD: 2, INF: 3 },
  docType: { NationalCode: 1, PassportNumber: 2 },
  gender: { Male: 1, Female: 2 }
}

// تاریخ تولد/انقضای پاسپورت فقط تاریخ تقویمی است.
// نیمه‌شب UTC ساخته می‌شود تا تاریخ به روز قبل تبدیل نشود.
function toAirtourIsoDate(value) {
  if (!value) return null

  let year, month, day, calendar
  if (typeof value === 'object') {
    year = normalizeDigits(value.year)
    month = normalizeDigits(value.month)
    day = normalizeDigits(value.day)
    calendar = String(value.calendar || '').trim().toLowerCase()
  } else {
    const match = normalizeDigits(value).trim().match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:[T ].*)?$/)
    if (!match) return null
    ;[, year, month, day] = match
  }

  if (![year, month, day].every(part => /^\d+$/.test(String(part ?? '')))) return null
  let y = Number(year), m = Number(month), d = Number(day)

  const jalali = calendar === 'jalali' || calendar === 'persian' ||
    (!calendar && y < 1700)
  if (jalali) {
    if (!jalaali.isValidJalaaliDate(y, m, d)) return null
    const converted = toGregorian(y, m, d)
    ;({ gy: y, gm: m, gd: d } = converted)
  }

  if (y < 1000 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) return null
  const date = new Date(Date.UTC(y, m - 1, d))
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null
  }
  return date.toISOString()
}

function mapPassengerToAirtour(passenger, contactInfo) {
  const type = String(passenger?.type || '').trim().toUpperCase()
  const passengerType = AIRTOUR_RESERVE_ENUMS.passengerType[type]
  if (!passengerType) {
    throw new Error('نوع مسافر برای رزرو ایرتور مشخص نیست')
  }

  const genderValue = passenger?.gender
  const genderText = String(genderValue ?? '').trim().toLowerCase()
  const gender = genderValue === true || ['male', 'm', '1'].includes(genderText)
    ? AIRTOUR_RESERVE_ENUMS.gender.Male
    : genderValue === false || ['female', 'f', '2'].includes(genderText)
      ? AIRTOUR_RESERVE_ENUMS.gender.Female
      : null
  if (!gender) {
    throw new Error('جنسیت مسافر برای رزرو ایرتور مشخص نیست')
  }

  const nationality = String(
    passenger?.nationality === 'IR' ? 'IR' : passenger?.countryCode || passenger?.nationality || ''
  ).trim().toUpperCase()
  const nationalCode = normalizeDigits(passenger?.nationalCode || '').trim()
  // در رزرو فعلی ایرتور docId فقط کد ملی است؛ پاسپورت جایگزین آن نمی‌شود.
  if (nationality !== 'IR' || !/^\d{10}$/.test(nationalCode)) {
    throw new Error('رزرو فعلی ایرتور نیاز به کد ملی ۱۰ رقمی مسافر ایرانی دارد')
  }
  const docId = nationalCode
  const docType = AIRTOUR_RESERVE_ENUMS.docType.NationalCode

  const birthDate = toAirtourIsoDate(
    passenger?.birthDateGregorian || passenger?.birthDateIso || passenger?.birthDate
  )
  const passportExpireDate = null

  const firstName = String(passenger?.firstNameEn || passenger?.englishName || passenger?.firstName || '').trim()
  const lastName = String(passenger?.lastNameEn || passenger?.englishFamily || passenger?.lastName || '').trim()
  if (!firstName || !lastName || !birthDate) {
    throw new Error('نام، نام خانوادگی یا تاریخ تولد مسافر برای رزرو ایرتور ناقص است')
  }

  const phoneNumber = normalizeDigits(contactInfo?.mobile || '').trim()
  const email = String(contactInfo?.email || '').trim()
  if (!/^09\d{9}$/.test(phoneNumber) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('شماره موبایل یا ایمیل دریافت‌کننده بلیط ایرتور معتبر نیست')
  }

  return {
    firstName,
    persianFirstName: String(passenger?.firstNameFa || passenger?.persianName || '').trim(),
    lastName,
    persianLastName: String(passenger?.lastNameFa || passenger?.persianFamily || '').trim(),
    docId,
    docType,
    birthDate,
    passengerType,
    passportExpireDate,
    phoneNumber,
    email,
    gender,
    passportIssueCountry: ''
  }
}

async function checkSepehranCredit(selectedFlights) {
  // TODO: دریافت اعتبار واقعی سپهران
  return true
}

function mapPassengerToSepehran(passenger, contactInfo) {
  const passengerTypes = {
    ADL: 'Adult',
    CHD: 'Child',
    INF: 'Infant'
  }

  const passengerType = passengerTypes[
    String(passenger?.type || '').trim().toUpperCase()
  ]

  if (!passengerType) {
    throw new Error('نوع مسافر برای رزرو سپهران مشخص نیست')
  }

  // در این مرحله فقط رزرو داخلی با کد ملی تست می‌شود.
  const nationality = String(
    passenger?.nationality === 'IR'
      ? 'IR'
      : passenger?.countryCode || passenger?.nationality || 'IR'
  ).trim().toUpperCase()

  const docId = normalizeDigits(passenger?.nationalCode || '').trim()

  if (nationality !== 'IR' || !/^\d{10}$/.test(docId)) {
    throw new Error('تست رزرو سپهران فعلاً فقط برای مسافر ایرانی با کد ملی معتبر است')
  }

  const accompaniedNationalId = normalizeDigits(
    passenger?.accompaniedNationalId || ''
  ).trim()

  if (passengerType === 'Infant' && !/^\d{10}$/.test(accompaniedNationalId)) {
    throw new Error('برای تست رزرو نوزاد، کد ملی همراه باید مشخص باشد')
  }

  let gender
  if (passenger?.gender === 'male' || passenger?.gender === true) {
    gender = 'Male'
  } else if (passenger?.gender === 'female' || passenger?.gender === false) {
    gender = 'Female'
  } else {
    throw new Error('جنسیت مسافر برای رزرو سپهران مشخص نیست')
  }

  const birthDate = toIsoBirthDate(passenger?.birthDate)

  const firstName = String(
    passenger?.firstNameEn || passenger?.englishName || passenger?.firstName || ''
  ).trim()
  const lastName = String(
    passenger?.lastNameEn || passenger?.englishFamily || passenger?.lastName || ''
  ).trim()

  if (!firstName || !lastName || !birthDate) {
    throw new Error('نام، نام خانوادگی یا تاریخ تولد مسافر ناقص است')
  }

  return {
    accompaniedNationalId,
    firstName,
    persianFirstName: String(passenger?.firstNameFa || passenger?.persianName || '').trim(),
    lastName,
    persianLastName: String(passenger?.lastNameFa || passenger?.persianFamily || '').trim(),
    docId,
    docType: 'NationalCode',
    birthDate,
    passengerType,
    passportExpireDate: null,
    phoneNumber: contactInfo.mobile,
    email: contactInfo.email,
    gender,
    passportIssueCountry: '',
    issueCountry: nationality
  }
}

// لغو فقط برای PNR صادرشده توسط نیرا انجام می‌شود.
async function cancelNiraPnr(airline, pnr) {
  const airlineCode = String(airline || '').trim().toUpperCase()
  const reservationPnr = String(pnr || '').trim()

  if (!airlineCode || !reservationPnr) {
    throw new Error('کد ایرلاین یا PNR نیرا برای لغو موجود نیست')
  }

  const params = new URLSearchParams({
    AirLine: airlineCode,
    PNR: reservationPnr
  })

  const response = await $fetch(
    `https://api.ahuan.ir/api/Nira/CancelPNR?${params.toString()}`,
    { method: 'GET', retry: 0 }
  )

  const parsed = typeof response === 'string' ? JSON.parse(response) : response
  const rows = parsed?.AirCancelPNR

  if (!Array.isArray(rows) || rows.length !== 1) {
    throw new Error('پاسخ لغو PNR نیرا قابل تأیید نیست')
  }

  const lines = String(rows[0]?.Error || '')
    .split(/\r?\n/)
    .map(line => line.trim().toUpperCase())
    .filter(Boolean)

  // پاسخ موفق تأییدشده: No Error COMMAND / PNR CANCELLED
  if (
    lines.length !== 2 ||
    lines[0] !== 'NO ERROR COMMAND' ||
    lines[1] !== 'PNR CANCELLED'
  ) {
    throw new Error('لغو PNR نیرا توسط وب‌سرویس تأیید نشد')
  }

  return true
}

// وقتی پاسخ رزرو سپهران صراحتاً عدم رزرو را اعلام نکرده باشد،
// تلاش مجدد خودکار مجاز نیست (Timeout/پاسخ ناقص/تداخل رزرو).
function isExplicitSepehranRejection(response, flight) {
  const rows = Array.isArray(response) ? response : [response]
  const ids = new Set(
    [flight?.id, flight?.outboundOfferId, flight?.returnOfferId]
      .filter(Boolean)
      .map(String)
  )
  const hasIdentifier = value =>
    value != null && !['', '0'].includes(String(value).trim())

  return rows.length > 0 && rows.every(row => {
    const status = String(row?.status || '').toUpperCase().replace(/[\s_-]/g, '')

    if (
      !ids.has(String(row?.flightId || '')) ||
      !['FAILED', 'REJECTED', 'NOTBOOKED'].includes(status) ||
      hasIdentifier(row?.referenceId) ||
      !Array.isArray(row?.reserveInfos) ||
      !row.reserveInfos.length
    ) {
      return false
    }

    return row.reserveInfos.every(info => {
      const message = String(info?.error?.message || '')

      return !hasIdentifier(info?.providerPnr) &&
        !hasIdentifier(info?.airlinePnr) &&
        !hasIdentifier(info?.error?.duplicateReference) &&
        !/duplicate|already|تکرار|قبلا|قبلاً/i.test(message)
    })
  })
}

function parseSepehranReservation(response, flight) {
  const rows = Array.isArray(response) ? response : [response]

  if (!rows.length) {
    throw new Error('پاسخ رزرو سپهران خالی است')
  }

  const expectedFlightIds = new Set(
    [flight?.id, flight?.outboundOfferId, flight?.returnOfferId]
      .filter(Boolean)
      .map(String)
  )

  const providerPnrs = new Set()
  const airlinePnrs = new Set()
  const referenceIds = new Set()

  for (const row of rows) {
    if (!expectedFlightIds.has(String(row?.flightId || ''))) {
      throw new Error('شناسه پرواز پاسخ رزرو سپهران با پرواز انتخابی مطابقت ندارد')
    }

    const infos = row?.reserveInfos
    if (!Array.isArray(infos) || !infos.length) {
      throw new Error('اطلاعات رزرو سپهران در پاسخ موجود نیست')
    }

    for (const info of infos) {
      const code = info?.error?.code
      const message = String(info?.error?.message || '').trim()

      if ((code != null && !['', '0'].includes(String(code).trim())) || message) {
        throw new Error(message || 'رزرو سپهران با خطا مواجه شد')
      }

      const providerPnr = String(info?.providerPnr || '').trim()
      if (!providerPnr) {
        throw new Error('کد رزرو سپهران دریافت نشد')
      }

      providerPnrs.add(providerPnr)

      const airlinePnr = String(info?.airlinePnr || '').trim()
      if (airlinePnr) airlinePnrs.add(airlinePnr)
    }

    if (String(row?.status || '').toUpperCase() !== 'BOOKED') {
      throw new Error('رزرو سپهران در وضعیت Booked قرار ندارد')
    }

    if (row?.referenceId != null) referenceIds.add(row.referenceId)
  }

  // مدل فعلی قرارداد برای پرواز ترکیبی یک رکورد دارد.
  // اگر پاسخ چند PNR متفاوت داشت، هیچ‌کدام را به اشتباه جایگزین نکن.
  if (providerPnrs.size !== 1) {
    throw new Error('پاسخ رزرو سپهران چند PNR متفاوت دارد؛ وضعیت رزرو را بررسی کنید')
  }

  return {
    pnr: [...providerPnrs][0],
    airlinePnr: airlinePnrs.size === 1 ? [...airlinePnrs][0] : null,
    referenceId: referenceIds.size === 1 ? [...referenceIds][0] : null,
    referenceIds: [...referenceIds]
  }
}

// فقط دو پیشنهاد مستقل و تک‌مسیره از نیرا و ایرتور قابل ترکیب هستند.
function isNiraAirtourMixedRoundTrip(flights) {
  return Array.isArray(flights) &&
    flights.length === 2 &&
    flights.every(flight => flight && !flight.isRoundTrip) &&
    flights.filter(flight => getFlightSupplier(flight) === 'NIRA').length === 1 &&
    flights.filter(flight => getFlightSupplier(flight) === 'AIRTOUR').length === 1
}

// تنها پاسخ عدم رزرو قطعی که تا این مرحله در ایرتور دیده شده OFFER_NOT_FOUND است.
// وجود PNR، پاسخ ناقص، timeout یا تغییر قیمت را عدم رزرو قطعی تلقی نکن.
function isExplicitAirtourRejection(response) {
  let data = response
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch { return false }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      String(data.code || '').trim().toUpperCase() !== 'OFFER_NOT_FOUND' ||
      Number(data.status) === 3 ||
      (data.reserveInfos != null &&
        (!Array.isArray(data.reserveInfos) || data.reserveInfos.length !== 0))) {
    return false
  }

  const identifiers = [
    data.pnr, data.PNR, data.providerPnr, data.airlinePnr, data.referenceId,
    data.uniqueId, data.duplicateReference, data.error?.duplicateReference
  ]
  return identifiers.every(value =>
    value == null || ['', '0'].includes(String(value).trim())
  )
}

// ساختار پاسخ موفق مشاهده‌شده ایرتور: status=3، reserveInfos[].pnr.
// تا زمان دریافت مستندات کامل سایر statusها، فقط همین وضعیت پذیرفته می‌شود.
function parseAirtourReservation(response) {
  const data = typeof response === 'string' ? JSON.parse(response) : response
  const infos = data?.reserveInfos

  if (!Array.isArray(infos) || !infos.length) {
    throw new Error(data?.message || 'اطلاعات رزرو ایرتور در پاسخ موجود نیست')
  }

  const pnrs = new Set()
  for (const info of infos) {
    const errorCode = info?.error?.code
    const errorMessage = String(info?.error?.message || '').trim()

    if ((errorCode != null && !['', '0'].includes(String(errorCode).trim())) || errorMessage) {
      throw new Error(errorMessage || String(errorCode || 'رزرو ایرتور با خطا مواجه شد'))
    }

    if (info?.priceChange != null) {
      throw new Error('پاسخ رزرو ایرتور شامل تغییر قیمت است؛ قبل از ادامه وضعیت رزرو را بررسی کنید')
    }

    const pnr = String(info?.pnr ?? '').trim()
    if (!pnr || pnr === '0') {
      throw new Error('کد رزرو ایرتور در پاسخ موجود نیست')
    }
    pnrs.add(pnr)
  }

  if (Number(data.status) !== 3) {
    throw new Error('وضعیت رزرو ایرتور تأیید نشده است')
  }

  // در قرارداد فعلی یک رکورد برای پیشنهاد Pair داریم. چند PNR متفاوت
  // را به یک PNR تبدیل نکن و برای آن حالت تا تعیین مدل ذخیره‌سازی توقف کن.
  if (pnrs.size !== 1) {
    throw new Error('پاسخ رزرو ایرتور چند PNR متفاوت دارد؛ وضعیت رزرو را بررسی کنید')
  }

  return {
    pnr: [...pnrs][0],
    status: Number(data.status),
    warnings: Array.isArray(data.warnings) ? data.warnings : []
  }
}

async function reserveFlightByProvider(
  flight,
  passengers,
  contactInfo
){
  const supplier=
    getFlightSupplier(
      flight
    )

  if(supplier==='NIRA'){
    const result=
      await reserveNiraFlight(
        flight,
        passengers,
        contactInfo
      )

    return{
      flightId:
        flight?.id||null,

      supplier:'NIRA',

      airline:
        flight?.airline||'',

      pnr:
        result?.pnr||'',

      reserveResponse:
        result?.reserveResponse||
        result?.raw||
        result
    }
  }

  // if(supplier==='MAHAN'){
  //   const result=
  //     await reserveMahanFlight(
  //       flight,
  //       passengers,
  //       contactInfo
  //     )

  //   return{
  //     flightId:
  //       flight?.id||null,

  //     supplier:'MAHAN',

  //     airline:
  //       flight?.airline||
  //       'W5',

  //     pnr:
  //       result?.pnr||'',

  //     reserveResponse:
  //       result?.reserveResponse||
  //       result?.raw||
  //       result
  //   }
  // }

  if (supplier === 'AIRTOUR') {
    if (!isProviderReservationTestEnabled('AIRTOUR')) {
      throw new Error('رزرو ایرتور هنوز فقط در حالت تست فعال است')
    }

    let reservePassengers
    try {
      reservePassengers = passengers.map(passenger =>
        mapPassengerToAirtour(passenger, contactInfo)
      )
      // اعتبارسنجی محلی پیش از ارسال POST.
      buildAirtourReservePayload(flight, reservePassengers)
    } catch (error) {
      const validationError = new Error(error?.message || 'اطلاعات رزرو ایرتور معتبر نیست')
      validationError.airtourNotBooked = true
      throw validationError
    }

    let response
    try {
      response = await reserveAirtourFlight(flight, reservePassengers)
    } catch (error) {
      // $fetch در خطای HTTP ممکن است پاسخ JSON را داخل data قرار دهد.
      const errorBody = error?.data ?? error?.response?._data
      const reserveError = new Error(errorBody?.message || error?.message || 'رزرو ایرتور تأیید نشد')
      reserveError.airtourNotBooked = isExplicitAirtourRejection(errorBody)
      throw reserveError
    }

    console.log('AIRTOUR Reserve Test Response:', response)
    let reservation
    try {
      reservation = parseAirtourReservation(response)
    } catch (error) {
      const reserveError = new Error(error?.message || 'رزرو ایرتور تأیید نشد')
      reserveError.airtourNotBooked = isExplicitAirtourRejection(response)
      throw reserveError
    }

    return {
      flightId: flight.id,
      supplier: 'AIRTOUR',
      airline: flight.airline || '',
      ...reservation,
      reserveResponse: response
    }
  }

  if (supplier === 'SEPEHRAN') {
    // تا تکمیل Issue سپهران، فقط در حالت تست مجاز است.
    if (!isProviderReservationTestEnabled('SEPEHRAN')) {
      throw new Error('رزرو سپهران هنوز فقط در حالت تست فعال است')
    }

    let reservePassengers

    try {
      reservePassengers = passengers.map(passenger =>
        mapPassengerToSepehran(passenger, contactInfo)
      )
    } catch (error) {
      // هنوز هیچ درخواست رزرو سپهران ارسال نشده است.
      const validationError = new Error(error?.message || 'اطلاعات مسافر برای رزرو سپهران معتبر نیست')
      validationError.sepehranNotBooked = true
      throw validationError
    }

    const response = await reserveSepehranFlight(
      flight,
      reservePassengers,
      contactInfo
    )

    let reservation

    try {
      reservation = parseSepehranReservation(response, flight)
    } catch (error) {
      const reserveError = new Error(error?.message || 'رزرو سپهران تأیید نشد')
      reserveError.sepehranNotBooked = isExplicitSepehranRejection(response, flight)
      throw reserveError
    }

    return {
      flightId: flight?.id || null,
      supplier: 'SEPEHRAN',
      airline: flight?.airline || '',
      ...reservation,
      reserveResponse: response
    }
  }

  if(supplier==='PARTO'){
    return await reservePartoFlight(
      flight,
      passengers,
      contactInfo
    )
  }

  throw new Error(
    `تامین‌کننده پشتیبانی نمی‌شود: ${
      supplier||'UNKNOWN'
    }`
  )
}
async function reserveFlights(
  flights,
  passengers,
  contactInfo
){
  const safeFlights=
    Array.isArray(flights)
      ?flights.filter(Boolean)
      :[]

  const results=[]

  // در ترکیب نیرا و ایرتور، ترتیب رزرو همیشه ابتدا نیراست تا در صورت
  // خطای ایرتور امکان CancelPNR وجود داشته باشد. ترتیب قرارداد عوض نمی‌شود؛
  // buildUpdateContractPayload رزروها را با flightId تطبیق می‌دهد.
  const reservationOrder = isNiraAirtourMixedRoundTrip(safeFlights)
    ? [
        safeFlights.find(flight => getFlightSupplier(flight) === 'NIRA'),
        safeFlights.find(flight => getFlightSupplier(flight) === 'AIRTOUR')
      ]
    : safeFlights

  for(const flight of reservationOrder){
    const supplier=
      getFlightSupplier(
        flight
      )

    let result

    try {
      result = await reserveFlightByProvider(
        flight,
        passengers,
        contactInfo
      )
    } catch (error) {
      // نیرا موفق شده، سپس رزرو سپهران یا ایرتور ناموفق شده است.
      const bookedNiraFlights = ['SEPEHRAN', 'AIRTOUR'].includes(supplier)
        ? results.filter(item => item?.supplier === 'NIRA' && item?.pnr)
        : []

      if (!bookedNiraFlights.length) {
        throw error
      }

      const supplierName = supplier === 'AIRTOUR' ? 'ایرتور' : 'سپهران'
      try {
        for (const booked of bookedNiraFlights) {
          await cancelNiraPnr(booked.airline, booked.pnr)
        }
      } catch (cancelError) {
        console.error('NIRA CancelPNR rollback failed:', cancelError)
        throw new Error(`رزرو ${supplierName} ناموفق بود و لغو رزرو نیرا تأیید نشد. قبل از تلاش مجدد، وضعیت رزرو را بررسی کنید.`)
      }

      // قفل تست تنها پس از لغو تأییدشده نیرا و عدم رزرو قطعی تأمین‌کننده
      // دوم باز می‌شود. هیچ رزروی به صورت خودکار تکرار نمی‌شود.
      const canRetry = supplier === 'AIRTOUR'
        ? error?.airtourNotBooked === true
        : error?.sepehranNotBooked === true

      const rollbackError = new Error(
        canRetry
          ? (supplier === 'AIRTOUR'
            ? 'رزرو ایرتور ناموفق بود و رزرو نیرا با موفقیت لغو شد. دوباره جستجو کنید.'
            : 'رزرو سپهران ناموفق بود و رزرو نیرا با موفقیت لغو شد. می‌توانید دوباره تلاش کنید.')
          : `رزرو نیرا لغو شد، اما وضعیت رزرو ${supplierName} نامشخص است. قبل از تلاش مجدد، وضعیت ${supplierName} را بررسی کنید.`
      )

      rollbackError.canRetryAfterNiraCancel = canRetry
      throw rollbackError
    }

    results.push(result)

    if(supplier==='NIRA'){
      toast.success(
        'رزرو پرواز با موفقیت انجام شد.'
      )
    }

    if(supplier==='MAHAN'){
      toast.success(
        'رزرو ماهان با موفقیت انجام شد.'
      )
    }

    if(supplier==='PARTO'){
      if(
        result?.partoFlow===
        'BOOK_AFTER_PAYMENT'
      ){
        toast.success(
          'اطلاعات پرواز خارجی با موفقیت تأیید شد.'
        )
      }else{
        toast.success(
          'رزرو پرواز خارجی با موفقیت انجام شد.'
        )
      }
    }
  }

  return results
}
const paymentError = ref('')
async function handleFinalPayment() {
  if (paymentLoading.value) {
    return
  }

  let debugContractId = null
  let airtourReservedPnr = ''
  let mixedNiraReservedPnr = ''

  try {
    paymentLoading.value = true
    paymentError.value = ''

    const selectedFlights =
      Array.isArray(
        flightStore.selectedFlights
      )
        ? flightStore.selectedFlights.filter(
            Boolean
          )
        : [
            flightStore.selectedDepartureFlight,
            flightStore.selectedReturnFlight
          ].filter(Boolean)

    if (!selectedFlights.length) {
      throw new Error(
        'هیچ پروازی برای رزرو انتخاب نشده است'
      )
    }

    const airtourFlights = selectedFlights.filter(
      flight => getFlightSupplier(flight) === 'AIRTOUR'
    )
    const hasAirtourFlights = airtourFlights.length > 0

    if (hasAirtourFlights) {
      if (!isProviderReservationTestEnabled('AIRTOUR')) {
        throw new Error('رزرو ایرتور هنوز فقط در حالت تست فعال است')
      }

      // یک پیشنهاد ایرتور (یک‌طرفه یا Pair)، یا دو پیشنهاد مستقل
      // نیرا + ایرتور. Pair را با پرواز دیگری ترکیب نمی‌کنیم.
      const isSingleAirtourOffer =
        selectedFlights.length === 1 && airtourFlights.length === 1

      if (!isSingleAirtourOffer && !isNiraAirtourMixedRoundTrip(selectedFlights)) {
        throw new Error('ترکیب پروازهای انتخاب‌شده ایرتور معتبر نیست')
      }

      if (!(await checkAirtourCredit(airtourFlights))) {
        throw new Error('اعتبار ایرتور برای رزرو پرواز کافی نیست')
      }
    }

    const sepehranFlights = selectedFlights.filter(
      flight => getFlightSupplier(flight) === 'SEPEHRAN'
    )

    const hasSepehranFlights = sepehranFlights.length > 0
    const hasTestProviders = hasAirtourFlights || hasSepehranFlights

    if (hasSepehranFlights) {
      if (!isProviderReservationTestEnabled('SEPEHRAN')) {
        throw new Error('رزرو سپهران هنوز فقط در حالت تست فعال است')
      }

      const isMixedRoundTrip =
        selectedFlights.length === 2 &&
        sepehranFlights.length === 1 &&
        !sepehranFlights[0].isRoundTrip &&
        selectedFlights.some(flight => getFlightSupplier(flight) === 'NIRA')

      if (selectedFlights.length !== 1 && !isMixedRoundTrip) {
        throw new Error('ترکیب پروازهای انتخاب‌شده معتبر نیست')
      }

      if (!(await checkSepehranCredit(sepehranFlights))) {
        throw new Error('اعتبار سپهران برای رزرو پرواز کافی نیست')
      }
    }

    if (hasNiraFlights(selectedFlights)) {
      await checkNiraCredit(selectedFlights)
    }

    const passengers =
      Array.isArray(
        bookingData.value?.passengers
      )
        ? bookingData.value.passengers
        : []

    if (!passengers.length) {
      throw new Error(
        'اطلاعات مسافران موجود نیست'
      )
    }

   const contact = bookingData.value?.contact || {}
const loginMobile = getLoggedInMobile()

const recipientMobile = contact.buyForOther
  ? normalizeDigits(contact.recipientPhone || '').replace(/\D/g, '')
  : loginMobile

if (!/^09\d{9}$/.test(recipientMobile)) {
  throw new Error('شماره موبایل شخص دیگر معتبر نیست')
}

const contactInfo = {
  mobile: recipientMobile,
  email: String(contact.email || '').trim()
}
    

    // قبل از قفل رزرو تستی، ورودی ایرتور را اعتبارسنجی می‌کنیم.
    // این بخش هیچ درخواست شبکه‌ای ارسال نمی‌کند.
    if (hasAirtourFlights) {
      const reservePassengers = passengers.map(passenger =>
        mapPassengerToAirtour(passenger, contactInfo)
      )
      buildAirtourReservePayload(airtourFlights[0], reservePassengers)
    }

    // بررسی اعتبار و تعیین روش پرداخت قبل از رزرو
    const initialPaymentData = await createPaymentData(contactInfo.mobile)

    // پیش از رزرو واقعی، از وجود شناسه معتبر برای تمام پروازها مطمئن شو.
    resolveSavedContractFlightIds(currentContractData.value, selectedFlights)

    // قفل رزرو تستی حتی هنگام فعال بودن ادامه مسیر پرداخت حفظ می‌شود.
    if (debugPaymentEnabled || hasTestProviders) {
      const saved = currentContractData.value?.addResponse
      debugContractId = Number(saved?.data?.id || saved?.id || 0)
      if (!Number.isSafeInteger(debugContractId) || debugContractId <= 0) {
        throw new Error('شناسه قرارداد برای تست معتبر نیست')
      }
      if (debugReservationAttempts.has(debugContractId)) {
        throw new Error('رزرو این قرارداد قبلاً در حالت تست آغاز شده است؛ قبل از تلاش مجدد وضعیت رزرو را بررسی کنید.')
      }
      debugReservationAttempts.add(debugContractId)
    }

    /*
     * ۱. رزرو پرواز
     */
    const reserveResults =
      await reserveFlights(
        selectedFlights,
        passengers,
        contactInfo
      )

    if (hasAirtourFlights) {
      const airtourResult = reserveResults.find(item => item.supplier === 'AIRTOUR')
      airtourReservedPnr = airtourResult?.pnr || ''
      if (isNiraAirtourMixedRoundTrip(selectedFlights)) {
        mixedNiraReservedPnr = reserveResults.find(item => item.supplier === 'NIRA')?.pnr || ''
        if (!mixedNiraReservedPnr) {
          throw new Error('کد رزرو تأییدشده نیرا موجود نیست')
        }
      }
      if (!airtourReservedPnr) {
        throw new Error('کد رزرو تأییدشده ایرتور موجود نیست')
      }
    }

    if (hasSepehranFlights) {
      const sepehranResult = reserveResults.find(item => item.supplier === 'SEPEHRAN')
      console.log('SEPEHRAN Reserve Test Response:', sepehranResult?.reserveResponse)
    }

    /*
     * ۲. ساخت Payload آپدیت قرارداد
     */
    const updateContractPayload =
      buildUpdateContractPayload({
        currentContractData:
          currentContractData.value,

        selectedFlights,
        reserveResults,
        passengers,
        contactInfo,
        userAccountCode: initialPaymentData.accountCode,
        userCompanyId: initialPaymentData.companyId
      })

    /*
     * ۳. ابتدا Contract/update
     */
    const updateResponse =
      await saveOrUpdateContract(
        updateContractPayload
      )

    /*
     * ۴. دریافت contractId
     */
    const contractId =
      extractContractIdFromUpdate(
        updateResponse
      )

    // برای هر دو Provider تستی، توقف قبل از پرداخت مستقل از اجازه رزرو است.
    // اگر ادامه آزمایشی مجاز باشد، هر دو از مسیر مشترک ذخیره PaymentSession
    // و continuePaymentAfterUpdate عبور می‌کنند؛ نه مسیر میان‌بر Verify.
    if (hasTestProviders && debugPaymentEnabled) {
      const reservedCodes = reserveResults
        .map(item => `${item.supplier}: ${item.pnr}`)
        .join('، ')
      console.log('[DEBUG] Reservation saved; payment stopped:', { contractId, reservedCodes })
      toast.success(`حالت تست: رزرو (${reservedCodes}) ثبت شد؛ پرداخت و Verify متوقف شدند.`)
      return
    }

    /*
     * ۵. بعد از Update،
     * اطلاعات پرداخت ساخته می‌شود.
     */
    const paymentData =
  await createPaymentData(contactInfo.mobile)

    /*
     * ۶. ذخیره در sessionStorage
     */
    const paymentSession=
  savePaymentSession({
    contractId,
    paymentData,
    reserveResults
  })

    /*
     * ۷. ادامه مراحل براساس نوع پرداخت
     */
    if (debugPaymentEnabled) {
      console.log('[DEBUG] Payment stopped before gateway/verify', {
        contractId,
        paymentType: paymentSession.type,
        totalPrice: paymentSession.totalPrice,
        payableAmount: paymentSession.payableAmount
      })
      toast.success('حالت تست: انتقال به درگاه و verify متوقف شد')
      return
    }

    await continuePaymentAfterUpdate(
      paymentSession
    )
  } 
  catch(error){
  // تلاش دوباره فقط بعد از لغو قطعی نیرا و عدم رزرو قطعی سپهران/ایرتور.
  if (
    Number.isSafeInteger(debugContractId) &&
    debugContractId > 0 &&
    error?.canRetryAfterNiraCancel === true
  ) {
    debugReservationAttempts.delete(debugContractId)
  }

  console.error(
    'handleFinalPayment error:',
    error
  )

  paymentError.value = airtourReservedPnr
    ? (mixedNiraReservedPnr
      ? `رزرو نیرا (${mixedNiraReservedPnr}) و ایرتور (${airtourReservedPnr}) انجام شد، اما ثبت قرارداد تأیید نشد. قبل از رزرو مجدد، وضعیت همین PNRها و قرارداد را بررسی کنید.`
      : `رزرو ایرتور با کد ${airtourReservedPnr} انجام شد، اما ثبت قرارداد تأیید نشد. قبل از رزرو مجدد، وضعیت همین PNR و قرارداد را بررسی کنید.`)
    : getErrorMessage(
        error,
        'خطا در رزرو و پرداخت'
      )

  toast.error(
    paymentError.value
  )
}finally{
  paymentLoading.value=false
}
}

// تطبیق رکوردهای ثبت‌شده با پروازهای انتخابی، مستقل از ترتیب پاسخ API.
function resolveSavedContractFlightIds(currentContractData, selectedFlights) {
  const response = currentContractData?.addResponse
  const savedContract = response?.data || response
  const contractId = Number(savedContract?.id)
  const savedFlights = savedContract?.contractFlights
  const selectedRows = mapFlightsToPayload(selectedFlights)

  if (!Number.isSafeInteger(contractId) || contractId <= 0 ||
      !Array.isArray(savedFlights) || !selectedRows.length ||
      savedFlights.length !== selectedRows.length) {
    throw new Error('اطلاعات پروازهای ثبت‌شده در Contract/add معتبر نیست')
  }

  const normalize = value => String(value ?? '').trim().toUpperCase()
  const date = value => normalize(value).split(/[T ]/)[0].replace(/\//g, '-')
  const time = value => normalize(value).slice(0, 5)
  const key = row => JSON.stringify([
    normalize(row.origin), normalize(row.destination),
    normalize(row.flightNumber), date(row.depDate), time(row.depTime),
    normalize(row.airlineId), normalize(row.flightSupplier)
  ])
  const usedIds = new Set()

  return selectedRows.map(row => {
    const matches = savedFlights.filter(saved => key(saved) === key(row))
    if (matches.length !== 1) {
      throw new Error(`رکورد پرواز ${row.flightNumber} در Contract/add به صورت یکتا یافت نشد`)
    }
    const saved = matches[0]
    const id = Number(saved.id)
    if (!Number.isSafeInteger(id) || id <= 0 || usedIds.has(id) ||
        Number(saved.contractId) !== contractId) {
      throw new Error('شناسه رکورد پرواز ثبت‌شده معتبر نیست')
    }
    usedIds.add(id)
    return id
  })
}

function buildUpdateContractPayload({
  currentContractData,
  selectedFlights,
  reserveResults,
  passengers,
  contactInfo,
  userAccountCode = '',
  userCompanyId = null,
  
}) {
  const addPayload = currentContractData?.addPayload || {}
  const addResponse = currentContractData?.addResponse || {}

  const contractId =
    addResponse?.data?.id ||
    addResponse?.id ||
    addPayload?.id ||
    0
const contractSourceFlights=
  expandFlightsForContract(
    selectedFlights
  )

// شناسه‌ها از پاسخ Add و با تطبیق مشخصات پرواز استخراج می‌شوند.
const savedFlightIds = resolveSavedContractFlightIds(
  currentContractData, selectedFlights
)

const contractFlights=
  contractSourceFlights.map(
    (flight, index)=>{

      const sourceFlightId=
        flight?.__sourceFlightId||
        flight?.id

      const reserve=
        (reserveResults||[])
          .find(
            item=>
              String(
                item?.flightId||''
              )===
              String(
                sourceFlightId||''
              )
          )

      let niraFlightJson
      let sepehranFlightJson
      let airtourFlightJson

      if (getFlightSupplier(flight) === 'NIRA') {
        const savedContract = addResponse?.data || addResponse
        const savedFlight = (savedContract?.contractFlights || []).find(
          item => Number(item?.id) === savedFlightIds[index]
        )
        const addedFlight = addPayload?.contractFlights?.[index]
        niraFlightJson = buildNiraReservedFlightJson(
          flight, addedFlight, savedFlight, reserve
        )
      }

      if (getFlightSupplier(flight) === 'AIRTOUR') {
        const savedContract = addResponse?.data || addResponse
        const savedFlight = (savedContract?.contractFlights || []).find(
          item => Number(item?.id) === savedFlightIds[index]
        )
        const addedFlight = addPayload?.contractFlights?.[index]
        airtourFlightJson = buildAirtourReservedFlightJson(
          flight, addedFlight, savedFlight, reserve
        )
      }

      if (getFlightSupplier(flight) === 'SEPEHRAN') {
        const savedContract = addResponse?.data || addResponse
        const savedFlight = (savedContract?.contractFlights || []).find(
          item => Number(item?.id) === savedFlightIds[index]
        )
        const addedFlight = addPayload?.contractFlights?.[index]

        const snapshot = {
          ...readSepehranFlightJson(savedFlight?.flightJson),
          ...readSepehranFlightJson(addedFlight?.flightJson)
        }

        // از همان داده ثبت‌شده در Add استفاده می‌کنیم؛ در صورت نبود
        // داده (قرارداد قدیمی)، از Fare موجود در استور استفاده می‌شود.
        const base = snapshot.fare
          ? snapshot
          : { ...snapshot, ...readSepehranFlightJson(buildSepehranFlightJson(flight)) }

        if (!reserve?.pnr) {
          throw new Error('کد رزرو سپهران برای ثبت قرارداد موجود نیست')
        }

        sepehranFlightJson = JSON.stringify({
          ...base,
          providerPnr: reserve.pnr,
          airlinePnr: reserve.airlinePnr ?? null,
          referenceId: reserve.referenceId ?? null,
          referenceIds: reserve.referenceIds || [],
          reserveResponse: reserve.reserveResponse
        })
      }

    return {
      id: savedFlightIds[index],
      contractId,
      ...(getFlightSupplier(flight) === 'NIRA'
        ? { flightJson: niraFlightJson }
        : {}),
      ...(getFlightSupplier(flight) === 'SEPEHRAN'
        ? { flightJson: sepehranFlightJson }
        : {}),
      ...(getFlightSupplier(flight) === 'AIRTOUR'
        ? { flightJson: airtourFlightJson }
        : {}),
      ...getContractFlightCities(flight),
      origin: flight?.origin || flight?.from || flight?.originCode || '',
      destination: flight?.destination || flight?.to || flight?.destinationCode || '',
      flightClass: getContractFlightClass(flight),
      airlineId: resolveAirlineId(flight),
      flightNumber: flight?.flightNumber || flight?.flightNo || '',
      depDate: formatFlightDate(
        flight?.departure || flight?.departureDateTime || flight?.depDate || ''
      ),
      depTime: formatFlightTime(
        flight?.departure || flight?.departureDateTime || flight?.depTime || ''
      ),
      arrDate: formatFlightDate(
        flight?.arrival || flight?.arrivalDateTime || flight?.arrDate || ''
      ),
      arrTime: formatFlightTime(
        flight?.arrival || flight?.arrivalDateTime || flight?.arrTime || ''
      ),
      airplaneType:
        flight?.aircraft ||
        flight?.airplaneType ||
        flight?.aircraftType ||
        flight?.aircraftTypeCode ||
        '',
      charterFlight:
        flight?.isCharter === true ||
        flight?.charterFlight === true,
      description: '',
      destination: flight?.destination || flight?.to || flight?.destinationCode || '',
      flightSupplier: flight?.provider || flight?.flightSupplier || '',
      pnr: reserve?.pnr || '',
      reserveResponse: reserve?.reserveResponse || null
    }
  })

// ترتیب این آرایه از انتخاب کاربر می‌آید، نه از پاسخ بک‌اند.
// PNR رزرو نیرا، providerPnr سپهران و PNR ایرتور در اطلاعات مسافر
// ثبت می‌شوند؛ هنگام Issue می‌توان PNR نهایی ایرلاین را جایگزین کرد.
// برای پارتو UniqueId الزاماً PNR ایرلاین نیست؛ منطق آن تغییر نمی‌کند.
const getPassengerReservationPnr = flight => {
  const supplier = String(flight?.flightSupplier || '').trim().toUpperCase()
  if (!['NIRA', 'SEPEHRAN', 'AIRTOUR'].includes(supplier)) {
    return null
  }
  const pnr = String(flight?.pnr || '').trim()
  if (!pnr) {
    throw new Error(`کد رزرو پرواز ${supplier} برای ثبت در اطلاعات مسافر موجود نیست`)
  }
  return pnr
}

const goTicketPNR = getPassengerReservationPnr(contractFlights[0])

// پیشنهاد Pair سپهران/ایرتور یک رکورد پرواز و یک PNR مشترک دارد.
// هر دو مسیر همان کد رزرو را دریافت می‌کنند. در یک‌طرفه، برگشت null است.
const isCombinedProviderRoundTrip =
  contractFlights.length === 1 &&
  contractSourceFlights.length === 1 &&
  contractSourceFlights[0]?.isRoundTrip === true &&
  ['SEPEHRAN', 'AIRTOUR'].includes(getFlightSupplier(contractSourceFlights[0]))

const retTicketPNR = isCombinedProviderRoundTrip
  ? goTicketPNR
  : getPassengerReservationPnr(contractFlights[1])

const savedContract=
  currentContractData?.addResponse?.data||
  currentContractData?.addResponse||
  {}

const savedPassengers=
  Array.isArray(savedContract?.contractPassengers)
    ?savedContract.contractPassengers
    :[]

const mappedPassengers=
  mapPassengersToPayload(
    passengers||[],
    selectedFlights||[]
  )

const contractPassengers=
  mappedPassengers.map(
    (passenger,index)=>{
      const savedPassenger=
        savedPassengers[index]

      if(!savedPassenger){
        throw new Error(
          `مسافر شماره ${index+1} در خروجی Contract/add پیدا نشد`
        )
      }

      return{
        ...savedPassenger,
        ...passenger,

        id:Number(
          savedPassenger.id
        ),

        contractId,
        goTicketPNR,
        retTicketPNR
      }
    }
  )

  return {
    ...addPayload,
    ...getContractPassengerCounts(passengers),
    salesUnitId: getLoggedInSalesUnitId(),
    companyId: getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany
        ? normalizeCompanyId(flightStore.selectedContractCompany.companyId) ?? getLoggedInCompanyId()
        : (userAccountCode ? normalizeCompanyId(userCompanyId) : null) ?? getLoggedInCompanyId(),
    ...(getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany ? { accountCode: flightStore.selectedContractCompany.code } : (userAccountCode ? { accountCode: userAccountCode } : (addPayload?.accountCode != null ? { accountCode: null } : {}))),

  id: contractId,

 userName: getLoggedInMobile(),

  email: String(
    contactInfo?.email || ''
  ).trim(),

contractDesc:
  addPayload?.contractDesc || '',

  contractFlights,
  contractPassengers
  }
}


function hasNiraFlights(flights) {
  return (flights || []).some(isNiraFlight)
}








const PAYMENT_SESSION_KEY = 'flight_payment_session'

const formshaparakRef = ref(null)

const formshaparak = reactive({
  bankToken: ''
})
function getUserData() {
  const userCookie = useCookie('user_data')

  let userData = userCookie.value

  if (typeof userData === 'string') {
    try {
      userData = JSON.parse(userData)
    } catch {
      userData = null
    }
  }

  return userData
}

function normalizeCompanyId(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return null
  if (String(value).trim() === '') return null

  const companyId = Number(value)
  return Number.isSafeInteger(companyId) && companyId > 0
    ? companyId
    : null
}

function getLoggedInCompanyId() {
  const user = getUserData()
  return normalizeCompanyId(user?.companyId ?? user?.data?.companyId)
}
function getLoggedInSalesUnitId() {
  const user = getUserData()

  return user?.salesUnitId ?? null
}
async function fetchPaymentAccount() {
  const mobile = getLoggedInMobile()
  let response
  try {
    response = await $fetch(`https://api.ahuan.ir/api/Auth/users/${encodeURIComponent(mobile)}`, {
      method: 'GET', cache: 'no-store', retry: 0
    })
  } catch (error) {
    console.error('User account request failed:', error)
    throw new Error('دریافت اعتبار حساب امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.')
  }
  const account = response?.data ?? response
  const raw = account?.credit
  if (typeof account?.noLimit !== 'boolean' ||
      !['number', 'string'].includes(typeof raw) ||
      String(raw).trim() === '' || !Number.isFinite(Number(raw))) {
    throw new Error('اطلاعات اعتبار حساب معتبر نیست.')
  }
  return { noLimit: account.noLimit, credit: Number(raw), accountCode: String(account?.accountCode ?? '').trim(), companyId: normalizeCompanyId(account?.companyId) }
}

async function createPaymentData(recipientMobile) {
  const totalPrice = Number(flightStore.finalBookingPrice || 0)
  if (!Number.isFinite(totalPrice) || totalPrice <= 0)
    throw new Error('مبلغ کل قرارداد معتبر نیست')
  const email = String(bookingData.value?.contact?.email || '').trim()
  const mobile = normalizeDigits(recipientMobile || '').replace(/\D/g, '')
  if (!/^09\d{9}$/.test(mobile))
    throw new Error('شماره موبایل دریافت‌کننده بلیط معتبر نیست')

  const { noLimit, credit, accountCode, companyId } = await fetchPaymentAccount()
  const base = { totalPrice, payableAmount: totalPrice, travelCardUsed: false,
    travelCardAmount: 0, travelCardNumber: '', email, mobile, accountCode, companyId }
  if (noLimit || credit !== 0) {
    handleResetTravelCard()
    if (noLimit) return { ...base, type: 'agency' }
    if (credit >= totalPrice) return { ...base, type: 'credit' }
    throw new Error('امکان خرید وجود ندارد. لطفاً با پشتیبانی تماس بگیرید.')
  }
  const cardCredit = Number(travelCardCredit.value)
  const cardNumber = String(appliedTravelCardNumber.value || '').trim()
  if (travelCardApplied.value && cardNumber && Number.isFinite(cardCredit) && cardCredit > 0) {
    const travelCardAmount = Math.min(cardCredit, totalPrice)
    return { ...base, type: cardCredit >= totalPrice ? 'travelcard' : 'travelcard-gateway',
      payableAmount: cardCredit >= totalPrice ? totalPrice : totalPrice - travelCardAmount,
      travelCardUsed: true, travelCardAmount, travelCardNumber: cardNumber }
  }
  return { ...base, type: 'gateway' }
}
function savePaymentSession({
  contractId,
  paymentData,
  reserveResults=[]
}){
  if (typeof window === 'undefined') {
    throw new Error(
      'sessionStorage در دسترس نیست'
    )
  }

  const normalizedContractId =
    Number(contractId)

  if (
    !Number.isInteger(normalizedContractId) ||
    normalizedContractId <= 0
  ) {
    throw new Error(
      'شناسه قرارداد معتبر نیست'
    )
  }

  const paymentSession = {
    contractId: normalizedContractId,
    type: paymentData.type,
    totalPrice: Number(
      paymentData.totalPrice
    ),
    payableAmount: Number(
      paymentData.payableAmount
    ),
    travelCardUsed:
      paymentData.travelCardUsed === true,
    travelCardAmount: Number(
      paymentData.travelCardAmount || 0
    ),
     travelCardNumber: String(
    paymentData.travelCardNumber || ''
  ).trim(),
   email: String(
    paymentData.email || ''
  ).trim(),

  mobile: String(
    paymentData.mobile || ''
  ).trim(),
  providerResults:
  reserveResults.map(
    item=>({
      flightId:
        item?.flightId||null,

      supplier:
        item?.supplier||'',

      pnr:
        item?.pnr||'',

      uniqueId:
        item?.uniqueId||'',

      fareType:
        item?.fareType??null,

      partoFlow:
        item?.partoFlow||'',
        fareSourceCode:
      item?.fareSourceCode||''
    })
  )
  }

  sessionStorage.setItem(
    PAYMENT_SESSION_KEY,
    JSON.stringify(paymentSession)
  )

  return paymentSession
}
function extractContractIdFromUpdate(
  updateResponse
) {
  const contractId = Number(
    updateResponse?.data?.id ||
    updateResponse?.data?.contractId ||
    updateResponse?.id ||
    updateResponse?.contractId ||
    0
  )

  if (
    !Number.isInteger(contractId) ||
    contractId <= 0
  ) {
    console.error(
      'Invalid Contract/update response:',
      updateResponse
    )

    throw new Error(
      'شناسه قرارداد از پاسخ Update دریافت نشد'
    )
  }

  return contractId
}

async function requestBankToken({
  amount,
  contractId
}){
  try{
    const bankAmount=
      Number(amount)

    if(
      !Number.isFinite(bankAmount)||
      bankAmount<=0
    ){
      throw new Error()
    }

    const revertUrl=
      `${window.location.origin}/verify`+
      `?responseData=${encodeURIComponent(contractId)}&`

    const response=
      await $fetch(
        'https://test.ahuan.ir/api/Tejarat/BankToken',
        {
          method:'POST',

          body:{
            amount:bankAmount,
            revertUrl
          }
        }
      )

    const bankToken=
      typeof response==='string'
        ?response
        :response?.data?.tokenIdentity||
          response?.data?.bankToken||
          response?.data?.token||
          response?.tokenIdentity||
          response?.bankToken||
          response?.token||
          response?.data||
          ''

    if(!bankToken){
      throw new Error()
    }

    return String(bankToken)
  }catch(error){
    console.error(
      'BankToken error:',
      error
    )

    throw new Error(
      'ارسال به بانک موفقیت‌آمیز نبود.'
    )
  }
}
async function submitShaparakForm(
  bankToken
) {
  formshaparak.bankToken = bankToken

  await nextTick()

  const form = formshaparakRef.value

  if (!form) {
    throw new Error(
      'فرم شاپرک پیدا نشد'
    )
  }

  HTMLFormElement.prototype.submit.call(
    form
  )
}
async function continuePaymentAfterUpdate(
  paymentSession
) {
  switch (paymentSession.type) {
    /*
     * آژانس به درگاه بانکی نمی‌رود.
     */
    case 'credit':
    case 'agency':
      await router.push({
        path: '/verify',
        query: {
          responseData:
            paymentSession.contractId
        }
      })

      return

    /*
     * پرداخت کامل سفرکارت هم
     * به درگاه بانکی نمی‌رود.
     */
    case 'travelcard':
      await router.push({
        path: '/verify',
        query: {
          responseData:
            paymentSession.contractId
        }
      })

      return

    /*
     * فقط مبلغ باقی‌مانده به بانک می‌رود.
     */
    case 'travelcard-gateway': {
      const bankToken =
        await requestBankToken({
          amount:
            paymentSession.payableAmount,

          contractId:
            paymentSession.contractId
        })

      await submitShaparakForm(
        bankToken
      )

      return
    }

    /*
     * کل مبلغ قرارداد به بانک می‌رود.
     */
    case 'gateway': {
      const bankToken =
        await requestBankToken({
          amount:
            paymentSession.payableAmount,

          contractId:
            paymentSession.contractId
        })

      await submitShaparakForm(
        bankToken
      )

      return
    }

    default:
      throw new Error(
        `نوع پرداخت نامعتبر است: ${paymentSession.type}`
      )
  }
}

</script>




<style>
.list-enter-active,
.list-leave-active {
  transition:
    opacity 0.35s ease,
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.35s ease;
  will-change: transform, opacity;
}

.list-move {
  transition: transform 2s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.list-enter-from {
  opacity: 0;
  transform: translateY(18px) scale(0.97);
  filter: blur(4px);
}

.list-enter-to {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
}

.list-leave-from {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
}

.list-leave-to {
  opacity: 0;
  transform: translateY(-14px) scale(0.98);
  filter: blur(3px);
}

.list-leave-active {
  position: absolute;
  width: 100%;
  pointer-events: none;
  z-index: 0;
}

.animate-enter {
  animation: ticketIn 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.animate-leave {
  animation: ticketOut 0.25s ease forwards;
}

@keyframes ticketIn {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.96);
    filter: blur(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

@keyframes ticketOut {
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
  to {
    opacity: 0;
    transform: translateY(-12px) scale(0.98);
    filter: blur(3px);
  }
}

</style> 