<template>

  <!-- کانتینر اصلی صفحه -->

  <div class="relative w-full">
    <!-- هدر (تصویر) -->

    <div class="h-[404px] w-full">

      <!-- موبایل -->

      <div class="md:hidden text-[22px] bg-[var(--color-gray-100)] w-full h-full pt-[100px]">

        <h2 class="text-center text-[var(--color-primary)] font-rokh">آژانس گردشگری آهوان</h2>

      </div>

      <!-- دسکتاپ -->

      <div class="max-w-[1297px] hidden md:block mx-auto h-[519px] border border-gray-300 rounded-2xl">

        <img class="w-full h-full object-cover rounded-2xl" :src="currentImage" alt="Hero">

      </div>

    </div>
    <!-- کارت جستجو (که روی هدر قرار می‌گیره) -->

    <!-- در موبایل با margin-top منفی میاد بالا و در دسکتاپ هم همینطور -->

   <div class=" relative border border-l-gray-200 border-r-gray-200 border-b-gray-200 border-t-gray-50 z-20 mx-auto -mt-[250px] 0 md:mt-20 w-[95%] max-w-[462px] md:max-w-[1246px] bg-white rounded-3xl shadow-xl min-h-[auto] p-6">

    <div dir="rtl" class="mt-0 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-7 gap-3 md:-mt-[50px]">

      <UiBaseButton 

  v-for="(s, index) in services" 

  :key="s.key" 

  :label="s.label" 

  :icon="s.icon" 
  variant="outline"

  color="white"
  :active="activeService === s.key" 

  @click="selectService(s.key, index)" 
  class="text-[13px] font-black lg:h-[72px] transition-colors"
  :class="[

    activeService === s.key

      ? '!bg-[var(--color-primary)] !text-white !border-[var(--color-primary)]'

      : '!bg-white !text-[var(--color-primary)] !border-[var(--color-primary)]',
    {

      'col-span-2 md:col-start-2 md:col-span-1 xl:col-span-1 xl:col-start-auto':

        index === services.length - 1

    }

  ]"

/>

    </div>

    <div class="w-full my-4 h-[1px] bg-[var(--color-gray-300)] md:hidden"></div>

     <div dir="rtl" v-if="activeService == 'flight'" id="app" class="flex flex-col justify-center">

    <!-- والد شما -->

   <div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 justify-center p-4 md:p-8 gap-4 md:gap-6">

  <!-- UiBaseRadio items -->

  <UiBaseRadio 

    v-model="flightType" 

    value="domestic"

    label="پرواز داخلی" 

    class="mr-2 text-[13px]" 

  />  

  <UiBaseRadio 

    v-model="flightType" 

    value="international"
    :disabled="isInternationalFlightDisabled"
    :class="{ 'opacity-50 pointer-events-none cursor-not-allowed': isInternationalFlightDisabled }"
    label="پرواز خارجی" 

    class="mr-2 text-[13px]" 

  />  

  <UiBaseRadio 

    value="one-way"

    v-model="travelType" 

    label="یک طرفه" 

    class="mr-2 text-[13px]" 

  />  

  <UiBaseRadio 

    value="round-trip"

  v-model="travelType" 

    label="رفت و برگشت" 

    class="mr-2 text-[13px]" 

  />  

</div>

<div dir="rtl" class=" w-full flex flex-col-reverse xl:flex-row xl:flex-reverse">

  <!-- آیتم‌ها را به ترتیب دلخواه بنویسید، چون flex-reverse ترتیب را معکوس می‌کند -->

  <!-- در حالت lg، w-1/4 باعث می‌شود هر کدام 25% عرض را بگیرند -->

  <div class="order-4 xl:order-1 w-full xl:w-1/2 xl:basis-auto">

  <UiOriginDestinationSelector

  ref="originDestinationRef"

  @destination-selected="

    openDatePicker

  "

  :sendFlightType="flightType"

  v-model:mabda="origin"

  v-model:maghsad="destination"

></UiOriginDestinationSelector></div>

  <div class="order-3 xl:order-2 w-full xl:w-1/3 xl:basis-auto">

  <UiBaseDatePicker @date-complete="

    openPassengerSelector

  " ref="datePickerRef" :sendTravelType="travelType"

  v-model:departDate="departDate"

  v-model:returnDate="returnDate"></UiBaseDatePicker></div>

  <div class="order-2 xl:order-3 w-full xl:w-1/3 xl:basis-auto">

  <UiPassengerSelector ref="passengerRef" v-model:adl="adl"

  v-model:chd="chd"

  v-model:inf="inf"></UiPassengerSelector></div>

  <div class="order-1 xl:order-4 flex justify-center items-center w-full xl:w-1/6 xl:basis-auto">

   <UiBaseButton

          class="w-full max-w-[500px] xl:max-w-[500px] h-[40px] !rounded-4xl text-[13px]" 

          label="جستجو"

          variant="filled"

          color="primary"

          :active="false"

:disabled="!origin || !destination || !departDate || !adl"

@click="searchFlights"

/></div>

</div>

  </div>

<!-- جستجوی بلیت اتوبوس -->

<div v-else-if="activeService === 'bus'" dir="rtl" class="mt-1 flex flex-col justify-center">

  <div class="grid w-full grid-cols-1 items-center gap-4 p-4 md:grid-cols-[2fr_2fr_1fr] md:p-5">

    <div class="w-full min-w-0">

      <UiOriginDestinationSelector

        v-model:mabda="busOrigin"

        v-model:maghsad="busDestination"

        @destination-selected="openBusDatePicker"

        source="bus"

        :cities="busCities"

        :popular-cities="busPopularCities"

      />

    </div>

    <div class="w-full min-w-0">

      <UiSingleDatePicker

        ref="busDatePickerRef"

        v-model="busDate"

        label="تاریخ حرکت"

        placeholder="انتخاب تاریخ حرکت"

        :single="true"

      />

    </div>

    <div class="w-full">

      <UiBaseButton

        label="جستجو"

        variant="filled"

        color="primary"

        :active="false"

        :disabled="!busOrigin || !busDestination || !busDate || busOrigin === busDestination || !toBusJalaliDate(busDate)"

        class="h-[40px] w-full !rounded-4xl text-[13px]"

        @click="searchBuses"

      />

    </div>

  </div>

</div>

<div

  v-else-if="activeService === 'hotelAhwan'"

  dir="rtl"

  class="flex flex-col justify-center mt-4"

>

  <div

    class="w-full grid grid-cols-1 md:grid-cols-[2fr_2fr_1fr] gap-4 items-center p-4 md:p-8"

  >
    <div class="w-full">
      <UiBaseAutocomplete

        label="شهر"

        placeholder="نام شهر را جستجو کنید..."

        :items="hotelCities"

        item-text="name"

        item-value="code"

        v-model="hotelCity"

        clearable

        icon='<i class="bi bi-geo-alt"></i>'

        iconPosition="right"

      />

    </div>
    <div class="w-full">

     <UiSingleDatePicker

  ref="ahuanHotelDatePickerRef"

  v-model="hotelDate"

  label=" تاریخ ورود و خروج"

  placeholder="انتخاب تاریخ"

/>

    </div>
    <div class="w-full">

      <UiBaseButton

        label="جستجو"

        variant="filled"

        color="primary"

        :active="false"

        :disabled="!hotelCity||!hotelDate"

        class="w-full max-w-[500px] xl:max-w-[500px] h-[40px] !rounded-4xl text-[13px]" 

        @click="searchAhuanHotel"

      />

    </div>
  </div>

</div>

<!--

|--------------------------------------------------------------------------

| SnappTrip Hotel

|--------------------------------------------------------------------------
-->
<div

  v-else-if="activeService === 'hotel'"

  dir="rtl"

  class="flex flex-col justify-center mt-4"

>
  <div

    class="

      w-full

      grid

      grid-cols-1

      md:grid-cols-[2fr_2fr_1fr]

      gap-4

      items-center

      p-4

      md:p-8

    "

  >
    <!-- City -->

    <div class="w-full">
      <UiBaseAutocomplete

        label="شهر"

        :placeholder="

          hotelStore.snappTripCitiesLoading

            ? 'در حال دریافت شهرها...'

            : 'نام شهر را جستجو کنید...'

        "

        :items="snappTripCities"
        :default-items="snappTripPopularCities"
        item-text="name"

        item-value="code"

        v-model="snappTripCity"

        :disabled="hotelStore.snappTripCitiesLoading"

        clearable

        icon='<i class="bi bi-geo-alt"></i>'

        iconPosition="right"

      />
    </div>
    <!-- Date -->

    <div class="w-full">
      <UiSingleDatePicker

        ref="snappTripDatePickerRef"

        v-model="snappTripDate"

        label="تاریخ ورود و خروج"

        placeholder="انتخاب تاریخ"

      />
    </div>
    <!-- Search -->

    <div class="w-full">
      <UiBaseButton

        label="جستجو"

        variant="filled"

        color="primary"

        :active="false"

        :disabled="

          !snappTripCity||

          !snappTripDate

        "

        class="

          w-full

          max-w-[500px]

          xl:max-w-[500px]

          h-[40px]

          !rounded-4xl

          text-[13px]

        "

        @click="searchSnappTripHotel"

      />
    </div>
  </div>
</div>

<Transition

  v-else

  name="development"

  mode="out-in"

>

  <div

    :key="activeService"

    dir="rtl"

    class="

      mt-4

      flex

      min-h-[50px]

      w-full

      items-center

      justify-center

      md:min-h-[100px]

    "

  >

    <div

      class="

        flex

        flex-col

        items-center

        justify-center

        gap-3

        text-center

      "

    >

      <!-- آیکن -->

      <div class="development-icon">

        <i

          class="

            bi

            bi-tools

            text-[32px]

            text-[var(--color-gray-400)]

          "

        ></i>

      </div>
      <!-- متن -->

      <p

        class="

          text-[13px]

          font-bold

          text-[var(--color-gray-500)]

        "

      >

        این قسمت از سایت در حال توسعه می‌باشد...

      </p>
      <!-- سه نقطه متحرک -->

      <div class="flex items-center gap-1">

        <span class="development-dot"></span>

        <span class="development-dot"></span>

        <span class="development-dot"></span>

      </div>

    </div>

  </div>

</Transition>

  </div>

  </div>

</template>
<script setup>

import {

  ref,

  computed,

  watch,

  nextTick,

  onMounted,

  onUnmounted

} from 'vue'

import { useRouter } from 'vue-router'

import { useFlightStore } from '~/stores/flights'

import { useHotelStore } from '~/stores/hotels'

import { useBusStore } from '~/stores/bus'

const originDestinationRef = ref(null)

const datePickerRef = ref(null)

const passengerRef = ref(null)

// باز شدن خودکار فیلد بعدی بعد از انتخاب واقعی کاربر

const busDatePickerRef = ref(null)

const ahuanHotelDatePickerRef = ref(null)

const snappTripDatePickerRef = ref(null)

async function openBusDatePicker() {

  await nextTick()

  busDatePickerRef.value?.openPicker?.()

}

async function openAhuanHotelDatePicker() {

  await nextTick()

  const picker = ahuanHotelDatePickerRef.value

  if (typeof picker?.openPicker === 'function') picker.openPicker()

  else picker?.$el?.querySelector('input')?.click()

}

async function openSnappTripDatePicker() {

  await nextTick()

  const picker = snappTripDatePickerRef.value

  if (typeof picker?.openPicker === 'function') picker.openPicker()

  else picker?.$el?.querySelector('input')?.click()

}

const hotelStore = useHotelStore()

const busStore = useBusStore()

const busOrigin = ref(null)

const busDestination = ref(null)

const busDate = ref(null)

const busCities = computed(() => busStore.cities || [])

const busPopularCities = computed(() => busStore.popularCities || [])

const router = useRouter()

const origin = ref(null)

const destination = ref(null)

const departDate = ref(null)

const returnDate = ref(null)

const adl = ref(1)

const chd = ref(0)

const inf = ref(0)

const flightType = ref('domestic');

const userCookie = useCookie('user_data')
const restrictedInternationalMobiles = new Set([
  '09129053930',
  
])

const isInternationalFlightDisabled = computed(() => {
  try {
    const raw = userCookie.value
    const user = typeof raw === 'string' ? JSON.parse(raw) : raw
    const mobile = String(
      user?.data?.phoneNumber || user?.data?.mobile ||
      user?.phoneNumber || user?.mobile || ''
    ).trim()
    return restrictedInternationalMobiles.has(mobile)
  } catch {
    return false
  }
})

watch([isInternationalFlightDisabled, flightType], ([disabled, type]) => {
  if (disabled && type === 'international') {
    flightType.value = 'domestic'
    origin.value = null
    destination.value = null
  }
}, { immediate: true, flush: 'sync' })

const travelType = ref('one-way')

const flightOptions = ref([

  {id: 'round-trip' },

  {id: 'one-way' },

  {id: 'international' },

  {id: 'domestic' },

]);

const hotelCity=ref(null)

const hotelDate=ref(null)

const hotelDatePickerOpen=ref(false)
const hotelCities=computed(()=>{
  const items=Array.isArray(

    hotelStore.hotels

  )

    ? hotelStore.hotels
    : []
  return items.map(item=>({
    code:item.id,
    name:item.title
  }))
})

/*

|--------------------------------------------------------------------------

| SnappTrip Hotel

|--------------------------------------------------------------------------

*/
const snappTripCity=
 ref(null)
const snappTripDate=

 ref(null)

// وابسته نبودن به رویداد select کامپوننت Autocomplete

// مقدار انتخابی از v-model بعد از انتخاب شهر بررسی می‌شود.

watch(hotelCity, async (value, previous) => {

  if (value == null || value === '' || String(value) === String(previous)) return

  if (!hotelStore.hotels.some(h => String(h.id) === String(value))) return

  await openAhuanHotelDatePicker()

}, { flush: 'post' })

watch(snappTripCity, async (value, previous) => {

  if (value == null || value === '' || String(value) === String(previous)) return

  if (!hotelStore.snappTripCities.some(c => String(c.id) === String(value))) return

  await openSnappTripDatePicker()

}, { flush: 'post' })

const snappTripCities=

 computed(()=>{
  const items=

   Array.isArray(

    hotelStore.snappTripCities

   )

    ?hotelStore.snappTripCities
    :[]
  return items.map(

   item=>({
    code:

     item.id,
    name:

     item.title,
    stateName:

     item.stateName,
    titleEn:

     item.titleEn
   })

  )
})
const snappTripPopularCities = computed(() =>
  hotelStore.snappTripPopularCities.map(item => ({
    code: item.id,
    name: item.title,
    stateName: item.stateName,
    titleEn: item.titleEn
  }))
)
const openDatePicker = async () => {
  await nextTick()
  datePickerRef.value

    ?.openDepartPicker?.()
}
const openPassengerSelector =

  async () => {
    await nextTick()
    passengerRef.value

      ?.openSelector?.()

  }

const hotelDateLabel = computed(()=>{
  if(!hotelDate.value)
    return ''
  const dates = String(hotelDate.value)
    .split(',')
  if(dates.length !== 2)
    return hotelDate.value
  const formatter = new Intl.DateTimeFormat(

    'fa-IR',

    {

      year:'numeric',

      month:'long',

      day:'numeric'

    }
  )
  const checkIn = formatter.format(
    new Date(dates[0].replace(/\//g,'-'))
  )
  const checkOut = formatter.format(
    new Date(dates[1].replace(/\//g,'-'))
  )
  return `از ${checkIn} تا ${checkOut}`
})
function handleHotelDateChange(value){

  hotelDate.value=value

  hotelDatePickerOpen.value=false

}
function searchAhuanHotel(){
  if(!hotelCity.value || !hotelDate.value)
    return
  const dates = Array.isArray(hotelDate.value)

    ? hotelDate.value
    : String(hotelDate.value).split(',')
  router.push({
    path:`/hotels/${hotelCity.value}`,
    query:{
      checkIn:dates[0],
      checkOut:dates[1]
    }
  })
}

/*

|--------------------------------------------------------------------------

| Search SnappTrip Hotel

|--------------------------------------------------------------------------

*/
function searchSnappTripHotel(){
 if(

  !snappTripCity.value||

  !snappTripDate.value

 ){

  return
 }
 const dates=

  Array.isArray(

   snappTripDate.value

  )

   ?snappTripDate.value

   :String(

     snappTripDate.value

    )

     .split(',')

     .map(

      item=>

       item.trim()
     )
 const checkIn=

  String(

   dates[0]||

   ''

  )

   .trim()

   .replaceAll(

    '/',

    '-'
   )
 const checkOut=

  String(

   dates[1]||

   ''

  )

   .trim()

   .replaceAll(

    '/',

    '-'
   )
 if(

  !checkIn||

  !checkOut

 ){

  return
 }
 router.push({
  path:

   '/hotels',
  query:{
   cityId:

    Number(

     snappTripCity.value

    ),
   checkIn,
   checkOut
  }
 })
}

const images = [

  '/imgs/ticketbooking/flightbackground.png',

  '/imgs/ticketbooking/flightbackground3.png',

  '/imgs/ticketbooking/flightbackground6.png',

  '/imgs/ticketbooking/flightbackground2.png',

  '/imgs/ticketbooking/flightbackground5.png',

  '/imgs/ticketbooking/flightbackground4.png',

  '/imgs/ticketbooking/flightbackground7.png'

]
const services = [

  { key: 'flight', label: 'بلیط هواپیما', icon: '✈︎' },

  { key: 'package', label: 'تور (گروهی)', icon: '🎒︎' },

  { key: 'hotelAhwan', label: 'هتل آهوان', icon: '🏨︎' },

  { key: 'hotel', label: 'هتل', icon: '🏢︎' },

  { key: 'bus', label: 'اتوبوس', icon: '🚌︎' },

  { key: 'train', label: 'قطار', icon: '🚆︎' },

  { key: 'insurance', label: 'بیمه سفر', icon: '⛨' }

]
const activeService = ref("flight")

const currentSlide = ref(0)
const currentImage = computed(() => images[currentSlide.value] || images[0])
const selectService=

 async(

  serviceKey,

  index

 )=>{
  activeService.value=

   serviceKey

  currentSlide.value=

   index

  resetAutoSlide()

  if (serviceKey === 'bus') {
    try {
      await busStore.loadOrigins()
    } catch (error) {
      console.error('LOAD NIRA BUS ORIGINS ERROR:', error)
    }
  }

  /*

  |--------------------------------------------------------------------------

  | SnappTrip Hotel

  |--------------------------------------------------------------------------

  */
  if(

   serviceKey==='hotel'

  ){
   try{
    await hotelStore

     .loadSnappTripCities()
   }

   catch(error){
    console.error(

     'LOAD SNAPPTRIP CITIES ERROR:',

     error

    )
   }
  }
}
// تایمر برای اسلاید خودکار

let autoSlideTimer = null
// شروع اسلاید خودکار

const startAutoSlide = () => {

  stopAutoSlide()

  autoSlideTimer = setInterval(() => {

    currentSlide.value = (currentSlide.value + 1) % images.length

    // به‌روزرسانی activeService بر اساس اسلاید فعلی

    activeService.value = services[currentSlide.value % services.length].key

  }, 5000) // هر 5 ثانیه تغییر کند

}
// توقف اسلاید خودکار

const stopAutoSlide = () => {

  if (autoSlideTimer) {

    clearInterval(autoSlideTimer)

    autoSlideTimer = null

  }

}
// ریست تایمر

const resetAutoSlide = () => {

  stopAutoSlide()

  // startAutoSlide()

}
// وقتی کامپوننت سوار می‌شود، اسلاید خودکار شروع شود

onMounted(() => {

  // startAutoSlide()

})
// وقتی کامپوننت از بین می‌رود، تایمر را متوقف کنیم

onUnmounted(() => {

  stopAutoSlide()

})

// UiSingleDatePicker در حالت single باید یک مقدار (نه بازه) منتشر کند.

function toBusJalaliDate(value) {

  if (!value || Array.isArray(value)) return ''

  const raw = String(value).trim().replace(/[۰-۹]/g, n => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(n)))

    .replace(/[٠-٩]/g, n => String('٠١٢٣٤٥٦٧٨٩'.indexOf(n)))

  if (raw.includes(',')) return ''

  const match = raw.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:T.*)?$/)

  const compact = raw.match(/^(\d{4})(\d{2})(\d{2})$/)

  const parts = match || compact

  if (!parts) return ''

  const [, yearText, monthText, dayText] = parts

  const year = Number(yearText), month = Number(monthText), day = Number(dayText)

  if (month < 1 || month > 12 || day < 1 || day > 31) return ''

  if (year >= 1300 && year < 1500) return `${yearText}${String(month).padStart(2,'0')}${String(day).padStart(2,'0')}`

  const date = new Date(Date.UTC(year, month - 1, day))

  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return ''

  const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {

    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC'

  })

  const result = Object.fromEntries(fmt.formatToParts(date).map(x => [x.type, x.value]))

  return `${result.year}${result.month.padStart(2,'0')}${result.day.padStart(2,'0')}`

}

function searchBuses() {

  const date = toBusJalaliDate(busDate.value)

  if (!busOrigin.value || !busDestination.value || busOrigin.value === busDestination.value || !date) return

  router.push({

    path: '/bus',

    query: {

      origin: String(busOrigin.value).toUpperCase(),

      destination: String(busDestination.value).toUpperCase(),

      departDate: date.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1/$2/$3')

    }

  })

}

function searchFlights() {
  if (isInternationalFlightDisabled.value && flightType.value === 'international') return

  router.push({

    path: '/flights',

    query: {

      origin: origin.value || origin.value,

      destination: destination.value || destination.value,

      departDate: departDate.value,

      returnDate: travelType.value === 'round-trip' ? returnDate.value : null,

      adl: adl.value,

      chd: chd.value,

      inf: inf.value,

      flightType: flightType.value,

      travelType: travelType.value

    }

  })
}

watch(origin, async (newValue, oldValue) => {

  if (!newValue || newValue === oldValue)

    return
  await nextTick()
  originDestinationRef.value

    ?.openDestination?.()
})
watch(destination, async (newValue, oldValue) => {

  if (!newValue || newValue === oldValue)

    return
  await nextTick()
  datePickerRef.value

    ?.openPicker?.()
})
watch(departDate, async (newValue, oldValue) => {

  if (!newValue || newValue === oldValue)

    return
  if (travelType.value === 'round-trip')

    return
  await nextTick()
  passengerRef.value

    ?.openSelector?.()
})
watch(returnDate, async (newValue, oldValue) => {

  if (!newValue || newValue === oldValue)

    return
  if (travelType.value !== 'round-trip')

    return
  await nextTick()
  passengerRef.value

    ?.openSelector?.()

})
</script>
<style scoped>

/* اگر می‌خوای فونت روخ داشته باشی */
/* انیمیشن تغییر تصویر */

img {

  transition: opacity 0.5s ease-in-out;

}

/* ورود و خروج کل بخش */

.development-enter-active,

.development-leave-active {

  transition:

    opacity 0.35s ease,

    transform 0.35s ease;

}
.development-enter-from {

  opacity: 0;

  transform: translateY(12px) scale(0.97);

}
.development-enter-to {

  opacity: 1;

  transform: translateY(0) scale(1);

}
.development-leave-from {

  opacity: 1;

  transform: translateY(0) scale(1);

}
.development-leave-to {

  opacity: 0;

  transform: translateY(-8px) scale(0.97);
}
/* حرکت آرام آیکن */

.development-icon {

  animation: development-float 2s ease-in-out infinite;

}
@keyframes development-float {

  0%,

  100% {

    transform: translateY(0);

  }
  50% {

    transform: translateY(-6px);

  }
}
/* سه نقطه متحرک */

.development-dot {

  width: 5px;

  height: 5px;

  border-radius: 9999px;

  background: var(--color-gray-400);

  animation: development-dot 1.2s ease-in-out infinite;

}
.development-dot:nth-child(2) {

  animation-delay: 0.15s;

}
.development-dot:nth-child(3) {

  animation-delay: 0.3s;

}
@keyframes development-dot {

  0%,

  60%,

  100% {

    opacity: 0.35;

    transform: translateY(0);

  }
  30% {

    opacity: 1;

    transform: translateY(-4px);

  }

}

</style>