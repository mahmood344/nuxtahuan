<template>
  <div
    class="page min-h-screen bg-[var(--color-gray-100)] pb-24 md:bg-white md:pb-10 mt-[60px]"
    dir="ltr"
  >
    <!-- ========================= -->
    <!-- Header -->
    <!-- ========================= -->
    <header
      class="hidden md:block relative h-[97px] w-full bg-[var(--color-secondary)] -mt-10"
    >
      <div
        class="absolute inset-0"
        style="background-image:url('/imgs/flight/header.png')"
      ></div>

      <div
        class="absolute -bottom-15 left-0 right-0 z-10 mx-auto max-w-3xl px-4"
      >
       <Stepper
  :steps="flightSteps"
  :active-step="flightStore.currentStep + 1"
  active-color="var(--color-primary-dark)"
/>
      </div>
    </header>


    <!-- ========================= -->
    <!-- Main -->
    <!-- ========================= -->
    <main
      class="mx-auto mt-0 md:mt-[100px] max-w-7xl px-0 md:px-4"
    >
      <div
        class="grid grid-cols-1 gap-8 lg:grid-cols-12"
      >

        <!-- ========================= -->
        <!-- Sidebar -->
        <!-- ========================= -->
        <aside
 class="hidden lg:block lg:col-span-3 order-1 lg:order-2"
>
 <div
 class="top-24 space-y-4 mb-4"
 v-if="
  currentStep===0 ||
  currentStep===1 ||
  currentStep===2
 "
>
 <FlightSearchPanel
mode="aside"
 :showServices="true"
 :snapp-trip-city-id="hotel?.cityId || null"
 @hotel-search="handleHotelSearch"
/>

 <FilterHotel
   v-if="
    currentStep===0 &&
    checkIn &&
    checkOut
  "
  v-model:filters="activeHotelFilters"
  :all-rooms-data="roomsWithPrice"
/>
</div>
<!-- <HotelBookingAside
 :hotel="hotelDisplay"
 :check-in="checkIn"
 :check-out="checkOut"
 :gallery-images="galleryImages"
 @continue="continueBooking"
/> -->
</aside>


        <!-- ========================= -->
        <!-- Content -->
        <!-- ========================= -->
       <div
 class="order-2 lg:order-1 relative px-2 md:px-0"
 :class="
  currentStep===0 ||
  currentStep===1 ||
  currentStep===2
   ?'lg:col-span-9'
   :'lg:col-span-12'
 "
>

          <!-- ========================= -->
          <!-- Loading Hotel -->
          <!-- ========================= -->
          <div
            v-if="loading"
            dir="rtl"
            class="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/10 backdrop-blur-[3px]"
          >
            <div class="flex flex-col items-center rounded-3xl bg-white p-8 shadow-2xl">
              <div class="relative flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-primary)]">
                <!-- دایره چرخان مشابه Flight -->
                <div class="absolute inset-0 animate-spin rounded-full border-4 border-blue-300 border-t-blue-100"></div>
                <!-- GIF مشابه Flight -->
                <img
                  src="/imgs/flight/loading.gif"
                  alt="Loading"
                  class="relative z-10 h-[60px] w-[60px] object-contain"
                />
              </div>
              <h4 class="mt-5 text-base font-bold text-gray-800" dir="rtl">
                در حال دریافت اطلاعات هتل...
              </h4>
            </div>
          </div>


          <!-- ========================= -->
          <!-- Hotel Error -->
          <!-- ========================= -->
          <div
            v-else-if="errorMessage"
            class="min-h-[300px] flex items-center justify-center"
          >
            <p
              class="text-[13px]! font-bold text-[var(--color-red-500)]"
            >
              {{errorMessage}}
            </p>
          </div>


          <!-- ========================= -->
          <!-- Hotel Content -->
          <!-- ========================= -->
        <div
 v-else-if="
  hotel||
  galleryImages.length||
  hotelFacilities.length||
  hasHotelLocation
 "
 class="space-y-7"
 dir="rtl"
>

           <!-- ========================= -->
<!-- Hotel Gallery Slider -->
<!-- ========================= -->

<section
  v-if="
    galleryImages.length &&
    currentStep===0
  "
  class="relative w-full"
  @mouseenter="stopHotelGalleryAutoplay"
  @mouseleave="startHotelGalleryAutoplay"
>

 <div
  class="relative h-[280px] overflow-hidden rounded-2xl bg-[var(--color-gray-100)] md:h-[430px]"
 >

  <!-- تصویر اصلی -->
  <Transition name="hotel-gallery-image">
   <img
    :key="
     galleryImages[hotelGalleryIndex]?.id ||
     galleryImages[hotelGalleryIndex]?.image ||
     hotelGalleryIndex
    "
    :src="
     getHotelImageUrl(
      galleryImages[
       hotelGalleryIndex
      ]?.image
     )
    "
    :alt="
     galleryImages[
      hotelGalleryIndex
     ]?.description ||
     hotelDisplay.name
    "
    class="
     absolute
     inset-0
     h-full
     w-full
     cursor-pointer
     
    "
    @click="
     openHotelGallery(
      hotelGalleryIndex
     )
    "
   >
  </Transition>


  <!-- سایه پایین -->
  <div
   class="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent"
  ></div>


  <!-- ===================== -->
  <!-- قبلی -->
  <!-- ===================== -->

  <button
   v-if="galleryImages.length>1"
   type="button"
   class="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/65"
   @click.stop="handlePrevHotelGallery"
  >
   <i
    class="bi bi-chevron-right text-lg"
   ></i>
  </button>


  <!-- ===================== -->
  <!-- بعدی -->
  <!-- ===================== -->

  <button
   v-if="galleryImages.length>1"
   type="button"
   class="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-black/65"
   @click.stop="handleNextHotelGallery"
  >
   <i
    class="bi bi-chevron-left text-lg"
   ></i>
  </button>


  <!-- ===================== -->
  <!-- شمارنده -->
  <!-- ===================== -->

  <div
   v-if="galleryImages.length>1"
   class="absolute bottom-4 left-4 z-10 rounded-full bg-black/60 px-3 py-1.5 text-[11px]! font-bold text-white backdrop-blur-sm"
   dir="ltr"
  >
   {{hotelGalleryIndex+1}}
   /
   {{galleryImages.length}}
  </div>


  <!-- ===================== -->
  <!-- مشاهده همه تصاویر -->
  <!-- ===================== -->

  <UiBaseButton
   label="مشاهده همه تصاویر"
   variant="filled"
   color="primary"
   icon='<i class="bi bi-grid-3x3-gap-fill"></i>'
   class="absolute bottom-4 right-4 z-10 !rounded-xl !bg-black/60 !px-4 !py-2 text-[11px]! font-bold !text-white backdrop-blur-sm transition hover:!bg-black/75"
   @click="openHotelGallery(hotelGalleryIndex)"
  />

 </div>


 <!-- ===================== -->
 <!-- نقطه‌های اسلایدر -->
 <!-- ===================== -->

 <div
  v-if="galleryImages.length>1"
  class="mt-3 flex items-center justify-center gap-2"
 >

  <button
   v-for="(image,index) in galleryImages"
   :key="image.id||index"
   type="button"
   class="h-2 rounded-full transition-all duration-300"
   :class="
    hotelGalleryIndex===index
     ?'w-7 bg-[var(--color-primary)]'
     :'w-2 bg-[var(--color-gray-300)] hover:bg-[var(--color-gray-400)]'
   "
  @click="selectHotelGallery(index)"
  ></button>

 </div>

              <Teleport to="body">

<div
 v-if="hotelGalleryModalOpen"
 class="fixed inset-0 z-[99999] bg-black/90 flex items-center justify-center p-5"
 @click.self="closeHotelGallery"
 dir="rtl"
>


<div class="relative w-full max-w-5xl">


<button
 class="absolute top-3 left-3 z-10 w-10 h-10 rounded-full bg-white/20 text-white"
 @click="closeHotelGallery"
>
<i class="bi bi-x-lg"></i>
</button>


<img
 :src="
 getHotelImageUrl(
 sortedHotelImages[hotelGalleryIndex]?.image
 )
 "
 class="w-full max-h-[80vh] object-contain rounded-2xl"
>


<button
 class="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white"
 @click="prevHotelGallery"
>
<i class="bi bi-chevron-right text-xl"></i>
</button>


<button
 class="absolute left-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/50 text-white"
 @click="nextHotelGallery"
>
<i class="bi bi-chevron-left text-xl"></i>
</button>


<div
 class="mt-4 text-center text-white text-sm"
>
 {{hotelGalleryIndex+1}}
 /
 {{sortedHotelImages.length}}
</div>


</div>

</div>

</Teleport>
            </section>


            <!-- ========================= -->
            <!-- Hotel Info -->
            <!-- ========================= -->
            <section
 v-if="currentStep===0"
 class="bg-white rounded-2xl p-4 md:p-6"
>
              <h1
                class="text-[20px]! md:text-[25px]! font-black text-[var(--color-gray-800)]"
              >
                هتل {{hotelDisplay.name}}
              </h1>


              <!-- Stars -->
              <div
                class="mt-3 flex flex-wrap items-center gap-3"
              >
                <div
                  class="flex items-center gap-1 text-[var(--color-secondary)]"
                  dir="ltr"
                >
                  <i
                    v-for="star in Number(hotelDisplay.star||4)"
                    :key="star"
                    class="bi bi-star-fill"
                  ></i>
                </div>

                <span
                  class="text-[12px]! text-[var(--color-gray-500)]"
                >
                  {{hotelDisplay.star||4}}
                  ستاره
                </span>

                <span
                  v-if="hotelDisplay.score"
                  class="text-[12px]! text-[var(--color-gray-500)]"
                >
                  امتیاز
                  {{hotelDisplay.score}}
                </span>
              </div>


              <!-- Hotel description: collapsed to three lines -->
              <div v-if="hotelDescription" class="mt-5">
                <p
                  ref="hotelDescriptionRef"
                  class="text-[14px]! leading-8 text-[var(--color-gray-600)] text-justify whitespace-pre-line"
                  :class="{ 'hotel-description-clamped': !showFullHotelDescription }"
                >{{ hotelDescription }}</p>
                <button
                  v-if="isHotelDescriptionLong"
                  type="button"
                  class="mt-2 inline-flex items-center gap-2 text-[12px]! font-bold text-[var(--color-primary)] hover:opacity-75"
                  @click="showFullHotelDescription = !showFullHotelDescription"
                >
                  {{ showFullHotelDescription ? 'نمایش کمتر' : 'نمایش بیشتر' }}
                  <i :class="showFullHotelDescription ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"></i>
                </button>
              </div>


              <!-- Extra info -->
              <div
                class="mt-5 flex flex-wrap gap-5 text-[11px]! text-[var(--color-gray-500)]"
              >
                <span
                  v-if="hotelDisplay.checkInTime"
                  class="flex items-center gap-2"
                >
                  <i class="bi bi-clock"></i>

                  ساعت ورود:
                  {{hotelDisplay.checkInTime}}
                </span>

                <span
                  v-if="hotelDisplay.checkOutTime"
                  class="flex items-center gap-2"
                >
                  <i
                    class="bi bi-clock-history"
                  ></i>

                  ساعت خروج:
                  {{hotelDisplay.checkOutTime}}
                </span>

                <span
                  v-if="hotelDisplay.address"
                  class="flex items-center gap-2"
                >
                  <i class="bi bi-geo-alt"></i>

                  {{hotelDisplay.address}}
                </span>
              </div>
            </section>


<!-- ========================= -->
<!-- Room Filter / Sort -->
<!-- ========================= -->

<div
 v-if="currentStep===0"
 class="mb-4"
>
 <!-- Mobile controls -->
 <div
  class="mb-4 flex items-center justify-start gap-2 lg:hidden"
  dir="rtl"
 >
  <div v-if="roomsWithPrice.length" class="relative">

   <UiBaseButton
    label="مرتب‌سازی"
    variant="soft"
    color="primary"
    icon="↕️"
    class="inline-flex items-center gap-1.5 !rounded-full bg-white !px-5 !py-3 text-[11px]! font-bold shadow-sm"
    @click="isHotelSortDropdownOpen=!isHotelSortDropdownOpen"
   />

   <transition name="fade">
    <div
     v-if="isHotelSortDropdownOpen"
     class="absolute right-0 top-full z-50 mt-2 min-w-[170px] rounded-2xl bg-white p-2 shadow-xl"
    >
     <button
      v-for="item in hotelSortOptions"
      :key="item"
      type="button"
      class="w-full rounded-xl px-3 py-2 text-right text-[11px]! font-bold transition-all"
      :disabled="!isHotelSortEnabled(item)"
      :class="
       !isHotelSortEnabled(item)
        ?'cursor-not-allowed text-[var(--color-gray-300)] opacity-50'
        :activeHotelSort===item
          ?'bg-[var(--color-primary-dark)] text-white'
          :'text-[var(--color-gray-600)] hover:bg-[var(--color-gray-100)]'
      "
      @click="selectHotelSort(item)"
     >
      {{item}}
     </button>
    </div>
   </transition>

  </div>

  <UiBaseButton
   v-if="roomsWithPrice.length"
   label="فیلترها"
   variant="soft"
   color="primary"
   icon="⚙️"
   class="inline-flex items-center gap-1.5 !rounded-full bg-white !px-5 !py-3 text-[11px]! font-bold shadow-sm"
   @click="isHotelFilterModalOpen=true"
  />

              <button
                type="button"
                aria-label="جستجوی مجدد"
                title="جستجوی مجدد"
                aria-haspopup="dialog"
                :aria-expanded="isHotelSearchModalOpen"
                class="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-100 bg-white text-primary shadow-sm transition hover:bg-gray-50"
                @click="openMobileHotelSearch"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
              </button>
 </div>

 <!-- Result count -->
 <!-- <div
  class="mb-4 text-center text-[11px] font-medium text-[var(--color-gray-400)]"
 >
  تعداد {{filteredSortedRooms.length}} اتاق یافت شد
 </div> -->

 <!-- Desktop Tabs -->
 <div
  v-if="roomsWithPrice.length"
  class="mb-5 hidden items-center lg:flex"
 >
  <UiBaseTabs
   :items="hotelSortOptions"
   :model-value="activeHotelSort"
   @update:model-value="selectHotelSort"
  />
 </div>
</div>

<!-- ========================= -->
<!-- Rooms -->
<!-- ========================= -->
<HotelRooms
 v-if="
  currentStep===0&&
  checkIn&&
  checkOut
 "
 :hotel="hotelDisplay"
 :rooms="filteredSortedRooms"
 :rooms-loading="roomsLoading"
 :rooms-error="roomsError"
 :display-only="roomsFallbackMode"
 :check-in="checkIn"
 :check-out="checkOut"
 @open-room-modal="openRoomModal"
 @reserve="reserveRoom"
/>
<!-- ========================= -->
<!-- Hotel facilities (after rooms) -->
<!-- ========================= -->
<section
  v-if="hotelFacilities.length && currentStep === 0"
  class="bg-white rounded-2xl p-4 md:p-6"
>
  <h2 class="text-[15px]! font-black text-[var(--color-gray-800)]">امکانات هتل</h2>
  <div class="mt-6 grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-5">
    <div
      v-for="facility in visibleHotelFacilities"
      :key="getFacilityKey(facility)"
      class="flex items-center gap-2 text-[12px]! text-[var(--color-gray-600)]"
    >
      <span class="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg bg-[var(--color-gray-100)] text-[var(--color-primary)]">
        <i class="bi bi-check2"></i>
      </span>
      <span>{{ getFacilityTitle(facility) }}</span>
    </div>
  </div>
  <button
    v-if="hasMoreHotelFacilities"
    type="button"
    class="mt-5 inline-flex items-center gap-2 text-[12px]! font-bold text-[var(--color-primary)] hover:opacity-75"
    @click="showAllHotelFacilities = !showAllHotelFacilities"
  >
    {{ showAllHotelFacilities ? 'نمایش کمتر' : 'نمایش بیشتر' }}
    <i :class="showAllHotelFacilities ? 'bi bi-chevron-up' : 'bi bi-chevron-down'"></i>
  </button>
</section>

<!-- ========================= -->
<!-- Hotel Location -->
<!-- ========================= -->
<!-- ========================= -->
<!-- Hotel Location -->
<!-- ========================= -->
<section
 v-if="currentStep===0&&hasHotelLocation"
 class="rounded-2xl border border-[var(--color-gray-100)] bg-white p-4 shadow-sm md:p-6"
>
 <!-- Header -->
 <div
  class="mb-5 flex items-center justify-between border-b border-[var(--color-gray-100)] pb-4"
 >
  <div class="flex items-center gap-3">
   <!-- <div
    class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-gray-100)] text-[var(--color-primary)]"
   >
    <i class="bi bi-geo-alt-fill text-lg"></i>
   </div> -->

   <div>
    <h2 class="text-[14px]! font-black text-[var(--color-gray-800)]">
     موقعیت هتل
    </h2>

    <p class="mt-1 text-[11px]! text-[var(--color-gray-400)]">
     هتل {{hotelDisplay.name}}
    </p>
   </div>
  </div>

  <a
   :href="hotelMapLink"
   target="_blank"
   rel="noopener noreferrer"
   class="hidden items-center gap-2 rounded-xl border border-[var(--color-gray-200)] px-3 py-2 text-[11px]! font-bold text-[var(--color-gray-600)] transition hover:bg-[var(--color-gray-100)] md:flex"
  >
   <i class="bi bi-box-arrow-up-left"></i>
   نمایش در نقشه
  </a>
 </div>

 <!-- Map -->
 <div
  class="relative h-[300px] overflow-hidden rounded-xl border border-[var(--color-gray-200)] bg-[var(--color-gray-100)] md:h-[380px]"
 >
  <iframe
   :src="hotelMapUrl"
   :title="`موقعیت هتل ${hotelDisplay.name}`"
   class="absolute inset-0 h-full w-full border-0"
   loading="lazy"
   allowfullscreen
  ></iframe>
 </div>

 <!-- Footer -->
 <div
  class="mt-4 flex items-center justify-between gap-3"
 >
  <div class="flex items-center gap-2 text-[11px]! text-[var(--color-gray-500)]">
   <i class="bi bi-geo-alt text-[var(--color-primary)]"></i>

   <span v-if="hotelDisplay.address">
    {{hotelDisplay.address}}
   </span>

   <span v-else>
    موقعیت هتل روی نقشه
   </span>
  </div>

  <a
   :href="hotelMapLink"
   target="_blank"
   rel="noopener noreferrer"
   class="flex shrink-0 items-center gap-2 text-[11px]! font-bold text-[var(--color-primary)] md:hidden"
  >
   مشاهده نقشه
   <i class="bi bi-chevron-left"></i>
  </a>
 </div>
</section>
<div
 v-else-if="currentStep===1"
 class="space-y-6"
>

 <!-- ========================= -->
 <!-- اتاق انتخاب‌شده از Store -->
 <!-- ========================= -->

 <div
  v-if="showSelectedRoomSection"
  class="rounded-3xl bg-white p-4 shadow-sm border border-[var(--color-gray-100)]"
 >

  <HotelRooms
   :hotel="hotelDisplay"
   :rooms="selectedRoomsForView"
   :rooms-loading="false"
   :rooms-error="''"
   :check-in="checkIn"
   :check-out="checkOut"
   :selected-view="true"
   @open-room-modal="openRoomModal"
  />


  <!-- تغییر اتاق -->
  <div
   class="mt-3 flex items-center justify-start"
   dir="ltr"
  >

   <UiBaseButton
    label="تغییر اتاق انتخابی"
    variant="filled"
    color="primary"
    class="w-full md:w-auto !rounded-3xl !px-6 h-12 text-sm"
    @click="handleEditHotelRoom"
   />

  </div>

 </div>


 <!-- ========================= -->
 <!-- فرم اطلاعات -->
 <!-- ========================= -->

 <PassengerInfoForm
  :show-company="true"
  ref="passengerFormRef"
 />


 <ContactInfoForm
  ref="contactFormRef"
  :loading="continueShoppingLoading"
  @submit="continueHotelBooking"
 />

</div>
<div
 v-else-if="currentStep===2"
 class="space-y-6"
>

 <!-- ========================= -->
 <!-- اتاق انتخاب‌شده -->
 <!-- ========================= -->

 <div
  v-if="showSelectedRoomSection"
  class="rounded-3xl bg-white p-4 shadow-sm border border-[var(--color-gray-100)]"
 >

  <HotelRooms
   :hotel="hotelDisplay"
   :rooms="selectedRoomsForView"
   :rooms-loading="false"
   :rooms-error="''"
   :check-in="checkIn"
   :check-out="checkOut"
   :selected-view="true"
   @open-room-modal="openRoomModal"
  />

 </div>


 <!-- ========================= -->
 <!-- اطلاعات مسافر -->
 <!-- ========================= -->

 <BookingInfoTable
  mode="passengers"
  :show-company="true"
  :flight-type="flightType"
  :passengers="bookingData.passengers"
  @update:passengers="bookingData.passengers=$event"
 />


 <!-- ========================= -->
 <!-- اطلاعات تماس -->
 <!-- ========================= -->

 <BookingInfoTable
  mode="contact"
  :contact="bookingData.contact"
  @update:contact="bookingData.contact=$event"
 />


 <!-- ========================= -->
 <!-- پرداخت -->
 <!-- ========================= -->

 <PaymentSummary
  :original-price="hotelFinalPrice"
  :final-price="priceAfterTravelCard"
  :loading="paymentLoading"
  :travel-card-credit="travelCardCredit"
  :travel-card-loading="travelCardLoading"
  :travel-card-applied="travelCardApplied"
  :travel-card-owner-name="travelCardOwnerName"
  :travel-card-error-message="travelCardError"
  @back="flightStore.setCurrentStep(1)"
  @submit="handleFinalPayment"
  @apply-travel-card="handleApplyTravelCard"
  @clear-travel-card-error="travelCardError = ''"
  @reset-travel-card="handleResetTravelCard"
 />

</div>
          </div>

        </div>
      </div>
    </main>
  </div>
  <!-- مودال مستقل جستجوی مجدد در موبایل -->
  <Transition name="fade">
    <div
      v-if="isHotelSearchModalOpen"
      class="fixed inset-0 z-[9999] flex items-end justify-center bg-slate-900/50 backdrop-blur-sm lg:hidden"
      @click.self="isHotelSearchModalOpen = false"
      @keydown.esc="isHotelSearchModalOpen = false"
    >
      <section
        dir="rtl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-hotel-search-title"
        class="flex max-h-[90dvh] w-full flex-col rounded-t-[2rem] bg-white shadow-2xl sm:max-w-lg"
      >
        <div class="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h3 id="mobile-hotel-search-title" class="text-large font-black text-gray-800">
              جستجوی مجدد
            </h3>
            <p class="mt-1 text-small text-gray-400">سرویس مورد نظر خود را انتخاب و جستجو کنید.</p>
          </div>
          <button
            type="button"
            aria-label="بستن جستجو"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-large text-gray-500"
            @click="isHotelSearchModalOpen = false"
          >×</button>
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <FlightSearchPanel
            mode="aside"
            :show-services="true"
            @flight-search="isHotelSearchModalOpen = false"
            :snapp-trip-city-id="hotel?.cityId || null"
            @hotel-search="handleMobileHotelSearch"
            @bus-search="isHotelSearchModalOpen = false"
          />
        </div>
      </section>
    </div>
  </Transition>

  <!-- ====================== -->
  <!-- Mobile Hotel Filters -->
  <!-- ====================== -->
  <transition name="fade">
   <div
    v-if="isHotelFilterModalOpen"
    class="fixed inset-0 z-[9999] flex items-end justify-center bg-[color:var(--color-gray-800)]/50 backdrop-blur-sm lg:hidden"
    @click.self="isHotelFilterModalOpen=false"
   >
    <div
     dir="rtl"
     class="flex max-h-[90vh] w-full flex-col rounded-t-[2rem] bg-white shadow-2xl"
    >
     <div
      class="flex shrink-0 items-center justify-between border-b border-[var(--color-gray-100)] px-5 py-4"
     >
      <div>
       <h3 class="text-[16px]! font-black text-[var(--color-gray-800)]">
        فیلتر اتاق‌ها
       </h3>

       <!-- <p class="mt-1 text-[11px] text-[var(--color-gray-400)]">
        نتایج اتاق‌ها را دقیق‌تر کنید
       </p> -->
      </div>

      <button
       type="button"
       class="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-gray-100)] text-2xl text-[var(--color-gray-500)]"
       @click="isHotelFilterModalOpen=false"
      >
       ×
      </button>
     </div>

     <div class="flex-1 overflow-y-auto px-4 py-5">
      <div class="space-y-5">



       <FilterHotel
        v-model:filters="activeHotelFilters"
        :all-rooms-data="roomsWithPrice"
       />

      </div>
     </div>

     <div
      class="shrink-0 border-t border-[var(--color-gray-100)] bg-white p-4"
     >
      <UiBaseButton
       label="اعمال فیلترها"
       variant="filled"
       color="primary"
       class="w-full !rounded-2xl !py-4 text-[13px]! font-bold"
       @click="isHotelFilterModalOpen=false"
      />
     </div>
    </div>
   </div>
  </transition>

  <!-- ====================== -->
<!-- Room Detail Modal -->
<!-- ====================== -->
<Teleport to="body">
  <div
    v-if="roomModalOpen&&selectedRoom"
    class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
    dir="rtl"
    @click.self="closeRoomModal"
  >
    <div
      class="w-full max-w-[900px] max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl"
    >
      <!-- Header -->
      <div
        class="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--color-gray-100)] bg-white px-5 py-4"
      >
        <div>
          <h3
            class="text-[17px]! font-black text-[var(--color-gray-800)]"
          >
            {{
              selectedRoom.type||
              selectedRoom.name||
              'جزئیات اتاق'
            }}
          </h3>

          <p
            v-if="selectedRoom.name"
            class="mt-1 text-[11px]! text-[var(--color-gray-400)]"
          >
            {{selectedRoom.name}}
          </p>
        </div>

        <button
          type="button"
          class="w-9 h-9 rounded-full bg-[var(--color-gray-100)] flex items-center justify-center"
          @click="closeRoomModal"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>


      <div class="p-5">

       <!-- تصاویر Modal -->
<!-- تصاویر Modal -->
<div
  v-if="selectedRoom.hotelRoomImages?.length"
  class="
    relative
    h-[260px]
    w-full
    overflow-hidden
    rounded-2xl
    bg-[var(--color-gray-100)]
    md:h-[300px]
  "
>
  <!-- تصویر اصلی -->
  <img
  :src="
    getHotelImageUrl(
      selectedRoom.hotelRoomImages[
        getRoomSlideIndex(selectedRoom)
      ]?.image
    )
  "
  :alt="selectedRoom.type || selectedRoom.name"
  class="
    absolute
    inset-0
    h-full
    w-full
    object-cover
    object-center
  "
/>

  <!-- تصویر قبلی -->
  <button
    v-if="selectedRoom.hotelRoomImages.length > 1"
    type="button"
    aria-label="تصویر قبلی"
    class="
      absolute
      right-4
      top-1/2
      z-10
      flex
      h-10
      w-10
      -translate-y-1/2
      items-center
      justify-center
      rounded-full
      bg-black/50
      text-white
      backdrop-blur-sm
      transition-all
      hover:bg-black/80
    "
    @click.stop="prevRoomSlide(selectedRoom)"
  >
    <i class="bi bi-chevron-right"></i>
  </button>

  <!-- تصویر بعدی -->
  <button
    v-if="selectedRoom.hotelRoomImages.length > 1"
    type="button"
    aria-label="تصویر بعدی"
    class="
      absolute
      left-4
      top-1/2
      z-10
      flex
      h-10
      w-10
      -translate-y-1/2
      items-center
      justify-center
      rounded-full
      bg-black/50
      text-white
      backdrop-blur-sm
      transition-all
      hover:bg-black/80
    "
    @click.stop="nextRoomSlide(selectedRoom)"
  >
    <i class="bi bi-chevron-left"></i>
  </button>
</div>


        <!-- اطلاعات -->
        <div
          class="mt-6 grid grid-cols-2 md:grid-cols-3 gap-3"
        >
          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              ظرفیت پایه
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.capacity||0}}
              نفر
            </p>
          </div>

          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              حداکثر ظرفیت
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.maxCapacity||0}}
              نفر
            </p>
          </div>

          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              نمای اتاق
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.roomView||'-'}}
            </p>
          </div>
<!-- صبحانه -->
<div
 v-if="
  selectedRoom.breakfastIncluded!==undefined &&
  selectedRoom.breakfastIncluded!==null
 "
 class="rounded-xl bg-[var(--color-gray-100)] p-3"
>
 <p class="text-[10px]! text-[var(--color-gray-400)]">
  نوع اقامت
 </p>

 <p
  class="mt-1 flex items-center gap-2 text-[12px]! font-bold"
  :class="
   selectedRoom.breakfastIncluded
    ?'text-[var(--color-gray-600)]'
    :'text-[var(--color-gray-600)]'
  "
 >
  <i
   :class="
    selectedRoom.breakfastIncluded
     ?'bi bi-cup-hot-fill'
     :'bi bi-cup-hot'
   "
  ></i>

  {{
   selectedRoom.breakfastIncluded
    ?'اقامت + صبحانه'
    :'اقامت بدون صبحانه'
  }}
 </p>
</div>
          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              تخت دو نفره
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.doubleBedCount||0}}
            </p>
          </div>

          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              تخت یک نفره
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.singleBedCount||0}}
            </p>
          </div>

          <div
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              کاناپه
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.sofaBedCount||0}}
            </p>
          </div>

          <div
            v-if="Number(selectedRoom.extraBed||0)>0"
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              تخت اضافه
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.extraBed}}
            </p>
          </div>

          <div
            v-if="selectedRoom.extraBedService"
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              نوع تخت اضافه
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.extraBedService}}
            </p>
          </div>

          <div
            v-if="Number(selectedRoom.noBed||0)>0"
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              بدون تخت
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.noBed}}
              نفر
            </p>
          </div>

          <div
            v-if="selectedRoom.doubleBedType"
            class="rounded-xl bg-[var(--color-gray-100)] p-3"
          >
            <p class="text-[10px]! text-[var(--color-gray-400)]">
              نوع تخت دبل
            </p>

            <p class="mt-1 text-[12px]! font-bold">
              {{selectedRoom.doubleBedType}}
            </p>
          </div>
        </div>


        <!-- سرویس تخت اضافه -->
        <!-- <div
          v-if="
            selectedRoom.extraBedFrom||
            selectedRoom.extraBedTo
          "
          class="mt-5 rounded-2xl border border-[var(--color-gray-100)] p-4"
        >
          <h4
            class="text-[13px] font-black"
          >
            شرایط تخت اضافه
          </h4>

          <p
            class="mt-3 text-[11px] leading-6 text-[var(--color-gray-500)]"
          >
            تخت اضافه برای سن
            {{selectedRoom.extraBedFrom||'-'}}
            تا
            {{selectedRoom.extraBedTo||'-'}}
            سال قابل ارائه است.

            <template
              v-if="selectedRoom.extraBedService"
            >
              نوع سرویس:
              {{selectedRoom.extraBedService}}
            </template>
          </p>
        </div> -->


        <!-- بدون تخت -->
        <!-- <div
          v-if="
            selectedRoom.noBedFrom||
            selectedRoom.noBedTo
          "
          class="mt-4 rounded-2xl border border-[var(--color-gray-100)] p-4"
        >
          <h4
            class="text-[13px] font-black"
          >
            شرایط اقامت بدون تخت
          </h4>

          <p
            class="mt-3 text-[11px] leading-6 text-[var(--color-gray-500)]"
          >
            اقامت بدون تخت برای سن
            {{selectedRoom.noBedFrom||'-'}}
            تا
            {{selectedRoom.noBedTo||'-'}}
            سال قابل ارائه است.

            <template
              v-if="selectedRoom.noBedService"
            >
              نوع سرویس:
              {{selectedRoom.noBedService}}
            </template>
          </p>
        </div> -->

<!-- ====================== -->
<!-- امکانات اتاق SnappTrip -->
<!-- ====================== -->

<div
 v-if="
  String(selectedRoom?.provider||'').toUpperCase()==='SNAPPTRIP' &&
  Array.isArray(selectedRoom?.roomFacilities) &&
  selectedRoom.roomFacilities.length>0
 "
 class="
  mt-5
  rounded-2xl
  border
  border-[var(--color-gray-100)]
  p-4
 "
>

 <h4
  class="
   text-[13px]!
   font-black
   text-[var(--color-gray-800)]
  "
 >
  امکانات اتاق
 </h4>


 <div
  class="
   mt-4
   grid
   grid-cols-2
   gap-3
   md:grid-cols-3
  "
 >

  <div
   v-for="
    (facility,index)
    in visibleRoomFacilities
   "
   :key="
    facility?.title||
    facility?.name||
    index
   "
   class="
    flex
    items-center
    gap-2
    rounded-xl
    bg-[var(--color-gray-100)]
    px-3
    py-2.5
   "
  >

   <span
    class="
     flex
     h-7
     w-7
     shrink-0
     items-center
     justify-center
     rounded-lg
     bg-white
     text-[var(--color-primary)]
    "
   >
    <i
     class="bi bi-check2"
    ></i>
   </span>


   <span
    class="
     text-[11px]!
     font-medium
     text-[var(--color-gray-600)]
    "
   >
    {{
     facility?.title||
     facility?.name||
     ''
    }}
   </span>

  </div>

 </div>


 <div
  v-if="
   selectedRoom.roomFacilities.length>6
  "
  class="
   mt-4
   flex
   justify-center
  "
 >

  <UiBaseButton
   :label="
    showAllRoomFacilities
     ?'نمایش کمتر'
     :'نمایش بیشتر'
   "
   variant="soft"
   color="primary"
   class="
    !rounded-xl
    !px-5
    !py-2
    text-[11px]!
    font-bold
   "
   @click="
    showAllRoomFacilities=
     !showAllRoomFacilities
   "
  />

 </div>

</div>
        <!-- توضیحات -->
        <div
          v-if="selectedRoom.description"
          class="mt-4 rounded-2xl border border-[var(--color-gray-100)] p-4"
        >
          <h4
            class="text-[13px]! font-black"
          >
            توضیحات اتاق
          </h4>

          <p
            class="mt-3 text-[11px]! leading-7 text-[var(--color-gray-500)]"
          >
            {{selectedRoom.description}}
          </p>
        </div>

      </div>
    </div>
  </div>
</Teleport>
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
<!-- Back to Top -->
<Transition name="fade">
  <button
    v-if="showBackToTop"
    type="button"
    aria-label="بازگشت به بالای صفحه"
    title="بازگشت به بالا"
    class="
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
</template>


<script setup>
import {
  ref,
  reactive,
  computed,
  watch,
  nextTick,
  onMounted,
  onUnmounted
} from 'vue'
import{
 searchAllHotelProviders
}from'~/services/searchHotels'
import{
 useRoute,
 useRouter
}from'vue-router'
import moment from 'moment-jalaali'
import{useFlightStore}from'~/stores/flights'
import { useHotelStore } from '~/stores/hotels'
import FilterHotel from '~/components/FilterHotel.vue'
const hotelStore = useHotelStore()
const route=useRoute()
const router=useRouter()
const flightStore=useFlightStore()
const toast=useToast()

function resetBookingSelection() {
  flightStore.cancelAllPendingRequests()
  flightStore.clearSelectedFlights()
  hotelStore.clearRooms()
  flightStore.selectedContractCompany = null
}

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
  (
   typeof error?.data==='string'
    ?error.data
    :''
  )||
  error?.error?.message||
  error?.message||
  fallback
 )
}
const selectedRooms = computed(()=>hotelStore.selectedRooms)
const selectedRoomsForView=
 computed(()=>
  hotelStore.selectedRooms||[]
 )
const showSelectedRoomSection=
 computed(()=>
  (
   currentStep.value===1 ||
   currentStep.value===2
  ) &&
  selectedRoomsForView.value.length>0
 )
const currentStep = computed(()=>flightStore.currentStep)

const hotelSortOptions=[
 'پیشنهادی',
 'ارزان‌ترین',
 'گران‌ترین',
 'ظرفیت کمتر',
 'ظرفیت بیشتر'
]
const showBackToTop = ref(false)

function handleWindowScroll() {
  showBackToTop.value = window.scrollY > 400
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

onMounted(() => {
  window.addEventListener(
    'scroll',
    handleWindowScroll,
    { passive: true }
  )

  handleWindowScroll()
})

onUnmounted(() => {
  window.removeEventListener(
    'scroll',
    handleWindowScroll
  )
})
onMounted(() => {

  startHotelGalleryAutoplay()

})
onUnmounted(() => {

  stopHotelGalleryAutoplay()

})
const enabledHotelSortOptions=[
 'ارزان‌ترین',
 'گران‌ترین'
]

const activeHotelSort=ref('ارزان‌ترین')
const isHotelFilterModalOpen=ref(false)
const isHotelSearchModalOpen=ref(false)

function openMobileHotelSearch() {
  isHotelFilterModalOpen.value = false
  isHotelSortDropdownOpen.value = false
  isHotelSearchModalOpen.value = true
}

async function handleMobileHotelSearch(data) {
  isHotelSearchModalOpen.value = false
  // جستجوی هتل آهوان hotelId دارد؛ جستجوی هتل‌های اسنپ‌تریپ cityId دارد
  // و خود پنل کاربر را به صفحه /hotels منتقل می‌کند.
  if (data?.hotelId) await handleHotelSearch(data)
}
const isHotelSortDropdownOpen=ref(false)

const activeHotelFilters=ref({
 priceRange:null,
 capacities:[],
 roomViews:[],
 withBreakfast:true,
 withoutBreakfast:true,
 availableOnly:false,
 extraBedOnly:false
})

function isHotelSortEnabled(option){
 return enabledHotelSortOptions.includes(option)
}

function selectHotelSort(option){

 if(!isHotelSortEnabled(option))
  return

 activeHotelSort.value=option
 isHotelSortDropdownOpen.value=false

}

function getHotelRoomFilterPrice(room){
 return Number(
  room?.calculatedPrice||
  room?.priceFrom||
  0
 )
}

function isHotelRoomAvailable(room){

 const availableCount=
  Number(
   room?.availableCount??
   room?.loadNo??
   0
  )

 return(
  room?.disabled!==true&&
  room?.forShow!==true&&
  room?.displayOnly!==true&&
  availableCount>0&&
  getHotelRoomFilterPrice(room)>0
 )

}

const BASE_URL='https://api.ahuan.ir/api'
const HOTEL_IMAGE_BASE='https://panel.ahuan.ir/uploads'
const passengerFormRef=ref(null)
const DEFAULT_HOTEL_DESCRIPTION=
 'هتل آهوان چابکسر از واحدهای اقامتی با سابقه این شهر می‌باشد که در زمینی به مساحت 18 هکتار به بهره‌برداری رسید. هتل ساحلی آهوان دارای سه مجموعه اقامتی با نام‌های گل‌نشان، گل‌افشان و ویلایی است. مجموعه گل‌نشان هتل آهوان شامل 11 ساختمان سه طبقه، مجموعه گل‌افشان دارای یک ساختمان پنج طبقه و مجموعه ویلایی شامل 50 باب ویلا می‌شود. هتل تفریحی ساحلی آهوان مجموعاً مشتمل بر 212 باب سوئیت و ویلا است که با دارا بودن امکانات اقامتی مناسب پذیرای میهمانان و گردشگران محترم در ساحل دریای خزر می‌باشد. مجتمع اقامتی آهوان در 16 کیلومتری جاده رامسر به رودسر واقع شده‌است و 10 کیلومتر بعد از شهر چابکسر قرار دارد. قابل توجه میهمانان گرامی، مجموعه گل‌نشان هتل چهار ستاره آهوان چابکسر فاقد آسانسور است.'
const DEFAULT_HOTEL_LATITUDE=
 37.0155520580034

const DEFAULT_HOTEL_LONGITUDE=
 50.4892617892048


const contactFormRef=ref(null)
const bookingData= ref({
  contact: {
    phone: '',
    email: '',
  },
  passengers: [],
})
const continueShoppingLoading=ref(false)
// =========================
// Hotel
// =========================
const hotel=ref(null)
const hotelImages=ref([])
const hotelFacilities=ref([])


const hotelAvailability=ref(null)
const currentContractData=ref(null)
const paymentLoading=ref(false)
const paymentError=ref('')
const hotelId=
 computed(()=>
  Number(
   route.params.id||
   0
  )
 )


const isAhuanHotel=
 computed(()=>
  hotelId.value===3
 )


const isSnappTripHotel=
 computed(()=>
  hotelId.value>0&&
  hotelId.value!==3
 )

const isAhuanChaboksar=computed(()=>
 hotelId.value===3
)
const hotelDisplay=computed(()=>{

 const isChaboksar=
  isAhuanChaboksar.value

 return{
  id:
   hotel.value?.id||
   hotelId.value||
   0,

  name:String(
   hotel.value?.name||
   (isChaboksar
    ?'آهوان چابکسر'
    :'')
  ).trim(),

  star:Number(
   hotel.value?.star||
   (isChaboksar
    ?4
    :0)
  ),

  score:
   hotel.value?.score||
   null,

  description:String(
   hotel.value?.description||
   (isChaboksar
    ?DEFAULT_HOTEL_DESCRIPTION
    :'')
  ).trim(),

  checkInTime:
   hotel.value?.checkInTime||
   '',

  checkOutTime:
   hotel.value?.checkOutTime||
   '',

  address:
   hotel.value?.address||
   '',

  cityName:String(
   hotel.value?.cityName||
   hotel.value?.city?.title||
   hotel.value?.city?.name||
   route.query.cityName||
   (isChaboksar
    ?'چابکسر'
    :'')
  ).trim(),

  latitude:Number(
   hotel.value?.latitude||
   (isChaboksar
    ?DEFAULT_HOTEL_LATITUDE
    :0)
  ),

  longitude:Number(
   hotel.value?.longitude||
   (isChaboksar
    ?DEFAULT_HOTEL_LONGITUDE
    :0)
  )
 }

})
const hotelDescription=computed(()=>hotelDisplay.value.description)

const hotelLatitude=computed(()=>{

 const lat=
  Number(
   hotelDisplay.value.latitude
  )

 if(
  Number.isFinite(lat)&&
  lat!==0
 ){
  return lat
 }

 return null

})


const hotelLongitude=computed(()=>{

 const lng=
  Number(
   hotelDisplay.value.longitude
  )

 if(
  Number.isFinite(lng)&&
  lng!==0
 ){
  return lng
 }

 return null

})


const hasHotelLocation=computed(()=>
 Number.isFinite(
  hotelLatitude.value
 )&&
 Number.isFinite(
  hotelLongitude.value
 )
)








const hotelMapUrl=computed(()=>{

 const lat=hotelLatitude.value
 const lng=hotelLongitude.value
 const delta=.008

 const bbox=[
  lng-delta,
  lat-delta,
  lng+delta,
  lat+delta
 ].join(',')

 return(
  'https://www.openstreetmap.org/export/embed.html'+
  `?bbox=${encodeURIComponent(bbox)}`+
  '&layer=mapnik'+
  `&marker=${lat},${lng}`
 )
})


const hotelMapLink=computed(()=>{

 const lat=hotelLatitude.value
 const lng=hotelLongitude.value

 return(
  'https://www.openstreetmap.org/'+
  `?mlat=${lat}&mlon=${lng}`+
  `#map=16/${lat}/${lng}`
 )
})


const PAYMENT_SESSION_KEY='flight_payment_session'

const DEBUG_STOP_BEFORE_PAYMENT = false
const debugPaymentEnabled = import.meta.dev && DEBUG_STOP_BEFORE_PAYMENT

const formshaparakRef=ref(null)

const formshaparak=reactive({
 bankToken:''
})
const loading=ref(false)
const errorMessage=ref('')

// Expandable hotel description and responsive facilities
const hotelDescriptionRef = ref(null)
const showFullHotelDescription = ref(false)
const isHotelDescriptionLong = ref(false)
const showAllHotelFacilities = ref(false)
const isDesktopHotelFacilities = ref(false)

const hotelFacilitiesInitialCount = computed(() => isDesktopHotelFacilities.value ? 9 : 6)
const hasMoreHotelFacilities = computed(() => hotelFacilities.value.length > hotelFacilitiesInitialCount.value)
const visibleHotelFacilities = computed(() =>
  showAllHotelFacilities.value
    ? hotelFacilities.value
    : hotelFacilities.value.slice(0, hotelFacilitiesInitialCount.value)
)

let hotelDescriptionObserver = null

function measureHotelDescription() {
  const element = hotelDescriptionRef.value
  if (!element || typeof window === 'undefined') {
    isHotelDescriptionLong.value = false
    return
  }

  // The original text's full height is measured in a hidden clone, independent
  // of whether the visible paragraph is currently clamped or expanded.
  const clone = element.cloneNode(true)
  clone.classList.remove('hotel-description-clamped')
  const width = element.getBoundingClientRect().width
  if (!width) return
  Object.assign(clone.style, {
    position: 'absolute', visibility: 'hidden', pointerEvents: 'none',
    display: 'block', overflow: 'visible', maxHeight: 'none', height: 'auto',
    width: `${width}px`, left: '0', top: '0'
  })
  element.parentElement.appendChild(clone)
  const lineHeight = parseFloat(window.getComputedStyle(clone).lineHeight) || 32
  isHotelDescriptionLong.value = clone.getBoundingClientRect().height > lineHeight * 3 + 2
  clone.remove()
}

async function refreshHotelDescription() {
  await nextTick()
  measureHotelDescription()
}

function updateHotelFacilitiesBreakpoint() {
  if (typeof window !== 'undefined') {
    isDesktopHotelFacilities.value = window.matchMedia('(min-width: 768px)').matches
  }
}

watch([hotelDescription, loading, currentStep], () => {
  showFullHotelDescription.value = false
  refreshHotelDescription()
}, { flush: 'post' })

watch(() => hotelFacilities.value.length, () => {
  showAllHotelFacilities.value = false
})

onMounted(async () => {
  updateHotelFacilitiesBreakpoint()
  window.addEventListener('resize', updateHotelFacilitiesBreakpoint)
  await refreshHotelDescription()
  if (typeof ResizeObserver !== 'undefined') {
    hotelDescriptionObserver = new ResizeObserver(() => measureHotelDescription())
    // Parent remains stable while the paragraph is expanded/collapsed.
    const element = hotelDescriptionRef.value
    if (element?.parentElement) hotelDescriptionObserver.observe(element.parentElement)
  }
  window.addEventListener('resize', refreshHotelDescription)
})

onUnmounted(() => {
  hotelDescriptionObserver?.disconnect()
  window.removeEventListener('resize', updateHotelFacilitiesBreakpoint)
  window.removeEventListener('resize', refreshHotelDescription)
})



// =========================
// Rooms
// =========================
const hotelRooms=ref([])
const roomsLoading=ref(false)
const roomsError=ref('')

// وقتی availability اتاق قابل فروش برنگرداند،
// اتاق‌های عمومی هتل از /Hotel/rooms/{id} فقط برای نمایش دریافت می‌شوند.
const roomsFallbackMode=ref(false)

const selectedRoom=ref(null)
const roomModalOpen=ref(false)
const showAllRoomFacilities=ref(false)
const roomSlideIndexes=ref({})
const selectedRoomCounts=ref({})
const hotelGalleryModalOpen=ref(false)
const hotelGalleryIndex=ref(0)

/*
|--------------------------------------------------------------------------
| Hotel Gallery Autoplay
|--------------------------------------------------------------------------
*/

const HOTEL_GALLERY_AUTOPLAY_DELAY = 4000

let hotelGalleryAutoplayTimer = null


function stopHotelGalleryAutoplay(){

  if(
    hotelGalleryAutoplayTimer
  ){

    clearInterval(
      hotelGalleryAutoplayTimer
    )

    hotelGalleryAutoplayTimer = null

  }

}


function startHotelGalleryAutoplay(){

  stopHotelGalleryAutoplay()


  /*
   * اگر فقط یک عکس داریم
   * اسلایدر خودکار نیاز نیست
   */
  if(
    galleryImages.value.length <= 1
  ){
    return
  }


  /*
   * فقط در مرحله نمایش هتل
   */
  if(
    currentStep.value !== 0
  ){
    return
  }


  /*
   * وقتی Modal باز است
   * اسلایدر اصلی حرکت نکند
   */
  if(
    hotelGalleryModalOpen.value
  ){
    return
  }


  hotelGalleryAutoplayTimer =
    setInterval(
      () => {

        nextHotelGallery()

      },
      HOTEL_GALLERY_AUTOPLAY_DELAY
    )

}


/*
|--------------------------------------------------------------------------
| Manual Navigation
|--------------------------------------------------------------------------
*/

function restartHotelGalleryAutoplay(){

  stopHotelGalleryAutoplay()

  startHotelGalleryAutoplay()

}


function handleNextHotelGallery(){

  nextHotelGallery()

  restartHotelGalleryAutoplay()

}


function handlePrevHotelGallery(){

  prevHotelGallery()

  restartHotelGalleryAutoplay()

}


function selectHotelGallery(index){

  hotelGalleryIndex.value = index

  restartHotelGalleryAutoplay()

}
// =========================
// Route
// =========================
// const hotelId=computed(()=>
//   Number(route.params.id||0)
// )
const visibleRoomFacilities=computed(()=>{

 const facilities=
  Array.isArray(
   selectedRoom.value?.roomFacilities
  )
   ?selectedRoom.value.roomFacilities
   :[]


 if(
  showAllRoomFacilities.value
 ){
  return facilities
 }


 return facilities.slice(
  0,
  6
 )

})
const checkIn=computed(()=>
  String(route.query.checkIn||'').trim()
)
const totalSelectedPrice=computed(()=>{

  return selectedRooms.value.reduce(
    (sum,item)=>
      sum + Number(item.price||0),
    0
  )

})
function getIssueTime(){

 return new Date()
 .toLocaleTimeString('fa-IR',{
   hour:'2-digit',
   minute:'2-digit'
 })

}
function convertBirthDate(date){

 if(!date)
  return null

 if(date.calendar==='jalali')
  return `${date.year}-${String(date.month).padStart(2,'0')}-${String(date.day).padStart(2,'0')}`

 return date

}
function toIsoBirthDate(birthDate){

 if(!birthDate)
  return ''


 let year =
  birthDate.year

 let month =
  birthDate.month

 let day =
  birthDate.day


 if(!year || !month || !day)
  return ''


 const date =
  `${year}/${String(month).padStart(2,'0')}/${String(day).padStart(2,'0')}`


 const m =
  moment(
    date,
    'jYYYY/jMM/jDD',
    true
  )


 if(!m.isValid())
  return ''


 return m
  .startOf('day')
  .toISOString()

}
// Extra ContractRoute fields for the internal Ahuan hotel.
// Keep roomName (building) and roomType separate, as in the legacy contract.
function getAhuanRouteDetails(room, savedRoute = {}) {
 const details = room?.meta?.hotel || hotel.value || {}
 const currentHotel = hotel.value || details
 const city = currentHotel.city || details.city || {}
 const roomService = room?.hotelRoomPrices?.[0]?.roomService || room?.roomService || {}
 const firstText = (...values) => values
  .filter(value => typeof value === 'string' || typeof value === 'number')
  .map(value => String(value).trim())
  .find(Boolean) || ''
 const cityName = firstText(
  currentHotel.cityNameEn, details.cityNameEn,
  city.nameEn, city.titleEn, city.name_en, city.title_en,
  ...[currentHotel.cityName, details.cityName, city.name, city.title, savedRoute.cityName]
   .filter(value => typeof value === 'string' && /[a-z]/i.test(value) && !/[\u0600-\u06ff]/.test(value))
 )
 const cityNameFarsi = firstText(
  currentHotel.cityNameFarsi, details.cityNameFarsi,
  city.nameFarsi, city.titleFa, city.nameFa, city.title_fa,
  ...[currentHotel.cityName, details.cityName, city.title, city.name, hotelDisplay.value?.cityName, savedRoute.cityNameFarsi]
   .filter(value => typeof value === 'string' && /[\u0600-\u06ff]/.test(value))
 )
 const roomPrice = Number(room?.price)
 if (!Number.isFinite(roomPrice) || roomPrice <= 0) {
  throw new Error('مبلغ نهایی اتاق معتبر نیست.')
 }
 return {
  cityName,
  cityNameFarsi,
  hotelName: firstText(room?.hotelName, currentHotel.name, details.name, hotelDisplay.value?.name, savedRoute.hotelName),
  hotelStar: firstText(room?.hotelStar, currentHotel.star, details.star, hotelDisplay.value?.star, savedRoute.hotelStar),
  hotelLocation: firstText(currentHotel.hotelLocation, details.hotelLocation, currentHotel.location, details.location, savedRoute.hotelLocation),
  roomName: firstText(room?.roomName, room?.name, savedRoute.roomName),
  roomType: firstText(room?.roomType, room?.type, savedRoute.roomType),
  roomView: firstText(room?.roomView, savedRoute.roomView),
  roomServiceName: firstText(roomService.name, room?.hotelRoomPrices?.[0]?.roomServiceName, room?.roomServiceName, savedRoute.roomServiceName),
  stayNights: calculateNights(),
  // Selected room line total in IRR (all rooms and selected extra services).
  roomPrice
 }
}

function buildHotelContractPayload(
 passenger,
 contact
){
 const passengerInfo =
   Array.isArray(passenger)
   ? passenger[0]
   : passenger

 const totalExtraBedCount=
  selectedRooms.value.reduce(
   (sum,room)=>
    sum+Number(room?.extraBedCount||0),
   0
  )

 const totalNoBedCount=
  selectedRooms.value.reduce(
   (sum,room)=>
    sum+Number(room?.noBedCount||0),
   0
  )

 /*
  * هتل آهوان:
  * اطلاعات اقامت داخل ContractRoutes ذخیره می‌شود.
  *
  * سایر هتل‌ها:
  * ContractRoutes خالی است و اطلاعات داخل ContractHotels می‌رود.
  */
 const contractRoutes=
  isAhuanHotel.value
   ?selectedRooms.value.map(room=>({

     ...getAhuanRouteDetails(room),

     id:0,

     contractId:0,

     checkIn:
      normalizeDate(checkIn.value),

     checkOut:
      normalizeDate(checkOut.value),

     cityId:
      Number(
       hotel.value?.cityId||
       route.query.cityId||
       route.params.id||
       0
      ),

     hotelId:
      Number(hotelId.value),

     roomId:
      Number(room.roomId||0),

     roomServiceId:
      Number(
       room?.hotelRoomPrices?.[0]?.roomServiceId||
       room?.roomServiceId||
       0
      ),

     nights:
      calculateNights(),

     extBedNo:
      Number(room.extraBedCount||0),

     noBedNo:
      Number(room.noBedCount||0),

     adultNo:
      Number(room.capacity||0)*
      Number(room.count||1),

     infantNo:0,

     tourPriceId:0,

     description:[
      `${Number(room.count||1)} اتاق`,

      Number(room.extraBedCount||0)>0
       ?`${room.extraBedCount} ${room.extraBedService||'تخت اضافه'}`
       :'',

      Number(room.noBedCount||0)>0
       ?`${room.noBedCount} بدون تخت`
       :''

     ]
     .filter(Boolean)
     .join(' - ')

    }))
   :[]

 const contractHotels=
  !isAhuanHotel.value
   ?selectedRooms.value.map(room=>{

     const reservationCode=
      String(
       room?.reservationCode||
       room?.reservation_code||
       room?.booking?.reservationCode||
       room?.booking?.reservation_code||
       ''
      ).trim()

     const roomServiceId=
      String(
       room?.hotelRoomPrices?.[0]?.roomServiceId||
       room?.roomServiceId||
       room?.boardType||
       room?.raw?.room?.board_type||
       ''
      ).trim()

     const roomServiceName=
      String(
       room?.hotelRoomPrices?.[0]?.roomService?.name||
       room?.hotelRoomPrices?.[0]?.roomServiceName||
       room?.roomServiceName||
       (
        room?.breakfastIncluded===true
         ?'اقامت + صبحانه'
         :room?.breakfastIncluded===false
          ?'اقامت بدون صبحانه'
          :room?.boardType||
           room?.raw?.room?.board_type||
           ''
       )
      ).trim()

     return{

      id:0,

      contractId:0,

      cityId:
       String(
        hotel.value?.cityId||
        route.query.cityId||
        ''
       ),

      cityName:
       String(
        hotel.value?.cityName||
        hotel.value?.city?.title||
        route.query.cityName||
        ''
       ).trim(),

      hotelId:
       String(
        room?.providerHotelId||
        room?.hotelId||
        hotelId.value||
        ''
       ),

      hotelName:
       String(
        hotelDisplay.value?.name||
        hotel.value?.name||
        ''
       ).trim(),

      roomId:
       String(
        room?.providerRoomId||
        room?.roomId||
        ''
       ),

      roomName:
       String(
        room?.roomName||
        room?.roomType||
        room?.type||
        room?.name||
        ''
       ).trim(),

      roomServiceId,

      roomServiceName,

      description:[
       `${Number(room.count||1)} اتاق`,

       Number(room.extraBedCount||0)>0
        ?`${room.extraBedCount} ${room.extraBedService||'تخت اضافه'}`
        :'',

       Number(room.noBedCount||0)>0
        ?`${room.noBedCount} بدون تخت`
        :'',

       reservationCode
        ?`کد رزرو: ${reservationCode}`
        :''

      ]
      .filter(Boolean)
      .join(' - '),

      nights:
       calculateNights(),

      checkIn:
       normalizeDate(checkIn.value),

      checkOut:
       normalizeDate(checkOut.value),

      source:
       String(
        room?.provider||
        hotel.value?.provider||
        'SNAPPTRIP'
       ).trim()

     }

    })
   :[]

 return {

  id:0,

  customerId:4,

  companyId: getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany
   ? normalizeCompanyId(flightStore.selectedContractCompany.companyId) ?? getLoggedInCompanyId()
   : getLoggedInCompanyId(),
  ...(getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany ? { accountCode: flightStore.selectedContractCompany.code } : {}),

  userName:
   getHotelLoginMobile(),

  issueDate:
   new Date()
    .toISOString()
    .substring(0,10),

  issueTime:
   getIssueTime(),

  confirmStatus:"temp",

  contractType:0,

  contractingPartyType:0,

  hotel:true,

  ticket:false,

  tour:false,

  insurance:false,

  visa:false,

  other:false,

  cruise:false,

  travelVehicle:"هتل تک",

  manualOrAutomatic:true,

  systemOrCharter:false,

  showDetail:false,

  taxType:0,

  ipAddress:"0",

  adultNo:1,

  childExtraBedNo:
   totalExtraBedCount,

  childNoBedNo:
   totalNoBedCount,

  infantNo:"0",

  passengersNo:1,

  /*
   * فقط آهوان موجودی داخلی خودش را کم می‌کند.
   * هتل Provider خارجی نباید موجودی HotelRoom داخلی را تغییر دهد.
   */
  reduceHotelLoad:
   isAhuanHotel.value
    ?1
    :0,

  reduceFlightLoad:0,

  ticketStatus:"temp-first",

  ...(isAhuanHotel.value ? {
   totalPrice: getRoomPrice(),
   totalPrice2: 0
  } : {}),

  contractFlights:[],

  contractPassengers:[{

   id:0,

   contractId:0,

   fName:
    passengerInfo.firstName,

   lName:
    passengerInfo.lastName,

   age:"ADL",

   gender:
    passengerInfo.gender==='male',

   birthDate:
    toIsoBirthDate(
     passengerInfo.birthDate
    ),

   codeMelli:
    passengerInfo.nationalCode,

   nationality:
    passengerInfo.nationality,

   description:"",

   price:
    getRoomPrice()

  }],

  contractRoutes,

  contractHotels

 }

}
async function continueHotelBooking(){

  if(continueShoppingLoading.value)
    return

  /*
   * اول فرم‌ها Validate شوند
   */
  const passengerValid =
    await passengerFormRef.value?.validateAll?.() ?? false

  const contactValid =
    await contactFormRef.value?.validateAll?.() ?? false

  if(
    !passengerValid ||
    !contactValid
  ){
    return
  }

  /*
   * اگر کاربر Login نیست
   * Modal ورود باز شود.
   *
   * بعد از Login موفق همین عملیات
   * دوباره اجرا می‌شود.
   */
  if(!flightStore.isLoggedIn){

    flightStore.openModal()

    flightStore.pendingAction =
      ()=>continueHotelBooking()

    return
  }

  /*
   * فقط بعد از Login
   * فرآیند Contract شروع شود.
   */
  continueShoppingLoading.value=true

  try{

    const passengerData =
      passengerFormRef.value?.getData?.() ?? []

    const contactData =
      contactFormRef.value?.getData?.() ?? {}

    if(!passengerData.length)
      return

    bookingData.value.passengers =
      passengerData

    bookingData.value.contact =
      contactData

    await hotelStore
      .refreshSelectedRoomsPricing()

    const payload =
      buildHotelContractPayload(
        passengerData,
        contactData
      )

    // console.log(
    //   'HOTEL CONTRACT PAYLOAD',
    //   payload
    // )

    const response =
      await addHotelContract(
        payload
      )

    currentContractData.value = {
      addPayload:payload,
      addResponse:response
    }

    bookingData.value.contract =
      response

    // console.log(
    //   'HOTEL BOOKING DATA',
    //   bookingData.value
    // )

    /*
     * فقط کاربر Login شده
     * اجازه ورود به تایید و پرداخت دارد
     */
    flightStore.setCurrentStep(2)

    await nextTick()

    window.scrollTo({
      top:0,
      behavior:'smooth'
    })

  }
  catch(error){

    console.error(
      'Hotel Contract Error',
      error
    )

    toast.error(
      getErrorMessage(
        error,
        'ادامه فرایند رزرو هتل با خطا مواجه شد.'
      )
    )

  }
  finally{

    continueShoppingLoading.value=false

  }
}
async function updateHotelContract(payload){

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

 }
 catch(error){

  console.error(
   'Contract update error:',
   error
  )

  throw new Error(
   getErrorMessage(
    error,
    'افزودن اطلاعات به دیتابیس موفقیت‌آمیز نبود.'
   )
  )
 }
}
function buildHotelUpdateContractPayload({
 passengers,
 contact,
 reservationCode='',
 userAccountCode=''
}){

 const addPayload=
  currentContractData.value?.addPayload||
  {}

 const addResponse=
  currentContractData.value?.addResponse?.data||
  currentContractData.value?.addResponse||
  {}

 const contractId=
  Number(
   addResponse?.id||
   addResponse?.contractId||
   addPayload?.id||
   0
  )

 const savedPassengers=
  Array.isArray(
   addResponse?.contractPassengers
  )
   ?addResponse.contractPassengers
   :[]

 const savedRoutes=
  Array.isArray(
   addResponse?.contractRoutes
  )
   ?addResponse.contractRoutes
   :[]

 const savedHotels=
  Array.isArray(
   addResponse?.contractHotels
  )
   ?addResponse.contractHotels
   :[]

 const totalExtraBedCount=
  selectedRooms.value.reduce(
   (sum,room)=>
    sum+Number(
     room?.extraBedCount||0
    ),
   0
  )

 const totalNoBedCount=
  selectedRooms.value.reduce(
   (sum,room)=>
    sum+Number(
     room?.noBedCount||0
    ),
   0
  )

 const mappedPassengers=
  passengers.map(
   passenger=>({

    fName:
     passenger.firstName||'',

    lName:
     passenger.lastName||'',

    age:
     passenger.type||'ADL',

    gender:
     passenger.gender==='male',

    birthDate:
     toIsoBirthDate(
      passenger.birthDate
     ),

    codeMelli:
     passenger.nationalCode||'',

    nationality:
     passenger.nationality||''

   })
  )

 const contractPassengers=
  mappedPassengers.map(
   (passenger,index)=>({

    ...savedPassengers[index],

    ...passenger,

    id:
     Number(
      savedPassengers[index]?.id||
      0
     ),

    contractId

   })
  )

 /*
  * فقط هتل آهوان در ContractRoutes قرار می‌گیرد.
  */
 const contractRoutes=
  isAhuanHotel.value
   ?selectedRooms.value.map(
     (room,index)=>{

      const savedRoute=
       savedRoutes[index]||{}

      return{

       ...savedRoute,
       ...getAhuanRouteDetails(room, savedRoute),

       id:
        Number(
         savedRoute?.id||0
        ),

       contractId,

       checkIn:
        normalizeDate(
         checkIn.value
        ),

       checkOut:
        normalizeDate(
         checkOut.value
        ),

       cityId:
        Number(
         hotel.value?.cityId||
         route.query.cityId||
         route.params.id||
         0
        ),

       hotelId:
        Number(
         hotelId.value
        ),

       roomId:
        Number(
         room.roomId||0
        ),

       roomServiceId:
        Number(
         room?.hotelRoomPrices?.[0]?.roomServiceId||
         room?.roomServiceId||
         0
        ),

       nights:
        calculateNights(),

       extBedNo:
        Number(
         room.extraBedCount||0
        ),

       noBedNo:
        Number(
         room.noBedCount||0
        ),

       adultNo:
        Number(room.capacity||0)*
        Number(room.count||1),

       infantNo:0,

       tourPriceId:
        Number(
         savedRoute?.tourPriceId||
         0
        ),

       description:[
        `${Number(room.count||1)} اتاق`,

        Number(room.extraBedCount||0)>0
         ?`${room.extraBedCount} ${room.extraBedService||'تخت اضافه'}`
         :'',

        Number(room.noBedCount||0)>0
         ?`${room.noBedCount} بدون تخت`
         :''

       ]
       .filter(Boolean)
       .join(' - ')

      }

     }
    )
   :[]

 /*
  * تمام هتل‌های غیر آهوان در ContractHotels قرار می‌گیرند.
  */
 const contractHotels=
  !isAhuanHotel.value
   ?selectedRooms.value.map(
     (room,index)=>{

      const savedHotel=
       savedHotels[index]||{}

      const reservationCode=
       String(
        room?.reservationCode||
        room?.reservation_code||
        room?.booking?.reservationCode||
        room?.booking?.reservation_code||
        ''
       ).trim()

      const roomServiceId=
       String(
        room?.hotelRoomPrices?.[0]?.roomServiceId||
        room?.roomServiceId||
        room?.boardType||
        room?.raw?.room?.board_type||
        savedHotel?.roomServiceId||
        ''
       ).trim()

      const roomServiceName=
       String(
        room?.hotelRoomPrices?.[0]?.roomService?.name||
        room?.hotelRoomPrices?.[0]?.roomServiceName||
        room?.roomServiceName||
        (
         room?.breakfastIncluded===true
          ?'اقامت + صبحانه'
          :room?.breakfastIncluded===false
           ?'اقامت بدون صبحانه'
           :room?.boardType||
            room?.raw?.room?.board_type||
            savedHotel?.roomServiceName||
            ''
        )
       ).trim()

      return{

       ...savedHotel,

       id:
        Number(
         savedHotel?.id||0
        ),

       contractId,

       cityId:
        String(
         hotel.value?.cityId||
         route.query.cityId||
         savedHotel?.cityId||
         ''
        ),

       cityName:
        String(
         hotel.value?.cityName||
         hotel.value?.city?.title||
         route.query.cityName||
         savedHotel?.cityName||
         ''
        ).trim(),

       hotelId:
        String(
         room?.providerHotelId||
         room?.hotelId||
         hotelId.value||
         savedHotel?.hotelId||
         ''
        ),

       hotelName:
        String(
         hotelDisplay.value?.name||
         hotel.value?.name||
         savedHotel?.hotelName||
         ''
        ).trim(),

       roomId:
        String(
         room?.providerRoomId||
         room?.roomId||
         savedHotel?.roomId||
         ''
        ),

       roomName:
        String(
         room?.roomName||
         room?.roomType||
         room?.type||
         room?.name||
         savedHotel?.roomName||
         ''
        ).trim(),

       roomServiceId,

       roomServiceName,

       description:[
        `${Number(room.count||1)} اتاق`,

        Number(room.extraBedCount||0)>0
         ?`${room.extraBedCount} ${room.extraBedService||'تخت اضافه'}`
         :'',

        Number(room.noBedCount||0)>0
         ?`${room.noBedCount} بدون تخت`
         :'',

        reservationCode
         ?`کد رزرو: ${reservationCode}`
         :''

       ]
       .filter(Boolean)
       .join(' - '),

       nights:
        calculateNights(),

       checkIn:
        normalizeDate(
         checkIn.value
        ),

       checkOut:
        normalizeDate(
         checkOut.value
        ),

       source:
        String(
         room?.provider||
         hotel.value?.provider||
         savedHotel?.source||
         'SNAPPTRIP'
        ).trim()

      }

     }
    )
   :[]

 return{

  ...addPayload,

  ...addResponse,

  companyId: getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany
   ? normalizeCompanyId(flightStore.selectedContractCompany.companyId) ?? getLoggedInCompanyId()
   : getLoggedInCompanyId(),
  ...(getLoggedInCompanyId() === 1 && flightStore.selectedContractCompany ? { accountCode: flightStore.selectedContractCompany.code } : (userAccountCode ? { accountCode: userAccountCode } : (addPayload?.accountCode != null || addResponse?.accountCode != null ? { accountCode: null } : {}))),

  id:
   contractId,

  /*
   * کد رزرو SnappTrip روی خود Contract ذخیره می‌شود.
   * برای آهوان مقدار قبلی دست‌نخورده می‌ماند.
   */
  mainContractNo:
   isSnappTripHotel.value
    ?String(
      reservationCode||
      addResponse?.mainContractNo||
      addPayload?.mainContractNo||
      ''
     ).trim()
    :(
      addResponse?.mainContractNo||
      addPayload?.mainContractNo||
      null
     ),

  userName:
   getHotelLoginMobile(),

  email:
   String(
    contact?.email||
    ''
   ).trim(),

  childExtraBedNo:
   totalExtraBedCount,

  childNoBedNo:
   totalNoBedCount,

  passengersNo:
   contractPassengers.length,

  ...(isAhuanHotel.value ? {
   totalPrice: getRoomPrice(),
   totalPrice2: 0
  } : {}),

  contractPassengers,

  /*
   * مقادیر نهایی بعد از ...addResponse قرار دارند
   * تا داده قبلی پاسخ، این دو آرایه را Override نکند.
   */
  contractRoutes,

  contractHotels,

  reduceHotelLoad:
   isAhuanHotel.value
    ?1
    :0

 }

}
function extractHotelContractId(
 updateResponse
){

 const contractId=Number(
  updateResponse?.data?.id||
  updateResponse?.data?.contractId||
  updateResponse?.id||
  updateResponse?.contractId||
  0
 )

 if(
  !Number.isInteger(contractId)||
  contractId<=0
 ){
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
function getHotelLoginMobile(){
 const user=getUserData()
 const raw=String(user?.mobile ?? user?.data?.mobile ?? '')
 const mobile=raw
  .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
  .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
  .replace(/\D/g,'')
 if(!/^09\d{9}$/.test(mobile)){
  throw new Error('شماره موبایل حساب کاربری معتبر نیست')
 }
 return mobile
}
function getHotelRecipientMobile(contact){
 const raw=contact?.buyForOther
  ? contact?.recipientPhone
  : getHotelLoginMobile()
 const mobile=String(raw ?? '')
  .replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
  .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632))
  .replace(/\D/g,'')
 if(!/^09\d{9}$/.test(mobile)){
  throw new Error('شماره موبایل دریافت‌کننده واچر معتبر نیست')
 }
 return mobile
}
function normalizeCompanyId(value) {
 if (typeof value !== 'number' && typeof value !== 'string') return null
 if (String(value).trim() === '') return null
 const companyId = Number(value)
 return Number.isSafeInteger(companyId) && companyId > 0 ? companyId : null
}
function getLoggedInCompanyId() {
 const user = getUserData()
 return normalizeCompanyId(user?.companyId ?? user?.data?.companyId)
}
function getUserData(){

 const userCookie=
  useCookie('user_data')

 let userData=
  userCookie.value

 if(typeof userData==='string'){

  try{
   userData=
    JSON.parse(userData)
  }
  catch{
   userData=null
  }
 }

 return userData
}
async function handleHotelSearch(data){

  const newHotelId =
    Number(data?.hotelId || 0)

  const newCheckIn =
    String(data?.checkIn || '').trim()

  const newCheckOut =
    String(data?.checkOut || '').trim()

  if(
    !newHotelId ||
    !newCheckIn ||
    !newCheckOut
  ){
    return
  }

  // بستن Modal بعد از زدن جستجو
  isHotelFilterModalOpen.value = false


  const sameSearch =
    newHotelId === hotelId.value &&
    newCheckIn === checkIn.value &&
    newCheckOut === checkOut.value


  resetBookingSelection()

  await nextTick()

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })

  if(sameSearch){
    await loadHotelAvailability()
  }
}
function handleEditHotelRoom(){

 resetBookingSelection()


 nextTick(()=>{

  window.scrollTo({
   top:0,
   behavior:'smooth'
  })

 })

}
async function fetchPaymentAccount(){
 const mobile=getHotelLoginMobile()
 let response
 try{
  response=await $fetch(`https://api.ahuan.ir/api/Auth/users/${encodeURIComponent(mobile)}`,{
   method:'GET',cache:'no-store',retry:0
  })
 }catch(error){
  console.error('Payment account request failed:',error)
  throw new Error('دریافت اطلاعات حساب امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.')
 }
 const noLimit=response?.data?.noLimit ?? response?.noLimit
 const rawCredit=response?.data?.credit ?? response?.credit
 if(typeof noLimit!=='boolean'||!['number','string'].includes(typeof rawCredit)||
  String(rawCredit).trim()===''||!Number.isFinite(Number(rawCredit))){
  throw new Error('اطلاعات اعتبار حساب از سرور به‌درستی دریافت نشد.')
 }
 const credit=Number(rawCredit)
 if(noLimit||credit!==0) handleResetTravelCard()
 return {noLimit,credit,accountCode:String(response?.data?.accountCode ?? response?.accountCode ?? '').trim()}
}
async function createHotelPaymentData(){
 const {noLimit,credit,accountCode}=await fetchPaymentAccount()
 const totalPrice=Number(hotelFinalPrice.value||0)
 if(!Number.isFinite(totalPrice)||totalPrice<=0) throw new Error('مبلغ کل قرارداد معتبر نیست')
 const email=String(bookingData.value?.contact?.email||'').trim()
 const mobile=getHotelRecipientMobile(bookingData.value?.contact||{})
 const base={totalPrice,payableAmount:totalPrice,travelCardUsed:false,travelCardAmount:0,travelCardNumber:'',email,mobile,accountCode}
 if(noLimit) return {...base,type:'agency'}
 if(credit!==0){
  if(credit>=totalPrice) return {...base,type:'credit'}
  throw new Error('امکان خرید وجود ندارد. لطفاً با پشتیبانی تماس بگیرید.')
 }
 const cardCredit=Number(travelCardCredit.value)
 const cardNumber=String(appliedTravelCardNumber.value||'').trim()
 if(travelCardApplied.value&&cardNumber&&Number.isFinite(cardCredit)&&cardCredit>0){
  const travelCardAmount=Math.min(cardCredit,totalPrice)
  const full=travelCardAmount>=totalPrice
  return {...base,type:full?'travelcard':'travelcard-gateway',
   payableAmount:full?totalPrice:totalPrice-travelCardAmount,
   travelCardUsed:true,travelCardAmount,travelCardNumber:cardNumber}
 }
 return {...base,type:'gateway'}
}
function saveHotelPaymentSession({
 contractId,
 paymentData,
 providerResult=null,
 reservationCode=''
}){

 if(typeof window==='undefined')
  throw new Error(
   'sessionStorage در دسترس نیست'
  )

 const normalizedContractId=
  Number(contractId)

 if(
  !Number.isInteger(normalizedContractId)||
  normalizedContractId<=0
 ){
  throw new Error(
   'شناسه قرارداد معتبر نیست'
  )
 }

 const normalizedReservationCode=
  String(
   reservationCode||
   ''
  ).trim()

 const providerResults=
  providerResult
   ?[{
     provider:
      isSnappTripHotel.value
       ?'SNAPPTRIP'
       :'AHUAN',

     reservationCode:
      normalizedReservationCode,

     response:
      providerResult
    }]
   :[]

 const paymentSession={

  contractId:
   normalizedContractId,

  type:
   paymentData.type,

  totalPrice:
   Number(paymentData.totalPrice),

  payableAmount:
   Number(paymentData.payableAmount),

  travelCardUsed:
   paymentData.travelCardUsed===true,

  travelCardAmount:
   Number(
    paymentData.travelCardAmount||0
   ),

  travelCardNumber:
   String(
    paymentData.travelCardNumber||''
   ).trim(),

  email:
   String(
    paymentData.email||''
   ).trim(),

  mobile:
   String(
    paymentData.mobile||''
   ).trim(),

  reservationCode:
   normalizedReservationCode,

  providerResults,

  bookingType:'hotel',

  hotel:{
   provider:
    isSnappTripHotel.value
     ?'SNAPPTRIP'
     :'AHUAN',

   hotelId:
    hotelId.value,

   hotelName:
    String(
     hotelDisplay.value?.name||
     hotel.value?.name||
     ''
    ).trim(),

   cityId:
    hotel.value?.cityId||
    route.query.cityId||
    null,

   cityName:
    String(
     hotel.value?.cityName||
     hotel.value?.city?.title||
     route.query.cityName||
     ''
    ).trim(),

   checkIn:
    checkIn.value,

   checkOut:
    checkOut.value,

   rooms:
    selectedRooms.value.map(
     room=>({

      roomId:
       room?.providerRoomId||
       room?.roomId,

      roomName:
       room.roomName,

      count:
       room.count,

      unitPrice:
       Number(
        room.unitPrice||0
       ),

      price:
       Number(
        room.price||0
       )

     })
    )
  }
 }

 sessionStorage.setItem(
  PAYMENT_SESSION_KEY,
  JSON.stringify(paymentSession)
 )

 return paymentSession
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

  if(!bankToken)
   throw new Error()

  return String(bankToken)

 }
 catch(error){

  console.error(
   'BankToken error:',
   error
  )

  throw new Error(
   getErrorMessage(
    error,
    'ارسال به بانک موفقیت‌آمیز نبود.'
   )
  )
 }
}
async function submitShaparakForm(
 bankToken
){

 formshaparak.bankToken=
  bankToken

 await nextTick()

 const form=
  formshaparakRef.value

 if(!form)
  throw new Error(
   'فرم شاپرک پیدا نشد'
  )

 HTMLFormElement.prototype.submit.call(
  form
 )
}
async function continueHotelPayment(
 paymentSession
){

 switch(paymentSession.type){

  case'credit':
  case'agency':

   await router.push({
    path:'/verify',
    query:{
     responseData:
      paymentSession.contractId
    }
   })

   return

  case'travelcard':

   await router.push({
    path:'/verify',
    query:{
     responseData:
      paymentSession.contractId
    }
   })

   return

  case'travelcard-gateway':{

   const bankToken=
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

  case'gateway':{

   const bankToken=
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
async function getSnappTripBalance(){

 try{

  const response=
   await $fetch(
    `${BASE_URL}/SnappTrip/balance`,
    {
     method:'GET'
    }
   )

  // console.log(
  //  'SNAPPTRIP BALANCE:',
  //  response
  // )

  const balance=
   Number(
    response?.balance
   )

  if(
   !Number.isFinite(balance)||
   balance<0
  ){
   throw new Error(
    'موجودی SnappTrip معتبر نیست.'
   )
  }

  /*
   * تمام مبالغ پروژه، از جمله موجودی SnappTrip
   * و مبلغ اتاق انتخاب‌شده، بر حسب ریال هستند.
   * بنابراین هیچ تبدیل تومان/ریال انجام نمی‌شود.
   */
  const selectedRoomPriceRial=
   Number(
    hotelFinalPrice.value||
    0
   )

  if(
   !Number.isFinite(
    selectedRoomPriceRial
   )||
   selectedRoomPriceRial<=0
  ){
   throw new Error(
    'مبلغ اتاق انتخاب‌شده معتبر نیست.'
   )
  }

  // console.log(
  //  'SNAPPTRIP BALANCE CHECK:',
  //  {
  //   balance,
  //   selectedRoomPriceRial,
  //   enough:
  //    balance>=
  //    selectedRoomPriceRial
  //  }
  // )

  if(
   balance<
   selectedRoomPriceRial
  ){
   throw new Error(
    'در حال حاضر امکان خرید وجود ندارد.'
   )
  }

  return{
   balance,
   requiredAmount:
    selectedRoomPriceRial,
   remainingBalance:
    balance-
    selectedRoomPriceRial,
   raw:
    response
  }

 }
 catch(error){

  console.error(
   'SNAPPTRIP BALANCE ERROR:',
   error
  )

  throw new Error(
   getErrorMessage(
    error,
    'دریافت موجودی SnappTrip ناموفق بود.'
   )
  )
 }
}

function isSnappTripForeigner(
 passenger
){

 const nationality=
  String(
   passenger?.nationality||
   ''
  )
   .trim()
   .toUpperCase()

 if(!nationality)
  return false

 return ![
  'IR',
  'IRN',
  'IRAN',
  'ایران'
 ].includes(
  nationality
 )
}

function getSnappPassengerType(
 passenger
){

 return String(
  passenger?.type||
  passenger?.age||
  'ADL'
 )
  .trim()
  .toUpperCase()
}

function isSnappChildPassenger(
 passenger
){

 return[
  'CHD',
  'CHILD',
  'CNN'
 ].includes(
  getSnappPassengerType(
   passenger
  )
 )
}

function isSnappInfantPassenger(
 passenger
){

 return[
  'INF',
  'INFANT'
 ].includes(
  getSnappPassengerType(
   passenger
  )
 )
}


function buildSnappTripBookingRooms(
 passengers
){

 const roomInstances=[]

 /*
  * تبدیل اتاق‌های انتخاب‌شده به آیتم‌های مستقل
  * برای API رزرو SnappTrip
  */
 for(
  const selectedRoom
  of selectedRooms.value
 ){

  const roomCount=
   Math.max(
    Number(
     selectedRoom?.count||
     1
    ),
    1
   )

  const totalExtraBeds=
   Math.max(
    Number(
     selectedRoom?.extraBedCount||
     0
    ),
    0
   )

  const extraBedBase=
   Math.floor(
    totalExtraBeds/
    roomCount
   )

  const extraBedRemainder=
   totalExtraBeds%
   roomCount

  for(
   let index=0;
   index<roomCount;
   index++
  ){

   roomInstances.push({

    selectedRoom,

    room_id:
     Number(
      selectedRoom?.providerRoomId||
      selectedRoom?.roomId||
      0
     ),

    children:0,

    extra_beds:
     extraBedBase+
     (
      index<extraBedRemainder
       ?1
       :0
     ),

    infants:0,

    guests:[]

   })

  }

 }

 /*
  * بررسی انتخاب اتاق
  */
 if(!roomInstances.length){
  throw new Error(
   'اتاقی برای رزرو SnappTrip انتخاب نشده است.'
  )
 }

 /*
  * بررسی شناسه اتاق‌ها
  */
 if(
  roomInstances.some(
   item=>
    !Number.isInteger(item.room_id)||
    item.room_id<=0
  )
 ){
  throw new Error(
   'شناسه اتاق SnappTrip معتبر نیست.'
  )
 }

 const normalizedPassengers=
  Array.isArray(passengers)
   ?passengers
   :[]

 /*
  * بررسی وجود مسافر
  */
 if(!normalizedPassengers.length){
  throw new Error(
   'مشخصات سرپرست رزرو وارد نشده است.'
  )
 }

 /*
  * توزیع مسافرها بر اساس ظرفیت اتاق‌ها
  */
 let passengerIndex=0

 for(
  const instance
  of roomInstances
 ){

  const baseCapacity=
   Math.max(
    Number(
     instance.selectedRoom?.capacity||
     instance.selectedRoom?.adults||
     1
    ),
    1
   )

  while(
   passengerIndex<
    normalizedPassengers.length&&
   instance.guests.length<
    baseCapacity
  ){

   const passenger=
    normalizedPassengers[
     passengerIndex
    ]

   instance.guests.push(
    passenger
   )

   passengerIndex++

  }

 }

 /*
  * انتقال مسافرهای باقی‌مانده به اتاق آخر
  */
 while(
  passengerIndex<
   normalizedPassengers.length
 ){

  roomInstances[
   roomInstances.length-1
  ].guests.push(
   normalizedPassengers[
    passengerIndex
   ]
  )

  passengerIndex++

 }

 /*
  * دریافت مشخصات سرپرست اصلی رزرو
  */
 const leader=
  roomInstances[0]?.guests?.[0]||
  normalizedPassengers[0]

 if(
  !leader?.firstName||
  !leader?.lastName
 ){
  throw new Error(
   'نام و نام خانوادگی سرپرست رزرو کامل نیست.'
  )
 }

 /*
  * قرار دادن مشخصات سرپرست
  * در تمام اتاق‌هایی که guests خالی دارند
  */
 for(
  const instance
  of roomInstances
 ){

  if(
   !Array.isArray(instance.guests)||
   instance.guests.length===0
  ){

   instance.guests=[
    {...leader}
   ]

  }

 }

 /*
  * ساخت خروجی نهایی مطابق ساختار API
  */
 return roomInstances.map(
  item=>{

   const children=
    item.guests.filter(
     isSnappChildPassenger
    ).length

   const infants=
    item.guests.filter(
     isSnappInfantPassenger
    ).length

   return{

    children,

    extra_beds:
     Number(
      item.extra_beds||
      0
     ),

    guests:
     item.guests.map(
      passenger=>({

       first_name:
        String(
         passenger?.firstName||
         ''
        ).trim(),

       foreigner:
        isSnappTripForeigner(
         passenger
        ),

       last_name:
        String(
         passenger?.lastName||
         ''
        ).trim()

      })
     ),

    infants,

    room_id:
     item.room_id

   }

  }
 )

}


function buildSnappTripBookingPayload(){

 const contact=
  bookingData.value?.contact||
  {}

 const passengers=
  bookingData.value?.passengers||
  []

 const payload={

  checkin:
   normalizeDate(
    checkIn.value
   ),

  checkout:
   normalizeDate(
    checkOut.value
   ),

  email:
   String(
    contact?.email||
    ''
   ).trim(),

  hotel_id:
   Number(
    hotelId.value
   ),

  note:'',

  phone:
   getHotelRecipientMobile(contact),

  rooms:
   buildSnappTripBookingRooms(
    passengers
   )

 }

 if(
  !payload.checkin||
  !payload.checkout
 ){
  throw new Error(
   'تاریخ ورود یا خروج برای رزرو SnappTrip معتبر نیست.'
  )
 }

 if(
  !Number.isInteger(payload.hotel_id)||
  payload.hotel_id<=0
 ){
  throw new Error(
   'شناسه هتل SnappTrip معتبر نیست.'
  )
 }

 if(!payload.phone){
  throw new Error(
   'شماره تماس برای رزرو SnappTrip وارد نشده است.'
  )
 }

 return payload
}

async function createSnappTripBooking(
 payload
){

 try{

  // console.log(
  //  'SNAPPTRIP BOOKING PAYLOAD:',
  //  payload
  // )

  const response=
   await $fetch(
    `${BASE_URL}/SnappTrip/booking/create`,
    {
     method:'POST',

     body:
      payload,

     headers:{
      'Content-Type':
       'application/json'
     }
    }
   )

  // console.log(
  //  'SNAPPTRIP BOOKING RESPONSE:',
  //  response
  // )

  return response

 }
 catch(error){

  console.error(
   'SNAPPTRIP BOOKING ERROR:',
   error
  )

  throw new Error(
   getErrorMessage(
    error,
    'رزرو هتل در SnappTrip ناموفق بود.'
   )
  )
 }
}

function extractSnappTripReservationCode(
 response
){

 const reservationCode=
  String(
   response?.reservation_code||
   response?.reservationCode||
   response?.data?.reservation_code||
   response?.data?.reservationCode||
   ''
  ).trim()

 if(!reservationCode){

  console.error(
   'SNAPPTRIP BOOKING RESPONSE WITHOUT RESERVATION CODE:',
   response
  )

  throw new Error(
   'کد رزرو SnappTrip از پاسخ رزرو دریافت نشد.'
  )
 }

 return reservationCode
}

async function handleFinalPayment(){

 if(paymentLoading.value||travelCardLoading.value)
  return

 try{

  paymentLoading.value=true
  paymentError.value=''

  if(!currentContractData.value)
   throw new Error(
    'اطلاعات قرارداد موجود نیست.'
   )

  // اعتبار حساب قبل از رزرو تامین‌کننده بررسی می‌شود.
  const initialPaymentData = await createHotelPaymentData()

  let providerResult=null
  let reservationCode=''

  /*
   * برای SnappTrip ترتیب دقیق عملیات:
   *
   * 1) balance
   * 2) booking/create
   * 3) دریافت reservation_code
   * 4) Contract/update + mainContractNo
   * 5) SessionStorage
   * 6) agency / travelcard / gateway
   */
  if(
   isSnappTripHotel.value
  ){

   /*
    * اگر همین بار قبلاً Booking ساخته شده ولی Update خطا داده،
    * دوباره Booking جدید ایجاد نکن.
    */
   reservationCode=
    String(
     currentContractData.value
      ?.snappReservationCode||
     ''
    ).trim()

   providerResult=
    currentContractData.value
     ?.snappBookingResponse||
    null

   if(!reservationCode){

    const snappBalance=
     await getSnappTripBalance()

    // console.log(
    //  'SNAPPTRIP BALANCE APPROVED:',
    //  snappBalance
    // )

    const snappBookingPayload=
     buildSnappTripBookingPayload()

    providerResult=
     await createSnappTripBooking(
      snappBookingPayload
     )

    reservationCode=
     extractSnappTripReservationCode(
      providerResult
     )

    /*
     * در حافظه صفحه نگه می‌داریم تا اگر Contract/update خطا داد
     * با کلیک مجدد رزرو Provider تکراری ساخته نشود.
     */
    currentContractData.value
     .snappReservationCode=
      reservationCode

    currentContractData.value
     .snappBookingResponse=
      providerResult
   }
  }

  /*
   * Contract/update
   * برای SnappTrip، reservationCode داخل mainContractNo می‌رود.
   */
  const updatePayload=
   buildHotelUpdateContractPayload({

    passengers:
     bookingData.value.passengers,

    contact:
     bookingData.value.contact,

    reservationCode,
    userAccountCode: initialPaymentData.accountCode

   })

  // console.log(
  //  'HOTEL UPDATE PAYLOAD:',
  //  updatePayload
  // )

  const updateResponse=
   await updateHotelContract(
    updatePayload
   )

  const contractId=
   extractHotelContractId(
    updateResponse
   )

  /*
   * استعلام مجدد اعتبار و تعیین نوع پرداخت:
   * credit
   * agency
   * travelcard
   * travelcard-gateway
   * gateway
   */
  const paymentData=
   await createHotelPaymentData()

  /*
   * اطلاعات در همان flight_payment_session ذخیره می‌شود
   * تا صفحه /verify مثل قبل ادامه کار را انجام دهد.
   */
  const paymentSession=
   saveHotelPaymentSession({

    contractId,

    paymentData,

    providerResult,

    reservationCode

   })

  // console.log(
  //  'HOTEL PAYMENT SESSION',
  //  paymentSession
  // )

  /*
   * ادامه Flow قبلی:
   * agency/credit/travelcard -> /verify
   * gateway/travelcard-gateway -> Bank -> /verify
   */
  if (debugPaymentEnabled) {
   console.info('DEBUG: Hotel payment stopped before redirect.')
   return
  }

  await continueHotelPayment(
   paymentSession
  )

 }
 catch(error){

  console.error(
   'handleFinalPayment error:',
   error
  )

  paymentError.value=
   getErrorMessage(
    error,
    'خطا در رزرو و پرداخت هتل'
   )

  toast.error(
   paymentError.value
  )

 }
 finally{

  paymentLoading.value=false
 }
}
function normalizeDate(date){

 if(!date)
  return null

 return new Date(date)
   .toISOString()
   .split('T')[0]

}
async function addHotelContract(payload){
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
  }
  catch(error){
    console.error(
      'Contract add error:',
      error
    )

    throw new Error(
      getErrorMessage(
        error,
        'اطلاعات به دیتابیس اضافه نشد.'
      )
    )
  }
}
const hotelFinalPrice=computed(()=>{

 return hotelStore.selectedRooms.reduce(
  (sum,room)=>
   sum+Number(room.price||0),
  0
 )

})
const travelCardCredit=ref(0)
const travelCardApplied=ref(false)
const travelCardLoading=ref(false)
const travelCardOwnerName=ref('')
const travelCardError=ref('')
const travelCardData=ref(null)
const appliedTravelCardNumber=ref('')

const priceAfterTravelCard=computed(()=>{

 const original=
  Number(hotelFinalPrice.value||0)

 const credit=
  Number(travelCardCredit.value||0)

 return Math.max(
  original-credit,
  0
 )
})

const handleResetTravelCard=()=>{

 travelCardCredit.value=0
 travelCardApplied.value=false
 travelCardOwnerName.value=''
 travelCardError.value=''
 travelCardData.value=null
 appliedTravelCardNumber.value=''
}

const handleApplyTravelCard=async(cardNumber)=>{

 if(paymentLoading.value||travelCardLoading.value) return

 try{

  travelCardLoading.value=true
  travelCardApplied.value=false
  travelCardCredit.value=0
  travelCardOwnerName.value=''
  travelCardError.value=''
  travelCardData.value=null
  appliedTravelCardNumber.value=''

  const normalizedCardNumber=
   String(cardNumber||'').trim()

  if(!normalizedCardNumber)
   return

  const {noLimit,credit}=await fetchPaymentAccount()
  if(noLimit||credit!==0){
   travelCardError.value='امکان استفاده از سفر کارت برای حساب کاربری شما وجود ندارد.'
   return
  }

  const response=
   await $fetch(
    `https://api.ahuan.ir/api/SafarCard/${encodeURIComponent(normalizedCardNumber)}`
   )

  if(
   response &&
   response.credit!==undefined && response.credit!==null &&
   String(response.credit).trim()!=='' && Number.isFinite(Number(response.credit)) && Number(response.credit)>=0
  ){

   travelCardData.value=response

   travelCardCredit.value=
    Number(response.credit||0)

   travelCardOwnerName.value=
    `${response.firstName||''} ${response.lastName||''}`.trim()

   appliedTravelCardNumber.value=
    normalizedCardNumber

   travelCardApplied.value=true

   return
  }

  travelCardError.value=
   'اطلاعات کارت معتبر نیست.'

 }
 catch(error){

  travelCardApplied.value=false
  travelCardCredit.value=0
  travelCardOwnerName.value=''
  travelCardData.value=null
  appliedTravelCardNumber.value=''

  if(
   error?.data &&
   typeof error.data==='string'
  ){
   travelCardError.value=error.data
  }
  else if(error?.data?.message){
   travelCardError.value=
    error.data.message
  }
  else{
   travelCardError.value=
    error?.message||'چنین شماره کارتی یافت نشد.'
  }

  console.error(
   'Travel card API error:',
   error
  )
 }
 finally{

  travelCardLoading.value=false
 }
}
function getRoomPrice(){

 return selectedRooms.value.reduce(
  (sum,item)=>
    sum +
    Number(item.price||0),
  0
 )

}
function calculateNights(){

 const start =
  new Date(checkIn.value)

 const end =
  new Date(checkOut.value)


 return Math.ceil(
   (end-start) /
   (1000*60*60*24)
 )

}
function formatPersianDate(date){

  if(!date)
    return '-'


  return new Intl.DateTimeFormat(
    'fa-IR',
    {
      year:'numeric',
      month:'long',
      day:'numeric'
    }
  ).format(
    new Date(date)
  )

}
const checkOut=computed(()=>
  String(route.query.checkOut||'').trim()
)

// =========================
// Stepper
// =========================
const flightSteps=computed(()=>[
   {
    icon:'🏨',
    label:'انتخاب هتل'
  },
  {
    icon:'🛏️',
    label:'انتخاب اتاق'
  },
  {
    icon:'📄',
    label:'تکمیل اطلاعات'
  },
  {
    icon:'💳',
    label:'تایید و پرداخت'
  },
  {
    icon:'🎫',
    label:'دریافت واچر'
  }
])

// =========================
// Hotel Gallery
// =========================
const sortedHotelImages=computed(()=>
  [...hotelImages.value]
    .filter(item=>item?.image)
    .sort(
      (a,b)=>
        Number(a?.orderId??999)-
        Number(b?.orderId??999)
    )
)

const galleryImages=computed(()=>
  sortedHotelImages.value
)

const remainingImagesCount=computed(()=>
 Math.max(
  sortedHotelImages.value.length-5,
  0
 )
)

// =========================
// Image URL
// =========================
function getHotelImageUrl(
 image
){

 const value=
  String(
   image||
   ''
  )
   .trim()


 if(!value)
  return''


 /*
  * SnappTrip
  */
 if(
  value.startsWith('http://')||
  value.startsWith('https://')
 ){
  return value
 }


 /*
  * AHUAN
  */
 return(
  `${HOTEL_IMAGE_BASE}/${value}`
 )

}

// =========================
// Facility
// =========================
function getFacilityTitle(facility){
  if(typeof facility==='string')return facility

  return String(
    facility?.name||
    facility?.title||
    facility?.facilityName||
    facility?.description||
    ''
  ).trim()
}
function openHotelGallery(index=0){

  hotelGalleryIndex.value = index

  hotelGalleryModalOpen.value = true

  stopHotelGalleryAutoplay()

}


function closeHotelGallery(){

  hotelGalleryModalOpen.value = false

  startHotelGalleryAutoplay()

}


function nextHotelGallery(){

  if(!sortedHotelImages.value.length)
    return

  hotelGalleryIndex.value=
    (hotelGalleryIndex.value+1)
    %
    sortedHotelImages.value.length

}
function reserveRoom(data){

 const room=
  data?.room

 const count=
  Number(data?.count||1)


 if(
  !room||
  room.forShow===true||
  Number(room.calculatedPrice||0)<=0
 ){
  return
 }

hotelStore.clearRooms()

hotelStore.addRoom({

 ...room,

 key:
  `${room.id}-${Date.now()}`,

 provider:
  room.provider,

 providerRoomId:
  String(
   room.providerRoomId||
   room.roomId||
   ''
  ),

 roomId:
  Number(
   room.providerRoomId||
   room.roomId||
   0
  ),

 roomName:
  room.roomName||
  room.roomType||
  room.type||
  room.name||
  'اتاق',

 count,

 nightCount:
  Number(
   data?.nightCount||
   calculateNights()||
   0
  ),

 unitPrice:
  Number(
   room.priceFrom||
   room.calculatedPrice||
   0
  ),

 basePrice:
  Number(
   data?.basePrice||
   0
  ),

 extraBedCount:
  Number(
   data?.extraBedCount||
   0
  ),

 extraBedService:
  data?.extraBedService||
  '',

 extraBedUnitPrice:
  Number(
   data?.extraBedUnitPrice||
   0
  ),

 extraBedPrice:
  Number(
   data?.extraBedPrice||
   0
  ),

 noBedCount:
  Number(
   data?.noBedCount||
   0
  ),

 noBedService:
  data?.noBedService||
  '',

 noBedUnitPrice:
  Number(
   data?.noBedUnitPrice||
   0
  ),

 noBedPrice:
  Number(
   data?.noBedPrice||
   0
  ),

 price:
  Number(
   data?.finalPrice||
   0
  )

})


 flightStore.setCurrentStep(1)

nextTick(()=>{
 window.scrollTo({
  top:0,
  behavior:'smooth'
 })
})

}
function removeSelectedRoom(room){

hotelStore.removeRoom(room.key)

}
async  function continueBooking(){
   if(!hotelStore.selectedRooms.length){

  flightStore.setCurrentStep(0)

  return
 }
// await hotelStore.refreshSelectedRoomsPricing()
 flightStore.setCurrentStep(1)

 // مرحله بعد رزرو
 // router.push('/hotels/booking')

}
function prevHotelGallery(){

  if(!sortedHotelImages.value.length)
    return

  hotelGalleryIndex.value=
    (hotelGalleryIndex.value-1+
    sortedHotelImages.value.length)
    %
    sortedHotelImages.value.length

}
function getFacilityKey(
 facility
){

 return String(
  facility?.id||
  facility?.title||
  facility?.name||
  facility?.label||
  ''
 )
  .trim()
}

// =========================
// Room Slider / Modal
// =========================
function getRoomSlideIndex(room){
  return Number(
    roomSlideIndexes.value[room.id]||0
  )
}

function setRoomSlide(room,index){
  const images=room?.hotelRoomImages||[]
  if(!images.length)return

  let newIndex=index

  if(newIndex<0){
    newIndex=images.length-1
  }

  if(newIndex>=images.length){
    newIndex=0
  }

  roomSlideIndexes.value={
    ...roomSlideIndexes.value,
    [room.id]:newIndex
  }
}

function nextRoomSlide(room,event){
  event?.stopPropagation()
  setRoomSlide(
    room,
    getRoomSlideIndex(room)+1
  )
}

function prevRoomSlide(room,event){
  event?.stopPropagation()
  setRoomSlide(
    room,
    getRoomSlideIndex(room)-1
  )
}

function openRoomModal(
 room
){

 selectedRoom.value=
  room

 showAllRoomFacilities.value=
  false

 roomModalOpen.value=
  true

}

function closeRoomModal(){

 roomModalOpen.value=
  false

 selectedRoom.value=
  null

 showAllRoomFacilities.value=
  false

}

// =========================
// Hotel Images + Facilities
// =========================
async function loadHotelExtras(){

 if(
  !hotelId.value||
  !isAhuanHotel.value
 ){
  return
 }


 try{

  const[
   imagesResponse,
   facilitiesResponse
  ]=
   await Promise.all([

    $fetch(
     `${BASE_URL}/Hotel/images/${hotelId.value}`
    ),

    $fetch(
     `${BASE_URL}/Hotel/facility/${hotelId.value}`
    )

   ])


  hotelImages.value=
   Array.isArray(imagesResponse)
    ?imagesResponse
    :Array.isArray(imagesResponse?.data)
     ?imagesResponse.data
     :Array.isArray(imagesResponse?.result)
      ?imagesResponse.result
      :[]


  hotelFacilities.value=
   Array.isArray(facilitiesResponse)
    ?facilitiesResponse
    :Array.isArray(facilitiesResponse?.data)
     ?facilitiesResponse.data
     :Array.isArray(facilitiesResponse?.result)
      ?facilitiesResponse.result
      :[]

 }
 catch(error){

  console.error(
   'AHUAN HOTEL EXTRAS ERROR:',
   error
  )


  hotelImages.value=[]
  hotelFacilities.value=[]

 }

}

// =========================
// Hotel + Availability + Rooms
// =========================

function normalizeRoomApiResponse(response){
 if(Array.isArray(response))
  return response

 if(Array.isArray(response?.data))
  return response.data

 if(Array.isArray(response?.result))
  return response.result

 return []
}

function isPublicFallbackRoom(room){
 if(!room)
  return false

 const name=String(room?.name||'').trim()
 const type=String(room?.type||'').trim()
 const text=`${name} ${type}`

 // در خروجی فعلی رکورد تست غیرقابل فروش وجود دارد.
 // این رکورد نباید در سایت به کاربر نمایش داده شود.
 if(
  text.includes('تست')||
  text.includes('غیرقابل فروش')||
  type==='ندارد'
 )
  return false

 return true
}

// async function loadAllHotelRooms(){

//  if(!hotelId.value)
//   return false

//  try{

//   const response=
//    await $fetch(
//     `${BASE_URL}/Hotel/rooms/${hotelId.value}`
//    )

//   // تمام اتاق‌هایی که API برمی‌گرداند نمایش داده می‌شوند
//   // حتی رکوردهایی مثل «تست غیرقابل فروش»
//   const rooms=
//    normalizeRoomApiResponse(response)

//   roomsFallbackMode.value=true

//   hotelRooms.value=
//    rooms.map(room=>({
//     ...room,

//     forShow:true,
//     displayOnly:true,

//     calculatedPrice:0,
//     availableCount:0,

//     hotelRoomImages:
//      Array.isArray(room?.hotelRoomImages)
//       ?room.hotelRoomImages
//       :[]
//    }))

//   console.log(
//    'Hotel Rooms Fallback:',
//    hotelRooms.value
//   )

//   console.log(
//    'Fallback Room IDs:',
//    hotelRooms.value.map(room=>({
//     id:room.id,
//     name:room.name,
//     type:room.type
//    }))
//   )

//   return hotelRooms.value.length>0

//  }
//  catch(error){

//   console.error(
//    'Hotel rooms fallback error:',
//    error
//   )

//   hotelRooms.value=[]

//   return false
//  }

// }
// function hasSellableAvailabilityRoom(rooms){
//  if(!Array.isArray(rooms)||!rooms.length)
//   return false

//  return rooms.some(room=>{
//   const price=getRoomTotalPrice(room)
//   const available=getRoomAvailableCount(room)

//   return price>0&&available>0
//  })
// }

// async function loadHotelAvailability(){
//  if(!hotelId.value){
//   errorMessage.value='شناسه هتل معتبر نیست.'
//   return
//  }

//  if(!checkIn.value||!checkOut.value){
//   hotelAvailability.value=null
//   hotelRooms.value=[]
//   roomsFallbackMode.value=false
//   roomsError.value=''
//   roomsLoading.value=false
//   return
//  }

//  loading.value=true
//  roomsLoading.value=true
//  errorMessage.value=''
//  roomsError.value=''
//  hotelRooms.value=[]
//  roomsFallbackMode.value=false

//  try{
//   const response=await $fetch(
//    `${BASE_URL}/Hotel/hotel-availability`,
//    {
//     params:{
//      HotelId:hotelId.value,
//      CheckIn:checkIn.value,
//      CheckOut:checkOut.value
//     }
//    }
//   )

//   hotelAvailability.value=response||null

//   if(response)
//    hotel.value=response

//   const availabilityRooms=
//    Array.isArray(response?.hotelRooms)
//     ?response.hotelRooms
//     :[]

//   hotelRooms.value=availabilityRooms

//   console.log(
//    'Hotel Availability:',
//    hotelAvailability.value
//   )

//   console.log(
//    'Hotel Availability Rooms:',
//    availabilityRooms
//   )

//   // ابتدا اتاق‌های availability بررسی می‌شوند.
//   // فقط اگر هیچ اتاق دارای قیمت و ظرفیت نبود، /Hotel/rooms/{id} صدا زده می‌شود.
//   if(!hasSellableAvailabilityRoom(availabilityRooms)){
//    const fallbackLoaded=
//     await loadAllHotelRooms()

//    if(fallbackLoaded){
//     roomsError.value=''
//    }
//    else{
//     roomsError.value=
//      'در تاریخ انتخابی اتاق قابل رزرو یافت نشد.'
//    }
//   }
//  }
//  catch(error){
//   console.error(
//    'Hotel Availability Error:',
//    error
//   )

//   hotelAvailability.value=null
//   hotelRooms.value=[]
//   errorMessage.value=''

//   // حتی اگر availability خطا بدهد، اطلاعات عمومی اتاق‌ها
//   // را فقط برای نمایش امتحان می‌کنیم.
//   const fallbackLoaded=
//    await loadAllHotelRooms()

//   if(fallbackLoaded){
//    roomsError.value=''
//   }
//   else{
//    roomsError.value=
//     'دریافت اطلاعات اتاق‌ها با خطا مواجه شد.'
//   }
//  }
//  finally{
//   loading.value=false
//   roomsLoading.value=false
//  }
// }
function getRoomId(room){

 return Number(
  room?.id||
  room?.roomId||
  room?.hotelRoomId||
  0
 )

}


// =========================
// ادغام Rooms + Availability
// =========================

function mergeHotelRooms({
 availabilityRooms,
 allRooms
}){

 const normalizedAvailability=
  Array.isArray(availabilityRooms)
   ?availabilityRooms
   :[]


 const normalizedAllRooms=
  Array.isArray(allRooms)
   ?allRooms
   :[]


 // =========================
 // Rooms را بر اساس ID نگه می‌داریم
 // =========================

 const allRoomsMap=
  new Map(
   normalizedAllRooms
    .map(room=>[
     getRoomId(room),
     room
    ])
    .filter(([id])=>id>0)
  )


 // =========================
 // ID اتاق‌های Availability
 // =========================

 const availabilityIds=
  new Set(
   normalizedAvailability
    .map(room=>getRoomId(room))
    .filter(id=>id>0)
  )


 // =========================
 // اتاق‌های Availability
 // قابل رزرو
 // =========================

 const sellableRooms=
  normalizedAvailability.map(
   availabilityRoom=>{

    const roomId=
     getRoomId(availabilityRoom)


    const publicRoom=
     allRoomsMap.get(roomId)||
     {}


    /*
     * اطلاعات عمومی Rooms را می‌گیریم،
     * ولی اطلاعات Availability اولویت دارد.
     *
     * در نتیجه:
     * name / image / description از rooms
     * price / load / availability از availability
     */

    return{

     ...publicRoom,

     ...availabilityRoom,

     id:
      roomId||availabilityRoom.id,

     roomId:
      roomId||availabilityRoom.roomId,


     // این اتاق قابل رزرو است
     forShow:false,

     displayOnly:false,

     source:'availability',


     // اگر availability عکس نداشت
     // عکس Rooms استفاده شود
     hotelRoomImages:
      Array.isArray(
       availabilityRoom?.hotelRoomImages
      ) &&
      availabilityRoom.hotelRoomImages.length
       ?availabilityRoom.hotelRoomImages
       :Array.isArray(
        publicRoom?.hotelRoomImages
       )
        ?publicRoom.hotelRoomImages
        :[]

    }

   }
  )


 // =========================
 // اتاق‌هایی که فقط در Rooms هستند
 // =========================

 const displayOnlyRooms=
  normalizedAllRooms
   .filter(room=>{

    const roomId=
     getRoomId(room)


    if(!roomId)
     return false


    // اگر در Availability هست
    // دوباره نمایش نده
    if(
     availabilityIds.has(roomId)
    ){
     return false
    }


    // اگر فیلتر عمومی داری
    return isPublicFallbackRoom(room)

   })
   .map(room=>({

    ...room,

    id:
     getRoomId(room)||room.id,

    roomId:
     getRoomId(room)||room.roomId,


    // فقط برای نمایش
    forShow:true,

    displayOnly:true,

    source:'rooms',

    calculatedPrice:0,

    availableCount:0,

    hotelRoomImages:
     Array.isArray(
      room?.hotelRoomImages
     )
      ?room.hotelRoomImages
      :[]

   }))


 // =========================
 // Availability اول
 // Rooms بعد
 // =========================

 return[
  ...sellableRooms,
  ...displayOnlyRooms
 ]

}


// =========================
// Load Availability + Rooms
// =========================
function normalizeHotelDate(
 value
){

 return String(
  value||
  ''
 )
  .trim()
  .replaceAll(
   '/',
   '-'
  )

}


function normalizeArrayResponse(
 response
){

 if(
  Array.isArray(response)
 ){
  return response
 }


 if(
  Array.isArray(
   response?.data
  )
 ){
  return response.data
 }


 if(
  Array.isArray(
   response?.result
  )
 ){
  return response.result
 }


 if(
  Array.isArray(
   response?.facilities
  )
 ){
  return response.facilities
 }


 return[]

}
async function loadAhuanHotel(){

  const rooms =
    await searchAllHotelProviders({

      hotelId:
        hotelId.value,

      checkIn:
        checkIn.value,

      checkOut:
        checkOut.value

    })


  hotelRooms.value =
    Array.isArray(rooms)
      ? rooms
      : []


  hotelStore.setSearchRooms(
    hotelRooms.value
  )


  const ahuanRoom =
    hotelRooms.value.find(
      room =>
        String(
          room?.provider ||
          ''
        )
          .toUpperCase() ===
        'AHUAN'
    )


  const providerHotel =
    ahuanRoom
      ?.meta
      ?.hotel


  if(providerHotel){

    hotelAvailability.value =
      providerHotel

    hotel.value =
      providerHotel

  }

}
function normalizeSnappFacilities(
 response
){

 let items=[]


 if(
  Array.isArray(
   response
  )
 ){
  items=
   response
 }
 else if(
  Array.isArray(
   response?.data
  )
 ){
  items=
   response.data
 }
 else if(
  Array.isArray(
   response?.result
  )
 ){
  items=
   response.result
 }
 else if(
  Array.isArray(
   response?.facilities
  )
 ){
  items=
   response.facilities
 }
 else if(
  Array.isArray(
   response?.hotelFacilities
  )
 ){
  items=
   response.hotelFacilities
 }


 const flattened=[]


 for(
  const item
  of items
 ){

  if(
   Array.isArray(
    item?.facilities
   )
  ){

   flattened.push(
    ...item.facilities
   )

   continue
  }


  flattened.push(
   item
  )

 }


 const result=[]
 const seen=
  new Set()


 for(
  const item
  of flattened
 ){

  if(!item)
   continue


  const title=
   String(
    item?.title||
    item?.name||
    item?.facilityName||
    item?.description||
    ''
   )
    .trim()


  if(!title)
   continue


  const id=
   item?.id??
   item?.facilityId??
   item?.facility_id??
   null


  const icon=
   String(
    item?.icon||
    item?.icon_url||
    ''
   )
    .trim()


  const key=
   String(
    id||
    title
   )
    .trim()


  if(
   !key||
   seen.has(
    key
   )
  ){
   continue
  }


  seen.add(
   key
  )


  result.push({

   ...item,

   id,

   title,

   name:
    title,

   icon

  })

 }


 return result

}
function stripHotelHtml(
 value
){

 return String(
  value||
  ''
 )
  .replace(
   /<br\s*\/?>/gi,
   '\n'
  )
  .replace(
   /<[^>]*>/g,
   ' '
  )
  .replace(
   /&nbsp;/gi,
   ' '
  )
  .replace(
   /\s+/g,
   ' '
  )
  .trim()

}


function mapSnappTripHotelDetail(
 response
){

 const detail=
  Array.isArray(
   response?.hotelDetails
  )
   ?response.hotelDetails[0]
   :null


 if(!detail){

  throw new Error(
   'اطلاعات هتل SnappTrip دریافت نشد.'
  )

 }


 /*
 |--------------------------------------------------------------------------
 | Hotel
 |--------------------------------------------------------------------------
 */

 hotel.value={

  id:
   Number(
    detail?.id||
    hotelId.value||
    0
   ),

  provider:
   'SNAPPTRIP',

  name:
   String(
    detail?.title||
    ''
   )
    .trim(),

  nameEn:
   String(
    detail?.title_en||
    ''
   )
    .trim(),

  star:
   Number(
    detail?.stars||
    0
   ),

  score:
   Number(
    detail?.reviews?.ratings||
    0
   )||
   null,

  reviewsCount:
   Number(
    detail?.reviews?.reviews||
    0
   ),

  description:
   stripHotelHtml(
    detail?.description
   ),

  checkInTime:
   String(
    detail
     ?.policies
     ?.check_in_time||
    ''
   ),

  checkOutTime:
   String(
    detail
     ?.policies
     ?.check_out_time||
    ''
   ),

  address:
   String(
    detail?.address||
    ''
   )
    .trim(),

  cityId:
   Number(
    detail?.city?.id||
    0
   ),

  cityName:
   String(
    detail?.city?.title||
    ''
   ),

  latitude:
   Number(
    detail?.location?.lat||
    0
   ),

  longitude:
   Number(
    detail?.location?.lon||
    0
   ),

  policies:
   detail?.policies||
   null,

  raw:
   detail

 }


 /*
 |--------------------------------------------------------------------------
 | Gallery
 |--------------------------------------------------------------------------
 */

 const images=[]
 const seen=
  new Set()


 /*
  * Cover اول باشد
  */
 const cover=
  detail?.cover


 if(
  cover?.url
 ){

  const url=
   String(
    cover.url
   )
    .trim()


  if(url){

   seen.add(
    url
   )


   images.push({

    id:
     0,

    image:
     url,

    title:
     String(
      cover?.title||
      ''
     ),

    description:
     String(
      cover?.description||
      cover?.title||
      ''
     ),

    orderId:
     0,

    isDefault:
     true

   })

  }

 }


 /*
  * Gallery
  */
 const gallery=
  Array.isArray(
   detail?.gallery
  )
   ?detail.gallery
   :[]


 for(
  const item
  of gallery
 ){

  const url=
   String(
    item?.url||
    ''
   )
    .trim()


  if(
   !url||
   seen.has(
    url
   )
  ){
   continue
  }


  seen.add(
   url
  )


  images.push({

   id:
    images.length,

   image:
    url,

   title:
    String(
     item?.title||
     ''
    ),

   description:
    String(
     item?.description||
     item?.title||
     ''
    ),

   orderId:
    images.length,

   isDefault:
    false

  })

 }


 hotelImages.value=
  images


 /*
 |--------------------------------------------------------------------------
 | Facilities
 |--------------------------------------------------------------------------
 */

 hotelFacilities.value=
  Array.isArray(
   detail?.facilities
  )
   ?detail.facilities
   :[]


//  console.log(
//   'SNAPP HOTEL:',
//   hotel.value
//  )


//  console.log(
//   'SNAPP GALLERY:',
//   hotelImages.value
//  )


//  console.log(
//   'SNAPP FACILITIES:',
//   hotelFacilities.value
//  )

}
async function loadSnappTripHotel(){

 const apiCheckIn=
  String(
   checkIn.value||
   ''
  )
   .trim()
   .replaceAll(
    '/',
    '-'
   )


 const apiCheckOut=
  String(
   checkOut.value||
   ''
  )
   .trim()
   .replaceAll(
    '/',
    '-'
   )


 const[
  detailResponse,
  availabilityResponse
 ]=
  await Promise.all([

   /*
   |--------------------------------------------------------------------------
   | Hotel Detail
   |--------------------------------------------------------------------------
   |
   | name
   | description
   | stars
   | address
   | location
   | cover
   | gallery
   | facilities
   | policies
   |
   |--------------------------------------------------------------------------
   */

   $fetch(
    `${BASE_URL}/SnappTrip/hotel/${hotelId.value}`
   ),


   /*
   |--------------------------------------------------------------------------
   | Availability
   |--------------------------------------------------------------------------
   |
   | rooms
   | prices
   | availability
   |
   |--------------------------------------------------------------------------
   */

   $fetch(
    `${BASE_URL}/SnappTrip/availability/hotels`,
    {
     query:{

      HotelIds:
       hotelId.value,

      CheckIn:
       apiCheckIn,

      CheckOut:
       apiCheckOut

     }
    }
   )

  ])


 /*
 |--------------------------------------------------------------------------
 | Hotel Detail
 |--------------------------------------------------------------------------
 */

 mapSnappTripHotelDetail(
  detailResponse
 )


 /*
 |--------------------------------------------------------------------------
 | Property
 |--------------------------------------------------------------------------
 */

 const properties=
  Array.isArray(
   availabilityResponse?.properties
  )
   ?availabilityResponse.properties
   :[]


 const property=
  properties.find(
   item=>
    Number(
     item?.hotel_id||
     0
    )===
    Number(
     hotelId.value
    )
  )||
  null


 if(!property){

  hotelAvailability.value=
   null

  hotelRooms.value=
   []

  hotelStore.setSearchRooms(
   []
  )


  roomsError.value=
   'در تاریخ انتخابی اتاق قابل رزرو یافت نشد.'


  return

 }


 /*
 |--------------------------------------------------------------------------
 | Rooms
 |--------------------------------------------------------------------------
 */

 const availabilityItems=
  Array.isArray(
   property?.availability
  )
   ?property.availability
   :[]


 const rooms=
  availabilityItems
   .map(
    item=>
     mapSnappAvailabilityRoom(
      item
     )
   )
   .filter(Boolean)


 hotelAvailability.value=
  property


 hotelRooms.value=
  rooms


 hotelStore.setSearchRooms(
  rooms
 )


 roomsFallbackMode.value=
  false


 if(!rooms.length){

  roomsError.value=
   'در تاریخ انتخابی اتاق قابل رزرو یافت نشد.'

 }


//  console.log(
//   'SNAPP HOTEL DETAIL:',
//   detailResponse
//  )


//  console.log(
//   'SNAPP AVAILABILITY:',
//   availabilityResponse
//  )


//  console.log(
//   'SNAPP ROOMS:',
//   rooms
//  )

}
function mapSnappAvailabilityRoom(
 item
){

 if(!item)
  return null


 const room=
  item?.room||
  {}


 const pricing=
  item?.pricing||
  {}


 const roomId=
  Number(
   room?.id||
   0
  )


 if(!roomId)
  return null


 const availableCount=
  Number(
   item?.availability||
   0
  )


 /*
 |--------------------------------------------------------------------------
 | SnappTrip Money
 |--------------------------------------------------------------------------
 |
 | SnappTrip API price fields are Toman.
 | Project standard is Rial.
 |
 | Business rule:
 | booking/payment/display must use original_sell_price.
 |
 |--------------------------------------------------------------------------
 */

 const providerPriceToman=
  Number(
   pricing?.price||
   0
  )

 const originalSellPriceToman=
  Number(
   pricing?.original_sell_price||
   0
  )

 const providerDiscountAmountToman=
  Number(
   pricing?.discount_amount||
   0
  )

 const bookingPrice=
  (
   originalSellPriceToman>0
    ?originalSellPriceToman
    :providerPriceToman
  )*
  10

 const originalPrice=
  bookingPrice

 const finalPrice=
  bookingPrice

 const discountAmount=
  providerDiscountAmountToman*
  10


 const adults=
  Number(
   room?.adults||
   0
  )


 const children=
  Number(
   room?.children||
   0
  )


 const extraBed=
  Number(
   room?.extra_bed||
   0
  )


 const boardType=
  String(
   room?.board_type||
   ''
  )
   .trim()
   .toLowerCase()


 const breakfastIncluded=
  [
   'bed_breakfast',
   'bb',
   'half_board',
   'hb',
   'full_board',
   'fb'
  ].includes(
   boardType
  )


 return{

  id:
   `SNAPPTRIP-${hotelId.value}-${roomId}`,

  provider:
   'SNAPPTRIP',

  providerHotelId:
   String(
    hotelId.value
   ),

  providerRoomId:
   String(
    roomId
   ),

  hotelId:
   Number(
    room?.hotel_id||
    hotelId.value
   ),

  roomId,


  /*
  |--------------------------------------------------------------------------
  | Room Info
  |--------------------------------------------------------------------------
  */

  roomName:
   String(
    room?.title||
    ''
   ),

  name:
   String(
    room?.title||
    ''
   ),

  type:
   String(
    room?.title||
    ''
   ),

  roomType:
   String(
    room?.title||
    ''
   ),

  accommodationType:
   String(
    room?.accommodation_type||
    ''
   ),

  description:
   String(
    room?.description||
    ''
   ),
roomFacilities:
 getSnappRoomFacilities(
  room
 ),

  /*
  |--------------------------------------------------------------------------
  | Capacity
  |--------------------------------------------------------------------------
  */

  adults,

  children,

  extraBed,

  capacity:
   adults,


  /*
  |--------------------------------------------------------------------------
  | Board
  |--------------------------------------------------------------------------
  */

  boardType,

  breakfastIncluded,


  /*
  |--------------------------------------------------------------------------
  | Availability
  |--------------------------------------------------------------------------
  */

  availableCount,

  loadNo:
   availableCount,

  minStay:
   Number(
    item?.min_stay||
    0
   ),

  from:
   String(
    item?.from||
    ''
   ),

  to:
   String(
    item?.to||
    ''
   ),


  /*
  |--------------------------------------------------------------------------
  | Price
  |--------------------------------------------------------------------------
  */

  price:
   finalPrice,

  priceFrom:
   finalPrice,

  priceOff:
   finalPrice,

  calculatedPrice:
   finalPrice,

  originalPrice,

  discountAmount,

  discountPercent:
   0,

  childPrice:
   Number(
    pricing?.child_price||
    0
   )*
   10,

  extraBedPrice:
   Number(
    pricing?.extra_bed_price||
    0
   )*
   10,


  currency:
   'IRR',

  providerPriceToman,

  providerOriginalSellPriceToman:
   originalSellPriceToman,

  providerDiscountAmountToman,

  /*
  |--------------------------------------------------------------------------
  | State
  |--------------------------------------------------------------------------
  */

  disabled:
   availableCount<=0||
   finalPrice<=0,

  forShow:
   false,

  displayOnly:
   false,


  /*
  |--------------------------------------------------------------------------
  | Raw
  |--------------------------------------------------------------------------
  */

  raw:
   item,

  meta:{
   room,
   pricing,
   racks:
    item?.racks||
    null
  }

 }

}
function getSnappRoomFacilities(
 room
){

 const result=[]
 const seen=
  new Set()


 const groups=
  Array.isArray(
   room?.facilities_tags
  )
   ?room.facilities_tags
   :[]


 for(
  const group
  of groups
 ){

  const facilities=
   Array.isArray(
    group?.facilities
   )
    ?group.facilities
    :[]


  for(
   const facility
   of facilities
  ){

   const title=
    String(
     facility?.title||
     ''
    )
     .trim()


   if(!title)
    continue


   if(
    seen.has(
     title
    )
   ){
    continue
   }


   seen.add(
    title
   )


   result.push({

    title,

    name:
     title,

    icon:
     String(
      facility?.icon||
      ''
     )

   })

  }

 }


 return result

}
async function loadHotelAvailability(){

 if(
  !hotelId.value
 ){

  errorMessage.value=
   'شناسه هتل معتبر نیست.'

  return
 }


 if(
  !checkIn.value||
  !checkOut.value
 ){

  hotelAvailability.value=
   null

  hotelRooms.value=
   []

  hotelStore.setSearchRooms(
   []
  )

  roomsError.value=
   ''

  return
 }


 loading.value=
  true

 roomsLoading.value=
  true

 errorMessage.value=
  ''

 roomsError.value=
  ''

 hotelRooms.value=
  []

 hotelStore.setSearchRooms(
  []
 )


 try{

  /*
   * فقط ID=3 آهوان است.
   */
  if(
   isAhuanHotel.value
  ){

   await loadAhuanHotel()

   return
  }


  /*
   * هر ID دیگری SnappTrip
   */
  await loadSnappTripHotel()

 }
 
catch (error) {
  console.error('HOTEL LOAD ERROR:', error)

  const status = Number(
    error?.response?.status ??
    error?.statusCode ??
    error?.status ??
    0
  )

  hotelRooms.value = []
  hotelStore.setSearchRooms([])

  hotelAvailability.value = null
  roomsFallbackMode.value = false
  roomsError.value = ''

  if (status === 404) {
    errorMessage.value = 'هتل مورد نظر یافت نشد.'
  } else if (status === 500 || status >= 500) {
    errorMessage.value =
      'در حال حاضر دریافت اطلاعات هتل یا اتاق‌های مورد نظر امکان‌پذیر نیست. لطفاً دوباره تلاش کنید.'
  } else if (status === 400 || status === 422) {
    errorMessage.value =
      'اطلاعات جستجوی هتل معتبر نیست. لطفاً تاریخ ورود و خروج را بررسی کنید.'
  } else {
    errorMessage.value =
      'دریافت اطلاعات هتل با مشکل مواجه شد. لطفاً دوباره تلاش کنید.'
  }
}

 finally{

  loading.value=
   false

  roomsLoading.value=
   false

 }

}
// =========================
// Init / Route Changes
// =========================

watch(
 () => hotelStore.selectedRooms.length,
 (roomsCount) => {

  if(
   roomsCount === 0 &&
   flightStore.currentStep > 0
  ){
   flightStore.setCurrentStep(0)

   nextTick(()=>{
    window.scrollTo({
     top:0,
     behavior:'smooth'
    })
   })
  }

 }
)
watch(
  [hotelId, checkIn, checkOut],

  async (
    [
      newHotelId,
      newCheckIn,
      newCheckOut
    ],

    oldValues
  ) => {

    const [
      oldHotelId,
      oldCheckIn,
      oldCheckOut
    ] = oldValues || []


    const hasPreviousSearch =
      oldHotelId !== undefined


    const searchChanged =
      hasPreviousSearch &&
      (
        Number(newHotelId) !==
          Number(oldHotelId) ||

        String(newCheckIn || '') !==
          String(oldCheckIn || '') ||

        String(newCheckOut || '') !==
          String(oldCheckOut || '')
      )


    if (!hasPreviousSearch || searchChanged) {
      resetBookingSelection()
    }


    // =========================
    // اول خود هتل باید معتبر باشد
    // =========================

    if(!newHotelId){

      hotelAvailability.value = null
      hotelRooms.value = []
      roomsFallbackMode.value = false
      roomsError.value = ''
      roomsLoading.value = false

      return
    }


    // =========================
    // اطلاعات عمومی هتل آهوان
    // مستقل از تاریخ
    // =========================

    if(
      Number(newHotelId) === 3
    ){
      await loadHotelExtras()
    }


    // =========================
    // اگر تاریخ نداریم فقط
    // Availability را دریافت نکن
    // =========================

    if(
      !newCheckIn ||
      !newCheckOut
    ){

      hotelAvailability.value = null
      hotelRooms.value = []

      hotelStore.setSearchRooms(
        []
      )

      roomsFallbackMode.value = false
      roomsError.value = ''
      roomsLoading.value = false

      return
    }


    // =========================
    // تاریخ کامل است:
    // دریافت اتاق و Availability
    // =========================

    await loadHotelAvailability()

  },
  {
    immediate: true
  }
)
function getRoomPriceDetails(room){

 const price=
  room?.hotelRoomPrices?.[0]

 if(!price)
  return []

 const details=
  Array.isArray(price.hotelRoomPriceDetails)
   ?price.hotelRoomPriceDetails
   :[]

 const normalizeDate=value=>
  String(value||'')
   .slice(0,10)
   .replaceAll('/','-')

 const start=
  normalizeDate(checkIn.value)

 const end=
  normalizeDate(checkOut.value)

 return details.filter(item=>{

  if(item?.isActive===false)
   return false

  const date=
   normalizeDate(item?.date)

  if(!date)
   return false

  return (
   date>=start &&
   date<end
  )
 })
}


function getRoomRule(room){

 if(room?.rule)
  return String(room.rule).padStart(3,'0')

 const capacity=
  Math.max(
   1,
   Number(room?.capacity||1)
  )

 return `${capacity}00`
}

function getRoomTotalPrice(room){

 const details=
  getRoomPriceDetails(room)

 if(!details.length)
  return 0


 const capacity=
  Math.max(
   1,
   Number(room?.capacity||1)
  )


 let roomPrice=0


 for(const detail of details){

  const dbl=
   Number(detail?.dbl||0)

  const sgl=
   Number(detail?.sgl||0)

  const trp=
   Number(detail?.trp||0)

  const quad=
   Number(detail?.quad||0)


  if(capacity===1){

   roomPrice+=
    sgl||
    dbl

   continue
  }


  if(capacity===2){

   roomPrice+=
    dbl*2

   continue
  }


  if(capacity===3){

   const price=
    trp||
    dbl

   roomPrice+=
    price*3

   continue
  }


  if(capacity>=4){

   const price=
    quad||
    dbl

   roomPrice+=
    price*capacity

  }

 }


 return roomPrice

}
const roomsWithPrice=
 computed(
  ()=>
   hotelStore.searchRooms
 )

const filteredSortedRooms=computed(()=>{

 const filters=
  activeHotelFilters.value||{}

 const selectedCapacities=
  Array.isArray(filters.capacities)
   ?filters.capacities.map(Number)
   :[]

 const selectedViews=
  Array.isArray(filters.roomViews)
   ?filters.roomViews.map(
    item=>String(item).trim()
   )
   :[]

 const priceRange=
  Array.isArray(filters.priceRange)&&
  filters.priceRange.length===2
   ?filters.priceRange.map(Number)
   :null

 const withBreakfast=
  filters.withBreakfast!==false

 const withoutBreakfast=
  filters.withoutBreakfast!==false

 const filtered=
  roomsWithPrice.value.filter(room=>{

   const price=
    getHotelRoomFilterPrice(room)

   if(
    priceRange&&
    Number.isFinite(priceRange[0])&&
    Number.isFinite(priceRange[1])
   ){

    if(price<=0)
     return false

    if(
     price<priceRange[0]||
     price>priceRange[1]
    ){
     return false
    }

   }

  if (
  selectedCapacities.length &&
  !selectedCapacities.includes(
    Number(room?.maxCapacity || room?.capacity || 0)
  )
) {
  return false
}

   const roomView=
    String(room?.roomView||'').trim()

   if(
    selectedViews.length&&
    !selectedViews.includes(roomView)
   ){
    return false
   }

   const hasBreakfast=
    room?.breakfastIncluded!==false

   if(
    hasBreakfast&&
    !withBreakfast
   ){
    return false
   }

   if(
    !hasBreakfast&&
    !withoutBreakfast
   ){
    return false
   }

   if(
    filters.availableOnly===true&&
    !isHotelRoomAvailable(room)
   ){
    return false
   }

   if(
    filters.extraBedOnly===true&&
    Number(room?.extraBed||0)<=0
   ){
    return false
   }

   return true
  })

 const list=[...filtered]

 switch(activeHotelSort.value){

  case'ارزان‌ترین':
   list.sort((a,b)=>{
    const aPrice=getHotelRoomFilterPrice(a)
    const bPrice=getHotelRoomFilterPrice(b)

    if(aPrice<=0&&bPrice<=0)return 0
    if(aPrice<=0)return 1
    if(bPrice<=0)return-1

    return aPrice-bPrice
   })
   break

  case'گران‌ترین':
   list.sort((a,b)=>{
    const aPrice=getHotelRoomFilterPrice(a)
    const bPrice=getHotelRoomFilterPrice(b)

    if(aPrice<=0&&bPrice<=0)return 0
    if(aPrice<=0)return 1
    if(bPrice<=0)return-1

    return bPrice-aPrice
   })
   break

  case'ظرفیت کمتر':
   list.sort(
    (a,b)=>
     Number(a?.capacity||0)-
     Number(b?.capacity||0)
   )
   break

  case'ظرفیت بیشتر':
   list.sort(
    (a,b)=>
     Number(b?.capacity||0)-
     Number(a?.capacity||0)
   )
   break
 }

 return list

})



function getRoomNightCount(room){
  return getRoomPriceDetails(room)
    .length
}

function formatPrice(value){
  return Number(value||0)
    .toLocaleString('fa-IR')
}
function getRoomAvailableCount(
 room
){

 if(
  String(
   room?.provider||
   ''
  ).toUpperCase()==='SNAPPTRIP'
 ){

  return Math.max(
   0,
   Number(
    room?.availableCount||
    0
   )
  )

 }


 /*
  * AHUAN
  */
 const details=
  getRoomPriceDetails(
   room
  )


 if(details.length){

  return Math.max(
   0,
   Math.min(
    ...details.map(
     item=>
      Math.max(
       0,
       Number(
        item?.loadNo||
        0
       )-
       Number(
        item?.bookNo||
        0
       )
      )
    )
   )
  )

 }


 const price=
  room?.hotelRoomPrices?.[0]


 if(price){

  return Math.max(
   0,
   Number(
    price?.loadNo||
    0
   )-
   Number(
    price?.bookNo||
    0
   )
  )

 }


 return 0

}
function getSelectedRoomCount(room){

  return selectedRoomCounts.value[room.id] || 1

}


function increaseRoom(room){

  const current=
    getSelectedRoomCount(room)

  const available=
    getRoomAvailableCount(room)


  if(current < available){

    selectedRoomCounts.value={
      ...selectedRoomCounts.value,
      [room.id]:current+1
    }

  }

}


function decreaseRoom(room){

  const current=
    getSelectedRoomCount(room)


  if(current>1){

    selectedRoomCounts.value={
      ...selectedRoomCounts.value,
      [room.id]:current-1
    }

  }

}
watch(
  [
    () => galleryImages.value.length,
    () => currentStep.value
  ],
  ([imagesLength]) => {

    if(
      imagesLength <= 0
    ){
      hotelGalleryIndex.value = 0
      stopHotelGalleryAutoplay()
      return
    }

    if(
      hotelGalleryIndex.value >= imagesLength
    ){
      hotelGalleryIndex.value = 0
    }

    if(
      imagesLength > 1 &&
      currentStep.value === 0
    ){

      startHotelGalleryAutoplay()

    }
    else{

      stopHotelGalleryAutoplay()

    }

  }
)
</script>


<style>
.hotel-description-clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

/*
|--------------------------------------------------------------------------
| Hotel Gallery Image Transition
|--------------------------------------------------------------------------
*/

.hotel-gallery-image-enter-active,
.hotel-gallery-image-leave-active{
 transition:
  opacity .65s ease,
  transform .8s cubic-bezier(.22,1,.36,1),
  filter .55s ease;
}


/*
|--------------------------------------------------------------------------
| New Image
|--------------------------------------------------------------------------
*/

.hotel-gallery-image-enter-from{
 opacity:0;
 transform:scale(1.04);
 filter:blur(3px);
}

.hotel-gallery-image-enter-to{
 opacity:1;
 transform:scale(1);
 filter:blur(0);
}


/*
|--------------------------------------------------------------------------
| Old Image
|--------------------------------------------------------------------------
*/

.hotel-gallery-image-leave-from{
 opacity:1;
 transform:scale(1);
 filter:blur(0);
}

.hotel-gallery-image-leave-to{
 opacity:0;
 transform:scale(.985);
 filter:blur(2px);
}


/*
|--------------------------------------------------------------------------
| Reduced Motion
|--------------------------------------------------------------------------
*/

@media (prefers-reduced-motion:reduce){

 .hotel-gallery-image-enter-active,
 .hotel-gallery-image-leave-active{
  transition:opacity .2s ease;
 }

 .hotel-gallery-image-enter-from,
 .hotel-gallery-image-enter-to,
 .hotel-gallery-image-leave-from,
 .hotel-gallery-image-leave-to{
  transform:none;
  filter:none;
 }

}
.page,
.page * {
  font-size: 13px !important;
  font-family: pelak, sans-serif !important;
}
</style>