<template>

<section
  class="rounded-[24px]"
  :class="
    selectedView
      ? 'bg-transparent p-0'
      : 'bg-[var(--color-gray-100)] px-5 py-7 md:px-8 md:py-10'
  "
  dir="rtl"
>

  <!-- ========================= -->
  <!-- Header -->
  <!-- ========================= -->

  <div v-if="selectedView">

    <h2
      class="mb-5 text-[18px] font-black text-[var(--color-gray-800)]"
    >
      اتاق انتخاب شده
      <template v-if="selectedHotelName">
        از هتل {{ selectedHotelName }}
      </template>
      <template v-if="selectedHotelCityName">
        شهر {{ selectedHotelCityName }}
      </template>
    </h2>

  </div>


  <template v-else>

    <div>

      <h2
        class="text-[18px]! font-black text-[var(--color-gray-800)]"
      >
        اتاق‌های هتل {{hotel.name}}
      </h2>

      <p
        class="mt-2 text-[11px] text-[var(--color-gray-400)]"
      >
        اطلاعات اتاق‌های این مجموعه
      </p>

    </div>


    <h3
      class="mt-8 mb-5 text-[17px] font-black text-[var(--color-gray-800)]"
    >
      اتاق‌ها
    </h3>

  </template>

  <!-- Loading -->
  <template v-if="roomsLoading">
    <transition name="fade" appear>
      <div
        class="fixed inset-0 z-[999] flex items-center justify-center bg-slate-900/10 backdrop-blur-[3px] transition-all duration-300"
      >
        <div
          class="bg-white/95 p-8 rounded-3xl shadow-2xl border border-[var(--color-gray-100)] flex flex-col items-center text-center max-w-sm mx-4"
        >
          <div
            class="animate-spin rounded-full h-14 w-14 border-4 border-[var(--color-primary-light)] bg-[var(--color-primary)] mb-4"
          ></div>

          <h4 class="font-bold text-[var(--color-gray-800)] text-base">
            در حال دریافت اتاق‌ها...
          </h4>

          <p class="text-xs text-[var(--color-gray-500)] mt-2 leading-relaxed">
            اطلاعات و قیمت اتاق‌ها در حال بارگذاری است.
          </p>
        </div>
      </div>
    </transition>
  </template>

  <!-- Error -->
  <div
    v-else-if="roomsError"
    class="min-h-[160px] rounded-2xl bg-white flex items-center justify-center"
  >
    <p class="text-[12px] text-[var(--color-red-500)]">
      {{roomsError}}
    </p>
  </div>

  <!-- Empty -->
  <div
    v-else-if="!hotelRooms.length"
    class="min-h-[180px] rounded-2xl bg-white flex flex-col items-center justify-center"
  >
    <i class="bi bi-door-closed text-[30px] text-[var(--color-gray-300)]"></i>

    <p class="mt-3 text-[13px] font-bold text-[var(--color-gray-600)]">
      اتاقی پیدا نشد
    </p>
  </div>

 
  <!-- Rooms List -->
<div
  v-else
  class="space-y-4"
>
  <article
    v-for="room in hotelRooms"
    :key="room.id"
    class="overflow-hidden rounded-2xl border border-[var(--color-gray-200)] bg-white shadow-sm"
  >
    <!-- بخش بالای کارت -->
    <!-- بخش بالای کارت -->
<div class="p-5 md:p-6">

  <!-- ========================= -->
  <!-- اطلاعات اصلی اتاق -->
  <!-- ========================= -->
  <div class="min-w-0">

    <!-- عنوان اتاق + جزئیات -->
    <div
      class="flex items-start justify-between gap-3"
    >

      <!-- عنوان -->
      <h4
        class="
          min-w-0
          flex-1
          text-[15px]!
          font-black
          leading-6
          text-[var(--color-gray-800)]
          break-words
        "
      >
        {{ getRoomTitle(room) }}
      </h4>


      <!-- جزئیات اتاق -->
      <UiBaseButton
        label="جزئیات اتاق و قوانین"
        variant="soft"
        color="primary"
        icon='<i class="bi bi-chevron-left"></i>'
        class="
          shrink-0
          !bg-transparent
          !border-0
          !shadow-none
          !rounded-none
          !px-0
          !py-0
          text-[11px]
          font-medium
          whitespace-nowrap
        "
        @click="openRoomModal(room, $event)"
      />

    </div>


    <!-- اطلاعات اتاق در موبایل: سه مورد + کرکره -->
    <div v-if="!selectedView" class="mt-3 md:hidden">
      <div class="flex flex-wrap items-center gap-1.5">
        <UiBaseLabel
          v-for="item in getRoomInfoLabels(room).slice(0, 3)"
          :key="item.key"
          :text="item.text"
          :color="item.color"
          :icon="item.icon"
          style="zoom:0.78"
        />
      </div>

      <template v-if="getRoomInfoLabels(room).length > 3">
        <div
          class="grid transition-[grid-template-rows] duration-300 ease-in-out"
          :class="expandedRoomInfo[room.id] ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
          :aria-hidden="!expandedRoomInfo[room.id]"
        >
          <div class="min-h-0 overflow-hidden">
            <div class="flex flex-wrap items-center gap-1.5 pt-2">
              <UiBaseLabel
                v-for="item in getRoomInfoLabels(room).slice(3)"
                :key="item.key"
                :text="item.text"
                :color="item.color"
                :icon="item.icon"
                style="zoom:0.78"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          class="mt-1 flex min-h-8 w-full items-center justify-center gap-1 text-[10px] font-medium text-[var(--color-primary)]"
          :aria-expanded="!!expandedRoomInfo[room.id]"
          @click.stop="expandedRoomInfo[room.id] = !expandedRoomInfo[room.id]"
        >
          {{ expandedRoomInfo[room.id] ? 'نمایش کمتر' : 'مشاهده بیشتر' }}
          <i
            class="bi bi-chevron-down transition-transform duration-300"
            :class="{ 'rotate-180': expandedRoomInfo[room.id] }"
          ></i>
        </button>
      </template>
    </div>

    <div :class="selectedView ? '' : 'hidden md:block'">
    <!-- ========================= -->
    <!-- ظرفیت و امکانات -->
    <!-- ========================= -->
    <div
      class="mt-3 flex flex-wrap items-center gap-2"
    >

      <!-- ظرفیت -->
      <UiBaseLabel
        v-if="room.capacity"
        :text="`${room.capacity} نفر`"
        color="var(--color-primary)"
        icon='<i class="bi bi-person-fill"></i>'
        style="zoom:0.78"
      />


      <!-- تخت اضافه -->
      <UiBaseLabel
        v-if="
          hasRoomCapacity(room) &&
          Number(room.extraBed || 0) > 0
        "
        :text="
          `${room.extraBed} ${
            room.extraBedService ||
            'تخت اضافه'
          }`
        "
        color="var(--color-primary)"
        icon='<i class="bi bi-plus-circle"></i>'
        style="zoom:0.78"
      />


      <!-- بدون تخت -->
      <UiBaseLabel
        v-if="
          hasRoomCapacity(room) &&
          Number(room.noBed || 0) > 0
        "
        :text="`${room.noBed} نفر بدون تخت`"
        color="var(--color-secondary)"
        icon='<i class="bi bi-person"></i>'
        style="zoom:0.78"
      />


      <!-- صبحانه -->
      <UiBaseLabel
        :text="
          room.breakfastIncluded === false
            ? 'بدون صبحانه'
            : 'اقامت + صبحانه'
        "
        color="var(--color-primary-dark)"
        icon='<i class="bi bi-cup-hot"></i>'
        style="zoom:0.78"
      />


      <!-- تخت دبل -->
      <UiBaseLabel
        v-if="room.doubleBedCount"
        :text="`${room.doubleBedCount} تخت دبل`"
        color="var(--color-gray-600)"
        icon='<i class="bi bi-person"></i>'
        style="zoom:0.78"
      />


      <!-- تخت سینگل -->
      <UiBaseLabel
        v-if="room.singleBedCount"
        :text="`${room.singleBedCount} تخت سینگل`"
        color="var(--color-gray-600)"
        icon='<i class="bi bi-person"></i>'
        style="zoom:0.78"
      />


      <!-- کاناپه تختخواب شو -->
      <UiBaseLabel
        v-if="
          hasRoomCapacity(room) &&
          Number(room.sofaBedCount || 0) > 0
        "
        :text="
          `${room.sofaBedCount}
          کاناپه تختخواب‌شو`
        "
        color="var(--color-gray-600)"
        icon='<i class="bi bi-house-door"></i>'
        style="zoom:0.78"
      />

    </div>


    <!-- ========================= -->
    <!-- نام / نمای اتاق -->
    <!-- ========================= -->
    <!-- نام / نمای اتاق -->
<div
  v-if="room.name || room.roomView"
  class="mt-3 flex flex-wrap items-center gap-2"
>
  <UiBaseLabel
    v-if="room.name"
    :text="room.name"
    color="var(--color-gray-700)"
    icon='<i class="bi bi-door-open"></i>'
    style="zoom:0.78"
  />

  <UiBaseLabel
    v-if="room.roomView"
    :text="`نمای ${room.roomView}`"
    color="var(--color-gray-700)"
    icon='<i class="bi bi-eye"></i>'
    style="zoom:0.78"
  />
</div>

    </div>

<!-- ====================== -->
<!-- امکانات اتاق SnappTrip -->
<!-- ====================== -->


    <!-- توضیحات -->
    <p
      v-if="room.description"
      class="
        mt-4
        text-[11px]!
        leading-6
        text-[var(--color-gray-500)]
      "
    >
      {{ room.description }}
    </p>

  </div>


<!-- گالری اتاق -->
<div
  v-if="
    !selectedView &&
    isAhuanRoomMedia(room) &&
    (
      getRoomVideoUrl(room) ||
      getRoomGalleryImages(room).length
    )
  "
  class="
    mt-5
    flex
    flex-col
    gap-2
    overflow-hidden
    rounded-2xl

    md:grid
    md:h-[360px]
    lg:h-[400px]
  "
  :class="
    getRoomGalleryImages(room).length
      ? 'md:grid-cols-[minmax(0,4fr)_minmax(0,1fr)]'
      : 'md:grid-cols-1'
  "
>

  <!-- ========================= -->
  <!-- فیلم یا تصویر جایگزین -->
  <!-- ========================= -->

  <div
    class="
      relative
      aspect-video
      w-full
      min-h-0
      min-w-0
      overflow-hidden
      rounded-xl
      bg-[var(--color-gray-100)]

      md:aspect-auto
      md:h-full
    "
  >

    <video
      v-if="
        getRoomVideoUrl(room) &&
        failedRoomVideos[room.id] !== getRoomVideoUrl(room)
      "
      :key="getRoomVideoUrl(room)"
      :src="getRoomVideoUrl(room)"
      :poster="getRoomVideoPoster(room) || undefined"
      @loadeddata="videoReady = true"
    
      class="
        h-full
        w-full
        bg-black
      "
      :class="
        getRoomVideoPoster(room) && startedRoomVideos[room.id] !== getRoomVideoUrl(room)
          ? 'object-cover'
          : 'object-fill md:object-contain'
      "
      controls
      playsinline
      preload="none"
      @click.stop
      @play="
        startedRoomVideos[room.id] = getRoomVideoUrl(room);
        playingRoomVideos[room.id] = getRoomVideoUrl(room)
      "
      @pause="playingRoomVideos[room.id] = ''"
      @ended="playingRoomVideos[room.id] = ''"
      @error="
        failedRoomVideos[room.id] = getRoomVideoUrl(room)
      "
    ></video>


    <!-- تصویر جایگزین در صورت نبود فیلم -->

    <template v-else-if="getRoomGalleryImages(room).length">

      <img
        :src="getRoomGalleryImages(room)[0]"
        :alt="getRoomTitle(room)"
        class="absolute inset-0 h-full w-full object-cover"
        loading="lazy"
      >

    </template>


    <div
      v-else
      class="
        flex
        h-full
        items-center
        justify-center
        text-xs
        text-[var(--color-gray-500)]
      "
    >
      فیلم در دسترس نیست
    </div>

    <!-- پخش مستقیم فیلم؛ بدون باز شدن مدال -->
   <!-- پخش مستقیم فیلم؛ فقط در دسکتاپ -->
<button
  v-if="getRoomVideoUrl(room) && failedRoomVideos[room.id] !== getRoomVideoUrl(room) && playingRoomVideos[room.id] !== getRoomVideoUrl(room)"
  type="button"
  aria-label="پخش فیلم اتاق"
  class="absolute left-1/2 top-1/2 z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 md:flex md:h-14 md:w-14"
  @click.stop="playRoomVideo($event)"
>
  <i class="bi bi-play-fill text-[26px]"></i>
</button>

  </div>


  <!-- ========================= -->
  <!-- تصاویر دسکتاپ -->
  <!-- ========================= -->

  <div
    v-if="getRoomGalleryImages(room).length"
    class="
      hidden
      min-h-0
      min-w-0
      gap-2

      md:grid
    "
    :style="{
      gridTemplateRows: `
        repeat(
          ${Math.min(3, getRoomGalleryImages(room).length)},
          minmax(0, 1fr)
        )
      `
    }"
  >

    <button
      v-for="(image, index) in getRoomGalleryImages(room).slice(0, 3)"
      :key="`${image}-${index}`"
      type="button"
      class="
        group
        relative
        min-h-0
        overflow-hidden
        rounded-lg
        bg-[var(--color-gray-100)]
      "
      :aria-label="`مشاهده تصویر ${index + 1} اتاق`"
      @click.stop="openRoomGallery(room, index, $event)"
    >

      <img
        :src="image"
        :alt="`${getRoomTitle(room)} - ${index + 1}`"
        class="
          h-full
          w-full
          object-cover
          transition-transform
          duration-300
          group-hover:scale-105
        "
        loading="lazy"
      >


      <!-- تعداد تصاویر باقی‌مانده -->

      <div
        v-if="
          index === 2 &&
          getRoomGalleryImages(room).length > 3
        "
        class="
          absolute
          inset-0
          flex
          flex-col
          items-center
          justify-center
          bg-black/55
          text-white
        "
      >

        <span
          dir="ltr"
          class="text-[18px] font-black"
        >
          +{{ getRoomGalleryImages(room).length - 3 }}
        </span>

        <span class="text-[10px]">
          تصاویر بیشتر
        </span>

      </div>

    </button>

  </div>


  <!-- ========================= -->
  <!-- تصاویر موبایل -->
  <!-- ========================= -->

  <div
    v-if="getRoomGalleryImages(room).length"
    class="
      flex
      w-full
      min-w-0
      gap-1.5
      overflow-x-auto
      pb-1
      snap-x
      snap-mandatory
      [scrollbar-width:none]
      [&::-webkit-scrollbar]:hidden

      md:hidden
    "
  >

    <button
      v-for="(image, index) in getRoomGalleryImages(room)"
      :key="`${image}-${index}`"
      type="button"
      class="
        relative
        h-[56px]
        min-w-[48px]
        grow
        basis-[calc((100%_-_24px)/5)]
        shrink-0
        snap-start
        overflow-hidden
        rounded-lg
        bg-[var(--color-gray-100)]

        sm:h-[72px]
      "
      :aria-label="`مشاهده تصویر ${index + 1} اتاق`"
      @click.stop="openRoomGallery(room, index, $event)"
    >

      <img
        :src="image"
        :alt="`${getRoomTitle(room)} - ${index + 1}`"
        class="
          h-full
          w-full
          object-cover
        "
        loading="lazy"
      >

    </button>

  </div>

</div>

</div>


    <!-- پایین کارت -->
    <!-- ========================= -->
<!-- پایین کارت -->
<!-- ========================= -->
<!-- ========================= -->
<!-- حالت اتاق انتخاب‌شده -->
<!-- ========================= -->

<!-- ========================= -->
<!-- خلاصه اتاق انتخاب شده -->
<!-- ========================= -->

<div
 v-if="selectedView"
 class="border-t border-[var(--color-gray-100)] bg-gradient-to-b from-white to-[var(--color-gray-100)] px-5 py-5 md:px-6"
>

 <!-- اطلاعات اصلی -->
 <div
  class="grid grid-cols-2 gap-3 md:grid-cols-4"
 >

  <!-- تعداد اتاق -->
  <div
   class="rounded-2xl border border-[var(--color-gray-100)] bg-white p-4"
  >
   <div
    class="mb-2 flex items-center gap-2 text-[var(--color-gray-400)]"
   >
    <i class="bi bi-door-open text-[15px]"></i>

    <span class="text-[10px]">
     تعداد اتاق
    </span>
   </div>

   <p
    class="text-[13px] font-black text-[var(--color-gray-800)]"
   >
    {{Number(room.count||1)}}
    اتاق
   </p>
  </div>


  <!-- تعداد شب -->
  <div
   class="rounded-2xl border border-[var(--color-gray-100)] bg-white p-4"
  >
   <div
    class="mb-2 flex items-center gap-2 text-[var(--color-gray-400)]"
   >
    <i class="bi bi-moon-stars text-[15px]"></i>

    <span class="text-[10px]">
     مدت اقامت
    </span>
   </div>

   <p
    class="text-[13px] font-black text-[var(--color-gray-800)]"
   >
    {{getRoomNightCount(room)}}
    شب
   </p>
  </div>


  <!-- ظرفیت -->
  <div
   class="rounded-2xl border border-[var(--color-gray-100)] bg-white p-4"
  >
   <div
    class="mb-2 flex items-center gap-2 text-[var(--color-gray-400)]"
   >
    <i class="bi bi-people text-[15px]"></i>

    <span class="text-[10px]">
     ظرفیت اتاق
    </span>
   </div>

   <UiBaseLabel
    :text="`${Number(room.capacity||0)} نفر`"
    color="var(--color-primary)"
    icon='<i class="bi bi-people"></i>'
   style="zoom:0.78"
   />
  </div>


  <!-- نوع اقامت -->
  <div
   class="rounded-2xl border border-[var(--color-gray-100)] bg-white p-4"
  >
   <div
    class="mb-2 flex items-center gap-2 text-[var(--color-gray-400)]"
   >
    <i class="bi bi-cup-hot text-[15px]"></i>

    <span class="text-[10px]">
     نوع اقامت
    </span>
   </div>

   <UiBaseLabel
    :text="room.breakfastIncluded === false ? 'بدون صبحانه' : 'با صبحانه'"
    color="var(--color-primary-dark)"
    icon='<i class="bi bi-cup-hot"></i>'
   style="zoom:0.78"
   />
  </div>

 </div>


 <!-- سرویس‌های اضافه -->
 <div
  v-if="
   Number(room.extraBedCount||0)>0 ||
   Number(room.noBedCount||0)>0
  "
  class="mt-4 flex flex-wrap gap-2"
 >

 <UiBaseLabel
 v-if="Number(room.extraBedCount||0)>0"
 :text="`${room.extraBedCount} ${room.extraBedService || 'تخت اضافه'}`"
 color="var(--color-primary)"
 icon='<i class="bi bi-plus-circle"></i>'
 style="zoom:0.78"
/>


  <UiBaseLabel
   v-if="Number(room.noBedCount||0)>0"
   :text="`${room.noBedCount} نفر بدون تخت`"
   color="var(--color-secondary)"
   icon='<i class="bi bi-person"></i>'
  style="zoom:0.78"
  />

 </div>


 <!-- تاریخ اقامت -->
 <div
  v-if="checkIn&&checkOut"
  class="mt-4 flex flex-col gap-3 rounded-2xl border border-[var(--color-gray-100)] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
 >

  <div class="flex items-center gap-3">

   <div
    class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-gray-100)] text-[var(--color-gray-500)]"
   >
    <i class="bi bi-calendar-check"></i>
   </div>

   <div>

    <p class="text-[10px] text-[var(--color-gray-400)]">
     تاریخ ورود
    </p>

    <p
     class="mt-1 text-[12px] font-bold text-[var(--color-gray-700)]"
     dir="ltr"
    >
     {{formatJalaliDate(checkIn)}}
    </p>

   </div>

  </div>


  <div
   class="hidden h-px flex-1 bg-[var(--color-gray-100)] sm:block"
  ></div>


  <div class="flex items-center gap-3">

   <div
    class="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-gray-100)] text-[var(--color-gray-500)]"
   >
    <i class="bi bi-calendar-x"></i>
   </div>

   <div>

    <p class="text-[10px] text-[var(--color-gray-400)]">
     تاریخ خروج
    </p>

    <p
     class="mt-1 text-[12px] font-bold text-[var(--color-gray-700)]"
     dir="ltr"
    >
     {{formatJalaliDate(checkOut)}}
    </p>

   </div>

  </div>

 </div>


 <!-- مبلغ نهایی -->
 <div
  class="mt-4 flex flex-col items-center gap-4 rounded-2xl bg-[var(--color-primary-light)] p-4 text-center sm:flex-row sm:items-center sm:justify-between sm:text-right"
 >

  <div>

   <p
    class="text-[11px] font-bold text-[var(--color-gray-500)]"
   >
    {{ getSelectedRoomFinalPriceTitle(room) }}
   </p>

  </div>


  <div
   class="flex items-end justify-center gap-1 sm:justify-start"
   dir="rtl"
  >

   <span
    class="text-[28px]! md:text-[22px]! font-black text-[var(--color-primary-dark)]"
   >
    {{formatPrice(room.price)}}
   </span>

   <span
    class="pb-1 text-[10px]! font-bold text-[var(--color-gray-500)]"
   >
    ریال
   </span>

  </div>

 </div>

</div>
<div
v-else
 class="border-t border-[var(--color-gray-200)] px-5 py-5 md:px-6"
>
 <div
  class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
 >

  <!-- ========================= -->
  <!-- سمت راست: تعداد و سرویس‌ها -->
  <!-- ========================= -->

  <div class="flex flex-col gap-4">

   <!-- ========================= -->
   <!-- تعداد اتاق -->
   <!-- ========================= -->

   <div class="flex items-center gap-4">

    <div class="min-w-[140px]">

     <span
      class="text-[11px] font-bold text-[var(--color-gray-700)]"
     >
      تعداد اتاق
     </span>

     <p
      class="mt-1 text-[10px] text-[var(--color-gray-400)]"
     >
      موجودی:
      {{getRoomAvailableCount(room)}}
      اتاق
     </p>

    </div>


        <UiBaseButton
     label="+"
     variant="outline"
     color="primary"
     class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[22px]"
     :disabled="
      getSelectedRoomCount(room)>=getRoomAvailableCount(room)
     "
     @click="increaseRoom(room)"
    />


    <span
     class="min-w-[20px] text-center text-[13px] font-bold"
    >
     {{getSelectedRoomCount(room)}}
    </span>


        <UiBaseButton
     label="−"
     variant="outline"
     color="primary"
     class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[20px]"
     :disabled="
      getSelectedRoomCount(room)<=1
     "
     @click="decreaseRoom(room)"
    />

   </div>


   <!-- ========================= -->
   <!-- سرویس‌های اضافه -->
   <!-- این DIV حتماً flex-col بماند -->
   <!-- ========================= -->

   <div
 v-if="
  hasRoomCapacity(room) &&
  (
   Number(room.extraBed||0)>0 ||
   Number(room.noBed||0)>0
  )
 "
 class="flex flex-col gap-3"
>

    <!-- ========================= -->
    <!-- تخت اضافه -->
    <!-- ========================= -->

    <div
     v-if="Number(room.extraBed||0)>0"
     class="flex items-center gap-4"
    >

     <div class="min-w-[140px]">

      <span
       class="text-[11px] font-bold text-[var(--color-gray-700)]"
      >
       {{room.extraBedService || 'تخت اضافه'}}
      </span>

      <p
       v-if="getExtraBedTotalPrice(room)>0"
       class="mt-1 text-[10px] text-[var(--color-gray-400)]"
      >
       {{formatPrice(getExtraBedTotalPrice(room))}}
       ریال
      </p>

     </div>


          <UiBaseButton
      label="+"
      variant="outline"
      color="primary"
      class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[22px]"
      :disabled="
       getSelectedExtraBedCount(room)>=getExtraBedLimit(room)
      "
      @click="increaseExtraBed(room)"
     />


     <span
      class="min-w-[20px] text-center text-[13px] font-bold"
     >
      {{getSelectedExtraBedCount(room)}}
     </span>


          <UiBaseButton
      label="−"
      variant="outline"
      color="primary"
      class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[20px]"
      :disabled="
       getSelectedExtraBedCount(room)<=0
      "
      @click="decreaseExtraBed(room)"
     />

    </div>


    <!-- ========================= -->
    <!-- بدون تخت -->
    <!-- دقیقاً زیر تخت اضافه -->
    <!-- ========================= -->

    <div
     v-if="Number(room.noBed||0)>0"
     class="flex items-center gap-4"
    >

     <div class="min-w-[140px]">

      <span
       class="text-[11px] font-bold text-[var(--color-gray-700)]"
      >
       {{room.noBedService || 'بدون تخت'}}
      </span>

      <p
       v-if="getNoBedTotalPrice(room)>0"
       class="mt-1 text-[10px] text-[var(--color-gray-400)]"
      >
       {{formatPrice(getNoBedTotalPrice(room))}}
       ریال
      </p>

     </div>


          <UiBaseButton
      label="+"
      variant="outline"
      color="primary"
      class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[22px]"
      :disabled="
       getSelectedNoBedCount(room)>=getNoBedLimit(room)
      "
      @click="increaseNoBed(room)"
     />


     <span
      class="min-w-[20px] text-center text-[13px] font-bold"
     >
      {{getSelectedNoBedCount(room)}}
     </span>


          <UiBaseButton
      label="−"
      variant="outline"
      color="primary"
      class="!h-9 !w-9 !min-w-0 !rounded-lg !p-0 text-[20px]"
      :disabled="
       getSelectedNoBedCount(room)<=0
      "
      @click="decreaseNoBed(room)"
     />

    </div>

   </div>

  </div>


  <!-- ========================= -->
  <!-- سمت چپ: قیمت و رزرو -->
  <!-- ========================= -->

  <div
   class="flex min-w-[210px] flex-col items-stretch gap-3"
  >

   <!-- قیمت نهایی؛ همیشه بالای دکمه رزرو -->
   <div
    v-if="
     getRoomBookingUnitPrice(room)>0 &&
     getRoomAvailableCount(room)>0
    "
    class="text-right"
    dir="rtl"
   >

    <p
     class="text-[11px] font-bold text-[var(--color-gray-700)]"
    >
     قیمت نهایی برای
     {{getRoomNightCount(room)}}
     شب
    </p>

    <div
     class="mt-1 flex items-end justify-center gap-1"
    >
     <span
      class="!text-[26px] !md:text-[19px] font-black text-[var(--color-primary-dark)]"
     >
      {{formatPrice(getRoomFinalPrice(room))}}
     </span>

     <span
      class="pb-[2px] text-[10px] text-[var(--color-gray-600)]"
     >
      ریال
     </span>
    </div>
   </div>

   <!-- قیمت موجود نیست -->
   <div
    v-else-if="
     getRoomAvailableCount(room)>0 &&
     getRoomBookingUnitPrice(room)<=0
    "
    class="rounded-xl bg-[var(--color-gray-100)] px-4 py-3 text-center text-[11px] font-bold text-[var(--color-gray-500)]"
   >
    قیمت موجود نیست
   </div>

   <!-- واچر -->
   <!-- <UiBaseLabel
    v-if="room.onRequest && getRoomAvailableCount(room)>0"
    text="واچر بعد از تایید هتل ارسال می‌شود"
    color="var(--color-red-500)"
    icon='<i class="bi bi-info-circle"></i>'
   style="zoom:0.78"
   /> -->

   <!-- رزرو -->
   <UiBaseButton
    :label="
     getRoomAvailableCount(room)>0
      ?'رزرو اتاق'
      :'تکمیل ظرفیت'
    "
    variant="filled"
    color="primary"
    class="w-full !rounded-3xl !px-6 h-12 text-sm font-bold"
    :disabled="getRoomAvailableCount(room)===0"
    @click="reserveRoom(room)"
   />

  </div>

 </div>
</div>
  </article>
</div>
</section>


</template>

<script setup>

import {ref,computed} from 'vue'
import { useHotelStore } from '~/stores/hotels'
import moment from 'moment-jalaali'
const hotelStore = useHotelStore()

const props=defineProps({
selectedView:{
 type:Boolean,
 default:false
},
 hotel:{
  type:Object,
  default:null
 },

 rooms:{
  type:Array,
  default:()=>[]
 },

 roomsLoading:{
  type:Boolean,
  default:false
 },

 roomsError:{
  type:String,
  default:''
 },

 checkIn:{
  type:String,
  default:''
 },

 checkOut:{
  type:String,
  default:''
 }

})

const selectedHotelName=
 computed(()=>
  String(
   props.hotel?.name||
   props.hotel?.hotelName||
   ''
  ).trim()
 )

const selectedHotelCityName=
 computed(()=>
  String(
   props.hotel?.cityName||
   props.hotel?.city?.title||
   props.hotel?.city?.name||
   ''
  ).trim()
 )

const hotelRooms = computed(()=>props.rooms)
const emit=defineEmits([
 'openRoomModal',
 'reserve'
])


const selectedRoomCounts=ref({})
const selectedExtraBedCounts=ref({})
const selectedNoBedCounts=ref({})
const roomSlideIndexes=ref({})

// وضعیت نمایش امکانات هر اتاق در موبایل
const expandedRoomInfo = ref({})

function getRoomInfoLabels(room) {
  const labels = []
  const add = (key, text, color, icon) => labels.push({ key, text, color, icon })
  const hasCapacity = hasRoomCapacity(room)

  if (room.capacity) {
    add('capacity', `${room.capacity} نفر`, 'var(--color-primary)', '<i class="bi bi-person-fill"></i>')
  }
  if (hasCapacity && Number(room.extraBed || 0) > 0) {
    add('extraBed', `${room.extraBed} ${room.extraBedService || 'تخت اضافه'}`, 'var(--color-primary)', '<i class="bi bi-plus-circle"></i>')
  }
  if (hasCapacity && Number(room.noBed || 0) > 0) {
    add('noBed', `${room.noBed} نفر بدون تخت`, 'var(--color-secondary)', '<i class="bi bi-person"></i>')
  }
  add('breakfast', room.breakfastIncluded === false ? 'بدون صبحانه' : 'اقامت + صبحانه', 'var(--color-primary-dark)', '<i class="bi bi-cup-hot"></i>')
  if (room.doubleBedCount) {
    add('doubleBed', `${room.doubleBedCount} تخت دبل`, 'var(--color-gray-600)', '<i class="bi bi-person"></i>')
  }
  if (room.singleBedCount) {
    add('singleBed', `${room.singleBedCount} تخت سینگل`, 'var(--color-gray-600)', '<i class="bi bi-person"></i>')
  }
  if (hasCapacity && Number(room.sofaBedCount || 0) > 0) {
    add('sofaBed', `${room.sofaBedCount} کاناپه تختخواب‌شو`, 'var(--color-gray-600)', '<i class="bi bi-house-door"></i>')
  }
  if (room.name) {
    add('name', room.name, 'var(--color-gray-700)', '<i class="bi bi-door-open"></i>')
  }
  if (room.roomView) {
    add('view', `نمای ${room.roomView}`, 'var(--color-gray-700)', '<i class="bi bi-eye"></i>')
  }
  return labels
}



const HOTEL_IMAGE_BASE=
'https://panel.ahuan.ir/uploads'



function getHotelImageUrl(image){

 if(!image)
  return ''

 return `${HOTEL_IMAGE_BASE}/${image}`

}
function hasRoomCapacity(room){

 return getRoomAvailableCount(room)>0

}
function getSelectedNoBedCount(room){

 return Number(
  selectedNoBedCounts.value[room.id]||0
 )

}


function getNoBedLimit(room) {
  const extraBedCount =
    getSelectedExtraBedCount(room)

  const remainingCapacity =
    Math.max(
      0,
      getAdditionalCapacityLimit(room) -
      extraBedCount
    )

  return Math.min(
    getNoBedAbsoluteLimit(room),
    remainingCapacity
  )
}

function formatJalaliDate(value){

  if(!value)
    return '-'

  const raw=
    String(value)
      .trim()
      .split('T')[0]
      .replaceAll('/','-')

  const parts=
    raw.split('-')

  if(parts.length!==3)
    return raw

  const year=
    Number(parts[0])

  // اگر تاریخ از قبل شمسی بود
  if(year<1700){
    return raw.replaceAll('-','/')
  }

  const date=
    moment(
      raw,
      'YYYY-MM-DD',
      true
    )

  if(!date.isValid())
    return raw

  return date.format(
    'jYYYY/jMM/jDD'
  )
}
function getNoBedTotalPrice(room){

 const details=
  getRoomPriceDetails(room)

 if(!details.length)
  return 0

 return details.reduce(
  (sum,item)=>
   sum+
   Number(item?.noBed||0),
  0
 )

}


function increaseNoBed(room){

 const current=
  getSelectedNoBedCount(room)

 const max=
  getNoBedLimit(room)

 if(current>=max)
  return

 selectedNoBedCounts.value={
  ...selectedNoBedCounts.value,
  [room.id]:current+1
 }

}


function decreaseNoBed(room){

 const current=
  getSelectedNoBedCount(room)

 if(current<=0)
  return

 selectedNoBedCounts.value={
  ...selectedNoBedCounts.value,
  [room.id]:current-1
 }

}

function getRoomSlideIndex(room){

 return Number(
   roomSlideIndexes.value[room.id]||0
 )

}



function setRoomSlide(room,index){

 const images=
   room.hotelRoomImages||[]


 if(!images.length)
   return


 let newIndex=index


 if(newIndex<0)
  newIndex=images.length-1


 if(newIndex>=images.length)
  newIndex=0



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



function decreaseRoom(room) {

  const current =
    getSelectedRoomCount(room)

  if (current <= 1)
    return

  const newCount =
    current - 1

  // =====================
  // تعداد جدید اتاق
  // =====================

  selectedRoomCounts.value = {
    ...selectedRoomCounts.value,
    [room.id]: newCount
  }


  // =====================
  // ظرفیت اضافه مجاز جدید
  // =====================

  const capacity =
    Math.max(
      0,
      Number(room?.capacity || 0)
    )

  const maxCapacity =
    Math.max(
      capacity,
      Number(
        room?.maxCapacity ||
        capacity
      )
    )

  const additionalPerRoom =
    Math.max(
      0,
      maxCapacity - capacity
    )

  const totalAdditionalLimit =
    additionalPerRoom * newCount


  // =====================
  // مقادیر فعلی
  // =====================

  let extraBedCount =
    getSelectedExtraBedCount(room)

  let noBedCount =
    getSelectedNoBedCount(room)


  // =====================
  // سقف خود سرویس‌ها
  // =====================

  const maxExtraBed =
    Math.max(
      0,
      Number(room?.extraBed || 0)
    ) * newCount

  const maxNoBed =
    Math.max(
      0,
      Number(room?.noBed || 0)
    ) * newCount


  extraBedCount =
    Math.min(
      extraBedCount,
      maxExtraBed
    )

  noBedCount =
    Math.min(
      noBedCount,
      maxNoBed
    )


  // =====================
  // کنترل مجموع ظرفیت
  // =====================

  const totalSelected =
    extraBedCount +
    noBedCount

  if (
    totalSelected >
    totalAdditionalLimit
  ) {

    if (totalSelected > 0) {

      const extraRatio =
        extraBedCount /
        totalSelected

      extraBedCount =
        Math.min(
          extraBedCount,
          Math.floor(
            totalAdditionalLimit *
            extraRatio
          )
        )

      noBedCount =
        Math.min(
          noBedCount,
          totalAdditionalLimit -
          extraBedCount
        )

    }

  }


  // =====================
  // ذخیره تعداد جدید
  // =====================

  selectedExtraBedCounts.value = {
    ...selectedExtraBedCounts.value,
    [room.id]: extraBedCount
  }

  selectedNoBedCounts.value = {
    ...selectedNoBedCounts.value,
    [room.id]: noBedCount
  }

}

function getSelectedExtraBedCount(room){

 return Number(
  selectedExtraBedCounts.value[room.id]||0
 )

}


function getExtraBedLimit(room) {
  const noBedCount =
    getSelectedNoBedCount(room)

  const remainingCapacity =
    Math.max(
      0,
      getAdditionalCapacityLimit(room) -
      noBedCount
    )

  return Math.min(
    getExtraBedAbsoluteLimit(room),
    remainingCapacity
  )
}


function getExtraBedTotalPrice(room){

 const provider=
  String(
   room?.provider||
   ''
  )
   .trim()
   .toUpperCase()

 if(
  provider==='SNAPPTRIP'
 ){

  const price=
   Number(
    room?.extraBedPrice||
    0
   )

  return(
   Number.isFinite(price)&&
   price>0
  )
   ?price
   :0

 }

 const details=
  getRoomPriceDetails(room)

 if(!details.length)
  return 0

 return details.reduce(
  (sum,item)=>
   sum+
   Number(item?.extBed||0),
  0
 )

}


function increaseExtraBed(room){

 const current=
  getSelectedExtraBedCount(room)

 const max=
  getExtraBedLimit(room)

 if(current>=max)
  return

 selectedExtraBedCounts.value={
  ...selectedExtraBedCounts.value,
  [room.id]:current+1
 }

}


function decreaseExtraBed(room){

 const current=
  getSelectedExtraBedCount(room)

 if(current<=0)
  return

 selectedExtraBedCounts.value={
  ...selectedExtraBedCounts.value,
  [room.id]:current-1
 }

}


/*
|--------------------------------------------------------------------------
| Booking Unit Price
|--------------------------------------------------------------------------
|
| SnappTrip:
| original_sell_price is Toman at API boundary.
| Internally we use Rial and original price for display/reserve/payment.
|
|--------------------------------------------------------------------------
*/

function getRoomBookingUnitPrice(room){

 const provider=
  String(
   room?.provider||
   ''
  )
   .trim()
   .toUpperCase()

 if(
  provider==='SNAPPTRIP'
 ){

  /*
   * New normalized mapper
   */
  if(
   String(
    room?.currency||
    ''
   )
    .trim()
    .toUpperCase()==='IRR'
  ){

   const normalized=
    Number(
     room?.originalPrice||
     room?.calculatedPrice||
     room?.priceFrom||
     room?.price||
     0
    )

   return(
    Number.isFinite(normalized)&&
    normalized>0
   )
    ?normalized
    :0
  }


  /*
   * Fallback for old/raw SnappTrip room objects
   */
  const toman=
   Number(
    room?.raw?.pricing?.original_sell_price||
    room?.meta?.pricing?.original_sell_price||
    room?.originalPrice||
    0
   )

  return(
   Number.isFinite(toman)&&
   toman>0
  )
   ?toman*10
   :0

 }


 /*
  * AHUAN and other providers
  */
 const price=
  Number(
   room?.calculatedPrice||
   room?.priceFrom||
   room?.price||
   0
  )

 return(
  Number.isFinite(price)&&
  price>0
 )
  ?price
  :0

}


function getRoomFinalPrice(room){

 const roomCount=
  getSelectedRoomCount(room)

 const basePrice=
  getRoomBookingUnitPrice(room)*
  roomCount


 const extraBedPrice=
  getExtraBedTotalPrice(room)*
  getSelectedExtraBedCount(room)


 const noBedPrice=
  getNoBedTotalPrice(room)*
  getSelectedNoBedCount(room)


 return (
  basePrice+
  extraBedPrice+
  noBedPrice
 )

}

function getRoomAvailableCount(
 room
){

 /*
 |--------------------------------------------------------------------------
 | Direct Availability
 |--------------------------------------------------------------------------
 |
 | SnappTrip:
 | room.availableCount
 | room.loadNo
 |
 | AHUAN جدید هم اگر availableCount داشته باشد
 | از همین مقدار استفاده می‌کند.
 |
 |--------------------------------------------------------------------------
 */

 const directAvailable=
  room?.availableCount??
  room?.loadNo


 if(
  directAvailable!==undefined&&
  directAvailable!==null&&
  directAvailable!==''
 ){

  return Math.max(
   0,
   Number(
    directAvailable
   )||
   0
  )

 }


 /*
 |--------------------------------------------------------------------------
 | AHUAN Old Structure
 |--------------------------------------------------------------------------
 */

 const details=
  getRoomPriceDetails(
   room
  )


 if(
  details.length
 ){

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


 /*
 |--------------------------------------------------------------------------
 | AHUAN Price Fallback
 |--------------------------------------------------------------------------
 */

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



function getRoomPriceDetails(room){

 const price=
  room?.hotelRoomPrices?.[0]

 if(!price)
  return []

 const details=
  Array.isArray(
   price.hotelRoomPriceDetails
  )
   ?price.hotelRoomPriceDetails
   :[]

 const normalizeDate=value=>
  String(value||'')
   .slice(0,10)
   .replaceAll('/','-')

 const start=
  normalizeDate(props.checkIn)

 const end=
  normalizeDate(props.checkOut)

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



function getRoomPriceKey(room){

 if(room?.sgl)
  return 'sgl'

 if(room?.dbl)
  return 'dbl'

 if(room?.trp)
  return 'trp'

 if(room?.quad)
  return 'quad'


 const capacity=
  Number(room?.capacity||0)


 if(capacity===1)
  return 'sgl'

 if(capacity===2)
  return 'dbl'

 if(capacity===3)
  return 'trp'

 if(capacity>=4)
  return 'quad'


 return 'roomPrice'

}



function getRoomTitle(room) {
  const title = String(room?.type || room?.name || 'اتاق').trim()
  const provider = String(room?.provider || props.hotel?.provider || '').trim().toUpperCase()

  if (provider !== 'AHUAN' && (provider || Number(props.hotel?.id) !== 3)) {
    return title
  }

  const buildingPattern = /گل[\s\u200c]*(نشان|افشان)/
  const buildingMatch = [room?.name, room?.roomName, room?.type, room?.roomType]
    .map(value => String(value || '').match(buildingPattern))
    .find(Boolean)

  if (!buildingMatch) return title

  const building = `گل ${buildingMatch[1]}`
  const cleanTitle = title
    .replace(new RegExp(buildingPattern.source, 'g'), '')
    .replace(/^[\s\-–—:،]+|[\s\-–—:،]+$/g, '')
    .trim()

  return cleanTitle ? `${building} - ${cleanTitle}` : building
}

function getSelectedRoomFinalPriceTitle(room) {
  const count = Number(room?.count || 1)
  const nights = Number(room?.nightCount || getRoomNightCount(room))
  const additionalCount = Number(room?.extraBedCount || 0) + Number(room?.noBedCount || 0)

  const additionalText = additionalCount > 0
    ? `با ${additionalCount} نفر اضافه`
    : 'بدون نفر اضافه'

  return `قیمت نهایی برای ${count} اتاق برای ${nights} شب ${additionalText}`
}

function getRoomNightCount(room){

 const details=
  getRoomPriceDetails(room)

 if(details.length)
  return details.length

 if(
  !props.checkIn ||
  !props.checkOut
 )
  return 0

 const start=
  new Date(props.checkIn)

 const end=
  new Date(props.checkOut)

 const nights=
  Math.ceil(
   (end-start)/
   (1000*60*60*24)
  )

 return Math.max(
  0,
  nights
 )
}


function getRoomDailyPrice(room,detail){

 if(!detail)
  return 0

 if(
  detail.roomPrice!==null &&
  detail.roomPrice!==undefined &&
  Number(detail.roomPrice)>0
 ){
  return Number(detail.roomPrice)
 }

 const key=
  getRoomPriceKey(room)

 return Number(
  detail?.[key]||0
 )
}


function getRoomTotalPrice(room){

 const persons=
  Math.max(
   1,
   Number(room?.capacity||1)
  )

 const nights=
  getRoomNightCount(room)

 const details=
  getRoomPriceDetails(room)

 if(details.length){

  const baseTotal=
   details.reduce(
    (sum,item)=>
     sum+
     getRoomDailyPrice(
      room,
      item
     ),
    0
   )

  return baseTotal*persons
 }


 const price=
  room?.hotelRoomPrices?.[0]

 if(!price)
  return 0


 let basePrice=0

 if(
  price.roomPrice!==null &&
  price.roomPrice!==undefined &&
  Number(price.roomPrice)>0
 ){
  basePrice=
   Number(price.roomPrice)
 }
 else{

  const key=
   getRoomPriceKey(room)

  basePrice=
   Number(
    price?.[key]||0
   )
 }


 if(
  !basePrice ||
  !nights
 )
  return 0


 return (
  basePrice*
  nights*
  persons
 )
}




function getBookingNightCount(){

 if(
  !props.checkIn ||
  !props.checkOut
 ){
  return 1
 }


 const start=
  new Date(props.checkIn)

 const end=
  new Date(props.checkOut)


 const nights=
  Math.ceil(
   (end-start)/
   (1000*60*60*24)
  )


 return Math.max(
  1,
  nights
 )
}






function formatPrice(value){

 return Number(value||0)
 .toLocaleString('fa-IR')

}



function reserveRoom(room){

 if(
  !room||
  room.forShow===true||
  getRoomBookingUnitPrice(room)<=0
 ){
  return
 }


 const count=
  getSelectedRoomCount(room)


 // =====================
 // قیمت پایه
 // =====================

 const basePrice=
  getRoomBookingUnitPrice(room)*
  count


 // =====================
 // تخت اضافه
 // =====================

 const extraBedCount=
  getSelectedExtraBedCount(room)

 const extraBedUnitPrice=
  getExtraBedTotalPrice(room)

 const extraBedPrice=
  extraBedUnitPrice*
  extraBedCount


 // =====================
 // بدون تخت
 // =====================

 const noBedCount=
  getSelectedNoBedCount(room)

 const noBedUnitPrice=
  getNoBedTotalPrice(room)

 const noBedPrice=
  noBedUnitPrice*
  noBedCount


 // =====================
 // ارسال به والد
 // =====================

 emit('reserve',{

  room,

  count,

  nightCount:
   getRoomNightCount(room),

  basePrice,

  extraBedCount,

  extraBedService:
   room?.extraBedService||
   'تخت اضافه',

  extraBedUnitPrice,

  extraBedPrice,

  noBedCount,

  noBedService:
   room?.noBedService||
   'بدون تخت',

  noBedUnitPrice,

  noBedPrice,

  finalPrice:
   basePrice+
   extraBedPrice+
   noBedPrice

 })

}



function openRoomModal(room, event){

 event?.currentTarget?.closest('article')?.querySelector('video')?.pause()

 emit(
  'openRoomModal',
  getRoomForGalleryModal(room)
 )

}

function getAdditionalCapacityLimit(room) {
  const roomCount =
    getSelectedRoomCount(room)

  const capacity =
    Math.max(
      0,
      Number(room?.capacity || 0)
    )

  const maxCapacity =
    Math.max(
      capacity,
      Number(room?.maxCapacity || capacity)
    )

  return (
    Math.max(
      0,
      maxCapacity - capacity
    ) *
    roomCount
  )
}

function getExtraBedAbsoluteLimit(room) {
  const roomCount =
    getSelectedRoomCount(room)

  const extraBed =
    Math.max(
      0,
      Number(room?.extraBed || 0)
    )

  return Math.min(
    extraBed * roomCount,
    getAdditionalCapacityLimit(room)
  )
}

function getNoBedAbsoluteLimit(room) {
  const roomCount =
    getSelectedRoomCount(room)

  const noBed =
    Math.max(
      0,
      Number(room?.noBed || 0)
    )

  return Math.min(
    noBed * roomCount,
    getAdditionalCapacityLimit(room)
  )
}

/* گالری نمایشی اتاق؛ مستقل از رزرو و محاسبات قیمت */
const failedRoomVideos = ref({})

const playingRoomVideos = ref({})
const startedRoomVideos = ref({})

function playRoomVideo(event) {
  const video = event?.currentTarget?.parentElement?.querySelector('video')
  if (!video) return
  // در صورت عدم امکان پخش، کنترل‌های خود ویدیو همچنان قابل استفاده هستند.
  video.play().catch(() => {})
}



function getRoomMediaUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return ''
  const path = value.trim()
  if (/^https?:\/\//i.test(path)) return path
  if (path.startsWith('//')) return `https:${path}`
  if (/^[a-z][a-z\d+.-]*:/i.test(path)) return ''
  return getHotelImageUrl(path.replace(/^\/+/, '').replace(/^uploads\//i, ''))
}

function isAhuanRoomMedia(room) {
  const provider = String(room?.provider || props.hotel?.provider || '').trim().toUpperCase()
  const hotelId = Number(props.hotel?.id || room?.hotelId || 0)
  return hotelId === 3 && (!provider || provider === 'AHUAN')
}

function isMp4Media(value) {
  return typeof value === 'string' && /\.mp4(?:[?#]|$)/i.test(value.trim())
}

// عکس و فیلم از اطلاعات همان اتاق؛ بدون تغییر در داده اصلی رزرو.
function getRoomMediaItems(room) {
  for (const source of getRoomVideoSources(room)) {
    if (Array.isArray(source.hotelRoomImages) && source.hotelRoomImages.length) {
      return source.hotelRoomImages
    }
  }
  return []
}

function getMediaItemPath(item) {
  return typeof item === 'string' ? item : item?.image || item?.url || ''
}

function getRoomPhotoItems(room) {
  if (!isAhuanRoomMedia(room)) return []
  return getRoomMediaItems(room).filter(item => {
    const path = getMediaItemPath(item)
    return !isMp4Media(path) && Boolean(getRoomMediaUrl(path))
  })
}

function getRoomGalleryImages(room) {
  return getRoomPhotoItems(room).map(item => getRoomMediaUrl(getMediaItemPath(item)))
}

function getRoomForGalleryModal(room) {
  if (!isAhuanRoomMedia(room)) return room
  return {
    ...room,
    hotelRoomImages: getRoomPhotoItems(room).map(item => ({
      ...(typeof item === 'object' && item !== null ? item : {}),
      image: getRoomMediaUrl(getMediaItemPath(item))
    }))
  }
}

function getRoomVideoSources(room) {
  return [room, room?.raw, room?.meta?.room, room?.meta?.raw].filter(Boolean)
}

function getRoomPosterMediaUrl(value) {
  const path = typeof value === 'string' ? value : value?.url || value?.image || value?.imageUrl
  return isMp4Media(path) ? '' : getRoomMediaUrl(path)
}

function getApiRoomVideo(room) {
  if (!isAhuanRoomMedia(room)) return null

  // اول فایل MP4 موجود در همان آرایه عکس‌های اتاق.
  const candidates = [...getRoomMediaItems(room)]
  // پشتیبانی از فیلد mp4 و فیلدهای اختصاصی فیلم قبلی.
  for (const source of getRoomVideoSources(room)) {
    for (const field of [source.mp4, source.hotelRoomVideos, source.hotelRoomVideo, source.videos, source.video, source.videoUrl]) {
      candidates.push(...(Array.isArray(field) ? field : [field]))
    }
  }

  for (const item of candidates) {
    const path = typeof item === 'string' ? item : item?.mp4 || item?.video || item?.videoUrl || item?.image || item?.url
    if (!isMp4Media(path)) continue
    const url = getRoomMediaUrl(path)
    if (!url) continue
    const poster = [item?.posterUrl, item?.poster, item?.videoPosterUrl, item?.videoPoster]
      .map(getRoomPosterMediaUrl).find(Boolean) || ''
    return { url, poster }
  }
  return null
}

function getRoomVideoUrl(room) {
  return getApiRoomVideo(room)?.url || ''
}

function getRoomVideoPoster(room) {
  if (!isAhuanRoomMedia(room) || !getRoomVideoUrl(room)) return ''

  // اولویت اول: پوستر همان ویدیوی دریافتی از API.
  const videoPoster = getApiRoomVideo(room)?.poster
  if (videoPoster) return videoPoster

  // اولویت دوم: فیلد پوستر در اطلاعات اتاق.
  for (const source of getRoomVideoSources(room)) {
    const poster = [source.videoPosterUrl, source.videoPoster, source.posterUrl, source.poster]
      .map(getRoomPosterMediaUrl)
      .find(Boolean)
    if (poster) return poster
  }

  // اگر API هنوز پوستر اختصاصی ندارد، اولین تصویر همان اتاق.
  return getRoomGalleryImages(room)[0] || ''
}

// از همان مدال جزئیات اتاق و قوانین در صفحه والد استفاده می‌شود.
function openRoomGallery(room, index, event) {
  const image = getRoomGalleryImages(room)[index]
  if (!image) return

  // مدال نیز فقط عکس‌ها را دریافت می‌کند؛ MP4 وارد اسلایدر عکس نمی‌شود.
  event?.currentTarget?.closest('article')?.querySelector('video')?.pause()
  emit('openRoomModal', getRoomForGalleryModal(room), index)
}

</script>

