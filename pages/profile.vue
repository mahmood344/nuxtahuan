<template>
  <div
    dir="rtl"
    class="profile-page"
  >
    <!-- بک‌گراند مستقل -->
    <div
      class="profile-background"
      aria-hidden="true"
    ></div>

    <!-- محتوای صفحه -->
    <div class="profile-page-content">
      <div class="profile-container">
        <div class="profile-layout">
          <!-- منوی باریک سمت راست -->
          <aside class="profile-menu mt-14 md:mt-0">
 <button
  v-for="item in menuItems"
  :key="item.key"
  type="button"
  class="profile-menu-item"
  :class="{
   'profile-menu-item-active':
    activeItem === item.key && item.key !== 'logout',

   'text-red-500':
    item.key === 'logout'
  }"
  @click="handleMenuClick(item)"
 >
  <span class="text-xl">
   {{ item.icon }}
  </span>

  <span class="text-[11px]">
   {{ item.label }}
  </span>
 </button>
</aside>

          <!-- ستون وسط -->
          <main class="profile-content">
            <!-- بخش بالای ستون وسط -->
            <div class="profile-top">
              <!-- اطلاعات کاربر -->
      <section class="profile-user-info">
  <!-- Loading -->
  <div
    v-if="userLoading"
    class="flex h-full min-h-[105px] items-center justify-center"
  >
    <div class="text-center">
      <div
        class="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#14179e]"
      ></div>

      <p class="text-xs text-gray-500">
        در حال دریافت اطلاعات کاربر...
      </p>
    </div>
  </div>

  <!-- Error -->
  <div
    v-else-if="userError"
    class="flex h-full min-h-[105px] items-center justify-center text-center"
  >
    <div>
      <p class="text-sm font-bold text-red-600">
        {{ userError }}
      </p>

      <button
        type="button"
        class="mt-3 rounded-lg bg-[#14179e] px-4 py-2 text-xs font-bold text-white"
        @click="fetchUserProfile"
      >
        تلاش مجدد
      </button>
    </div>
  </div>

  <!-- User information -->
  <div
    v-else
    class="user-info-grid"
  >
    <div class="user-info-item">
      <span class="user-info-label">
        نام
      </span>

      <span>
        {{ user.firstName || '-' }}
      </span>
    </div>

    <div class="user-info-item">
      <span class="user-info-label">
        شماره موبایل
      </span>

      <span dir="ltr">
        {{ user.mobile || '-' }}
      </span>
    </div>

    <div class="user-info-item">
      <span class="user-info-label">
        نام خانوادگی
      </span>

      <span>
        {{ user.lastName || '-' }}
      </span>
    </div>

    <div class="user-info-item">
      <span class="user-info-label">
        ایمیل
      </span>

      <span dir="ltr">
        {{ user.email || '-' }}
      </span>
    </div>

    <div class="user-info-item">
      <span class="user-info-label">
        کد ملی
      </span>

      <span dir="ltr">
        {{ user.nationalCode || '-' }}
      </span>
    </div>

    <div class="user-info-item">
      <span class="user-info-label">
        پاسپورت
      </span>

      <span dir="ltr">
        {{ user.passport || '-' }}
      </span>
    </div>
  </div>
</section>

              <!-- آب‌وهوا -->
              <section class="profile-weather">
                <p class="text-sm font-bold text-gray-600">
                  {{ currentPersianDate }}
                </p>

                <div class="my-3 text-4xl">
                  🌤️
                </div>

                <p class="text-sm text-gray-500">
                  منطقه: تهران، ایران
                </p>
              </section>
            </div>

            <!-- آخرین سفارشات -->
            <!-- داشبورد و آخرین سفارش‌ها -->
<section
  v-if="activeItem === 'dashboard'"
  class="orders-section"
>
  <h2 class="orders-title">
    آخرین سفارشات ثبت شده
  </h2>

  <div
    v-if="contractsLoading"
    class="flex min-h-[220px] items-center justify-center rounded-xl bg-white"
  >
    <div class="text-center">
      <div
        class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#14179e]"
      ></div>

      <p class="text-xs text-gray-500">
        در حال دریافت سفارش‌ها...
      </p>
    </div>
  </div>

  <div
    v-else-if="contractsError"
    class="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
  >
    <p class="text-sm font-bold text-red-600">
      {{ contractsError }}
    </p>

    <button
      type="button"
      class="mt-4 rounded-lg bg-[#14179e] px-5 py-2 text-xs font-bold text-white"
      @click="fetchUserContracts"
    >
      تلاش مجدد
    </button>
  </div>

  <div
    v-else-if="visibleOrders.length"
    class="orders-list"
  >
    <div
      v-for="order in visibleOrders"
      :key="order.id"
      class="order-card order-card-summary"
    >
      <div class="order-column">
        <span class="order-label">
          شماره سفارش
        </span>

        <span>
          {{ toPersianDigits(order.id) }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          نوع سفارش
        </span>

        <span>
  {{ order.type }}
</span>
      </div>

      <div class="order-column">
        <span class="order-label">نام مسافر</span>
        <span dir="auto">{{ order.firstPassengerName }}</span>
      </div>

      <div class="order-column">
        <span class="order-label">{{ order.serviceLabel }}</span>
        <span dir="auto">{{ order.serviceName }}</span>
      </div>

      <div class="order-column">
        <span class="order-label">
          مبلغ (تومان)
        </span>

        <span>
          {{ formatPrice(order.amount) }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          تاریخ و ساعت
        </span>

        <span>
          {{ order.dateTime }}
        </span>
      </div>

      <div class="flex items-center justify-center">
        <button
          type="button"
          class="rounded-full bg-[#14179e] px-5 py-2.5 text-[10px] font-bold text-white"
          @click="openOrderDetails(order.contract)"
        >
          اطلاعات بیشتر
        </button>
      </div>
    </div>
  </div>

  <div
    v-else
    class="rounded-xl bg-white p-8 text-center text-sm font-bold text-gray-500"
  >
    سفارشی برای این کاربر یافت نشد.
  </div>

  <div
    v-if="mappedOrders.length > 4"
    class="mt-5 flex justify-center"
  >
    <button
      type="button"
      class="rounded-full border border-gray-400 bg-white px-5 py-2 text-xs text-[#14179e]"
      @click="showAllContracts = !showAllContracts"
    >
      {{
        showAllContracts
          ? 'نمایش سفارش‌های کمتر'
          : 'نمایش قراردادهای بیشتر...'
      }}
    </button>
  </div>
</section>

<!-- صفحه پروفایل -->
<section
  v-else-if="activeItem === 'profile'"
  class="profile-details-section"
>
  <div class="profile-details-header">
    <h2 class="profile-details-title">
      اطلاعات کاربری شما:
    </h2>

    <button
      type="button"
      class="rounded-md bg-[#14179e] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-[#0d107e]"
      @click="openEditProfileModal"
    >
      ویرایش اطلاعات
    </button>
  </div>

  <div class="profile-details-card">
    <div class="profile-details-grid">
      <div class="profile-detail-item">
        <span class="profile-detail-label">
          نام:
        </span>

        <span>
          {{ user.firstName || '-' }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          نام خانوادگی:
        </span>

        <span>
          {{ user.lastName || '-' }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          کد ملی:
        </span>

        <span dir="ltr">
          {{ user.nationalCode || '-' }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          تاریخ تولد:
        </span>

        <span>
          {{ formatUserBirthDate(user.birthDate) }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          جنسیت:
        </span>

        <span>
          {{ getGenderTitle(user.gender) }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          شماره پاسپورت:
        </span>

        <span dir="ltr">
          {{ user.passport || '-' }}
        </span>
      </div>
<div class="profile-detail-item">
  <span class="profile-detail-label">
    تاریخ صدور پاسپورت:
  </span>

  <span dir="ltr">
    {{ user.passportIssueDate
      ? String(user.passportIssueDate).slice(0, 10)
      : '-'
    }}
  </span>
</div>
      <div class="profile-detail-item">
        <span class="profile-detail-label">
          نام شرکت:
        </span>
        <span class="min-w-0 break-words">
          {{ user.companyName || '-' }}
        </span>
      </div>

      <div class="profile-detail-item">
        <span class="profile-detail-label">
          شماره شبا:
        </span>
        <span dir="ltr" class="min-w-0 break-all">
          {{ user.shebaNo || '-' }}
        </span>
      </div>

      <div class="profile-detail-item profile-detail-email">
        <span class="profile-detail-label">
          ایمیل:
        </span>

        <span dir="ltr">
          {{ user.email || '-' }}
        </span>
      </div>
    </div>
  </div>
</section>
<section
  v-else-if="activeItem === 'contracts'"
  class="orders-section"
>
  <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
    <h2 class="orders-title !mb-0">
      قراردادهای الکترونیک:
    </h2>

    <div class="flex items-center gap-3">
      <!-- فیلتر دسته‌بندی -->
      <div class="relative">
        <button
          type="button"
          class="flex min-w-[125px] items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm text-gray-600 shadow-md"
          @click="
            categoryMenuOpen = !categoryMenuOpen;
            sortMenuOpen = false
          "
        >
          <span>⌘</span>
          <span>
            {{ selectedCategoryLabel }}
          </span>
        </button>

        <div
          v-if="categoryMenuOpen"
          class="absolute right-0 top-full z-50 mt-2 w-full min-w-[125px] overflow-hidden rounded-lg bg-white shadow-xl"
        >
          <button
            v-for="item in contractCategories"
            :key="item.key"
            type="button"
            class="block w-full px-5 py-3 text-right text-sm transition hover:bg-gray-100"
            :class="
              contractCategory === item.key
                ? 'bg-gray-100 font-bold text-[#14179e]'
                : 'text-gray-700'
            "
            @click="
              contractCategory = item.key;
              categoryMenuOpen = false
            "
          >
            {{ item.label }}
          </button>
        </div>
      </div>

      <!-- مرتب‌سازی -->
      <div class="relative">
        <button
          type="button"
          class="flex min-w-[150px] items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm text-gray-600 shadow-md"
          @click="
            sortMenuOpen = !sortMenuOpen;
            categoryMenuOpen = false
          "
        >
          <span>⇅</span>
          <span>
            {{ selectedSortLabel }}
          </span>
        </button>

        <div
          v-if="sortMenuOpen"
          class="absolute right-0 top-full z-50 mt-2 w-full min-w-[150px] overflow-hidden rounded-lg bg-white shadow-xl"
        >
          <button
            v-for="item in contractSortOptions"
            :key="item.key"
            type="button"
            class="block w-full px-5 py-3 text-right text-sm transition hover:bg-gray-100"
            :class="
              contractSort === item.key
                ? 'bg-gray-100 font-bold text-[#14179e]'
                : 'text-gray-700'
            "
            @click="
              contractSort = item.key;
              sortMenuOpen = false
            "
          >
            {{ item.label }}
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Loading -->
  <div
    v-if="contractsLoading"
    class="flex min-h-[220px] items-center justify-center rounded-xl bg-white"
  >
    <div class="text-center">
      <div
        class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#14179e]"
      ></div>

      <p class="text-xs text-gray-500">
        در حال دریافت قراردادها...
      </p>
    </div>
  </div>

  <!-- Error -->
  <div
    v-else-if="contractsError"
    class="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
  >
    <p class="text-sm font-bold text-red-600">
      {{ contractsError }}
    </p>

    <button
      type="button"
      class="mt-4 rounded-lg bg-[#14179e] px-5 py-2 text-xs font-bold text-white"
      @click="fetchUserContracts"
    >
      تلاش مجدد
    </button>
  </div>

  <!-- Contracts -->
  <div
    v-else-if="filteredContractOrders.length"
    class="orders-list"
  >
    <div
      v-for="order in filteredContractOrders"
      :key="`contract-${order.id}`"
      class="order-card order-card-summary"
    >
      <div class="order-column">
        <span class="order-label">
          شماره سفارش
        </span>

        <span>
          {{ toPersianDigits(order.id) }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          نوع سفارش
        </span>

        <span>
          {{ order.type }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">نام مسافر اول</span>
        <span dir="auto">{{ order.firstPassengerName }}</span>
      </div>

      <div class="order-column">
        <span class="order-label">{{ order.serviceLabel }}</span>
        <span dir="auto">{{ order.serviceName }}</span>
      </div>

      <div class="order-column">
        <span class="order-label">
          مبلغ (تومان)
        </span>

        <span>
          {{ formatPrice(order.amount) }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          تاریخ و ساعت
        </span>

        <span>
          {{ order.dateTime }}
        </span>
      </div>

      <div class="flex items-center justify-center">
        <button
          type="button"
          class="rounded-full bg-[#14179e] px-5 py-2.5 text-xs font-bold text-white shadow-md"
          @click="openOrderDetails(order.contract)"
        >
          اطلاعات بیشتر
        </button>
      </div>
    </div>
  </div>

  <!-- Empty -->
  <div
    v-else
    class="rounded-xl bg-white p-10 text-center text-sm font-bold text-gray-500"
  >
    قراردادی در این دسته‌بندی پیدا نشد.
  </div>
</section>
<section
  v-else-if="activeItem === 'transactions'"
  class="orders-section"
>
  <h2 class="orders-title">
    تراکنش‌ها:
  </h2>

  <div
    v-if="contractsLoading"
    class="flex min-h-[220px] items-center justify-center rounded-xl bg-white"
  >
    <p class="text-sm text-gray-500">
      در حال دریافت تراکنش‌ها...
    </p>
  </div>

  <div
    v-else-if="contractsError"
    class="rounded-xl bg-red-50 p-6 text-center text-red-600"
  >
    {{ contractsError }}
  </div>

  <div
    v-else-if="transactions.length"
    class="orders-list"
  >
    <div
      v-for="transaction in transactions"
      :key="`transaction-${transaction.id}`"
      class="order-card"
    >
      <div class="order-column">
        <span class="order-label">
          شماره سفارش
        </span>

        <span>
          {{
            toPersianDigits(
              transaction.orderNumber
            )
          }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          نوع سفارش
        </span>

        <span>
          {{ transaction.orderType }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          مبلغ
        </span>

        <span>
          {{
            formatPrice(
              transaction.amount
            )
          }}
        </span>
      </div>

      <div class="order-column">
        <span class="order-label">
          تاریخ
        </span>

        <span>
          {{
            formatContractDate(
              transaction.date
            )
          }}
        </span>
      </div>

      <div class="flex items-center justify-center">
        <button
          type="button"
          class="rounded-full bg-[#14179e] px-5 py-2.5 text-xs font-bold text-white"
          @click="
            openTransactionDetails(
              transaction
            )
          "
        >
          اطلاعات بیشتر
        </button>
      </div>
    </div>
  </div>

  <div
    v-else
    class="rounded-xl bg-white p-8 text-center text-sm text-gray-500"
  >
    تراکنشی یافت نشد.
  </div>
</section>
<section
  v-else-if="activeItem === 'passengers'"
  class="passengers-section"
>
  <div class="mb-6 flex items-center justify-between gap-4">
    <h2 class="text-xl font-black text-gray-700">
      اطلاعات مسافران منتخب:
    </h2>

    <button
      type="button"
      class="rounded-md bg-[#14179e] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0d107e]"
      @click="openAddPassengerModal"
    >
      افزودن مسافر
    </button>
  </div>

  <div
    v-if="passengersLoading"
    class="flex min-h-[220px] items-center justify-center rounded-xl bg-white"
  >
    <div class="text-center">
      <div
        class="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#14179e]"
      ></div>

      <p class="text-sm text-gray-500">
        در حال دریافت مسافران...
      </p>
    </div>
  </div>

  <div
    v-else-if="passengersError"
    class="rounded-xl border border-red-200 bg-red-50 p-6 text-center"
  >
    <p class="text-sm font-bold text-red-600">
      {{ passengersError }}
    </p>

    <button
      type="button"
      class="mt-4 rounded-lg bg-[#14179e] px-5 py-2 text-xs font-bold text-white"
      @click="fetchPassengers"
    >
      تلاش مجدد
    </button>
  </div>

  <div v-else>
 <!-- ========================= -->
 <!-- Mobile Cards -->
 <!-- ========================= -->
 <div
  v-if="passengers.length"
  class="
   space-y-3
   md:hidden
  "
 >
  <div
   v-for="passenger in passengers"
   :key="passenger.id"
   class="
    overflow-hidden
    rounded-2xl
    border
    border-gray-100
    bg-white
    shadow-sm
   "
  >
   <!-- Header -->
   <div
    class="
     flex
     items-center
     justify-between
     bg-[#edf7ff]
     px-4
     py-3
    "
   >
    <div>
     <p class="text-[10px] text-gray-400">
      مسافر
     </p>

     <p
      class="
       mt-1
       text-[13px]
       font-black
       text-gray-800
      "
     >
      {{passenger.fName || '-'}}
      {{passenger.lName || ''}}
     </p>
    </div>

    <div
     class="
      flex
      h-9
      w-9
      items-center
      justify-center
      rounded-full
      bg-white
      text-lg
     "
    >
     👤
    </div>
   </div>


   <!-- Body -->
   <div class="p-4">
    <div
     class="
      grid
      grid-cols-2
      gap-x-4
      gap-y-5
      text-[11px]
     "
    >
     <!-- نام -->
     <div>
      <p class="text-gray-400">
       نام
      </p>

      <p class="mt-1 font-bold">
       {{passenger.fName || '-'}}
      </p>
     </div>


     <!-- نام خانوادگی -->
     <div>
      <p class="text-gray-400">
       نام خانوادگی
      </p>

      <p class="mt-1 font-bold">
       {{passenger.lName || '-'}}
      </p>
     </div>


     <!-- کد ملی -->
     <div>
      <p class="text-gray-400">
       کد ملی
      </p>

      <p
       class="
        mt-1
        break-all
        font-bold
       "
       dir="ltr"
      >
       {{
        toPersianDigits(
         passenger.codeMelli || '-'
        )
       }}
      </p>
     </div>


     <!-- ملیت -->
     <div>
      <p class="text-gray-400">
       ملیت
      </p>

      <p class="mt-1 font-bold">
       {{passenger.nationality || '-'}}
      </p>
     </div>


     <!-- جنسیت -->
     <div>
      <p class="text-gray-400">
       جنسیت
      </p>

      <p class="mt-1 font-bold">
       {{
        getGenderTitle(
         passenger.gender
        )
       }}
      </p>
     </div>


     <!-- تاریخ تولد -->
     <div>
      <p class="text-gray-400">
       تاریخ تولد
      </p>

      <p class="mt-1 font-bold">
       {{
        formatUserBirthDate(
         passenger.birthDate
        )
       }}
      </p>
     </div>
    </div>


    <!-- Actions -->
    <div
     class="
      mt-4
      grid
      grid-cols-2
      gap-2
      border-t
      border-gray-100
      pt-4
     "
    >
     <button
      type="button"
      class="
       w-full
       rounded-xl
       bg-[#14179e]
       px-4
       py-3
       text-[11px]
       font-bold
       text-white
       transition
       hover:bg-[#0d107e]
      "
      @click="openEditPassengerModal(passenger)"
     >
      ویرایش
     </button>

     <button
      type="button"
      class="
       w-full
       rounded-xl
       bg-[#e9b978]
       px-4
       py-3
       text-[11px]
       font-bold
       text-white
       transition
       disabled:opacity-50
      "
      :disabled="
       deletingPassengerId === passenger.id
      "
      @click="
       openDeletePassengerModal(
        passenger
       )
      "
     >
      {{
       deletingPassengerId === passenger.id
        ? 'در حال حذف...'
        : 'حذف'
      }}
     </button>
    </div>
   </div>
  </div>
 </div>


 <!-- ========================= -->
 <!-- Desktop Table -->
 <!-- ========================= -->
 <div
  v-if="passengers.length"
  class="
   hidden
   overflow-x-auto
   rounded-xl
   bg-white
   shadow-sm
   md:block
  "
 >
  <table
   class="
    w-full
    min-w-[750px]
    border-collapse
    text-center
    text-sm
   "
  >
   <thead>
    <tr
     class="
      border-b
      border-gray-200
      text-gray-800
     "
    >
     <th class="px-4 py-5">
      نام
     </th>

     <th class="px-4 py-5">
      نام خانوادگی
     </th>

     <th class="px-4 py-5">
      کد ملی
     </th>

     <th class="px-4 py-5">
      ملیت
     </th>

     <th class="px-4 py-5">
      جنسیت
     </th>

     <th class="px-4 py-5">
      تاریخ تولد
     </th>

     <th class="px-4 py-5">
      عملیات
     </th>
    </tr>
   </thead>


   <tbody>
    <tr
     v-for="passenger in passengers"
     :key="passenger.id"
     class="
      border-b
      border-gray-200
      last:border-b-0
     "
    >
     <td class="px-4 py-4">
      {{passenger.fName || '-'}}
     </td>

     <td class="px-4 py-4">
      {{passenger.lName || '-'}}
     </td>

     <td class="px-4 py-4">
      {{
       toPersianDigits(
        passenger.codeMelli || '-'
       )
      }}
     </td>

     <td class="px-4 py-4">
      {{passenger.nationality || '-'}}
     </td>

     <td class="px-4 py-4">
      {{
       getGenderTitle(
        passenger.gender
       )
      }}
     </td>

     <td class="px-4 py-4">
      {{
       formatUserBirthDate(
        passenger.birthDate
       )
      }}
     </td>

     <td class="px-4 py-4">
      <div
       class="
        flex
        items-center
        justify-center
        gap-2
       "
      >
       <button
        type="button"
        class="
         rounded-full
         bg-[#14179e]
         px-5
         py-2
         text-xs
         font-bold
         text-white
        "
        @click="
         openEditPassengerModal(
          passenger
         )
        "
       >
        ویرایش
       </button>

       <button
        type="button"
        class="
         rounded-full
         bg-[#e9b978]
         px-5
         py-2
         text-xs
         font-bold
         text-white
        "
        :disabled="
         deletingPassengerId ===
         passenger.id
        "
        @click="
         openDeletePassengerModal(
          passenger
         )
        "
       >
        {{
         deletingPassengerId ===
         passenger.id
          ? 'در حال حذف...'
          : 'حذف'
        }}
       </button>
      </div>
     </td>
    </tr>
   </tbody>
  </table>
 </div>


 <!-- Empty -->
 <div
  v-if="!passengers.length"
  class="
   rounded-xl
   bg-white
   p-10
   text-center
   text-sm
   font-bold
   text-gray-500
  "
 >
  هنوز مسافری ثبت نشده است.
 </div>
</div>
</section>
          </main>

          <!-- ستون سمت چپ -->
          <aside class="profile-sidebar">
            <!-- خلاصه حساب -->
            <section class="account-card">
              <div class="flex items-center gap-4">
                <div
                  class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-50 text-3xl"
                >
                  👤
                </div>

                <div>
                  <p class="font-bold text-gray-700">
                    {{ user.firstName }}
                    {{ user.lastName }}
                  </p>

                  <p
                    dir="ltr"
                    class="mt-1 text-xs text-gray-500"
                  >
                    {{ user.mobile }}
                  </p>
                </div>
              </div>

              <div class="my-5 h-px bg-gray-300"></div>

              <div class="space-y-5 text-sm">
                <div class="flex justify-between">
                  <span>بلیت‌های خریداری شده</span>
                  <span>{{ summary.tickets }}</span>
                </div>

                <div class="flex justify-between">
                  <span>هتل‌های رزرو شده</span>
                  <span>{{ summary.hotels }}</span>
                </div>

                <div class="flex justify-between">
                  <span>تورهای رزرو شده</span>
                  <span>{{ summary.tours }}</span>
                </div>

                <div class="flex justify-between">
                  <span>موجودی کیف پول</span>
                  <span>{{ formatPrice(summary.wallet) }} تومان</span>
                </div>
              </div>
            </section>

            <!-- بنر -->
            <section class="advertising-card">
              بنر تبلیغاتی
            </section>
          </aside>
        </div>
      </div>
    </div>
  </div>
  
  <!-- پیش نمایش جریمه و تایید کنسلی اتوبوس؛ بدون استرداد وجه مشتری -->
  <Teleport to="body">
    <div v-if="busCancelModalOpen" dir="rtl" class="fixed inset-0 z-[2900] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]" @click.self="!busCancelBusy && closeBusCancelModal()">
      <div class="max-h-[92vh] w-full max-w-[590px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div class="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <h3 class="text-lg font-black text-gray-800">{{ busCancelAll ? 'تأیید استرداد کل بلیت‌های اتوبوس' : 'تأیید استرداد بلیت اتوبوس' }}</h3>
          <button type="button" aria-label="بستن" class="text-3xl leading-none text-gray-500 disabled:opacity-50" :disabled="busCancelBusy" @click="closeBusCancelModal">×</button>
        </div>
        <p class="mt-5 text-center text-sm leading-8 text-gray-700">
          <template v-if="busCancelAll">
            آیا از لغو <b>{{ toPersianDigits(busCancelTargetCount) }}</b> بلیت اتوبوس در مسیر
          </template>
          <template v-else>
            آیا از لغو بلیت مسافر <b dir="auto">{{ busCancelRow?.passengerName || '-' }}</b> در مسیر
          </template>
          <b>{{ busCancelRow?.origin || '-' }} به {{ busCancelRow?.destination || '-' }}</b> اطمینان دارید؟
        </p>
        <div class="mt-5 space-y-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
          <div v-if="busCancelAll" class="flex justify-between gap-4">
            <span class="shrink-0">شماره بلیت‌ها:</span>
            <b dir="ltr" class="min-w-0 break-all text-left">{{ busTicketRows.filter(row => row.canCancel).map(row => row.ticketNumber).join('، ') || '-' }}</b>
          </div>
          <div v-else class="flex justify-between gap-4">
            <span>شماره بلیت:</span>
            <b dir="ltr" class="break-all">{{ busCancelRow?.ticketNumber || '-' }}</b>
          </div>
          <div class="flex justify-between gap-4">
            <span>کد رزرو:</span>
            <b dir="ltr" class="break-all">{{ busCancelRow?.bus?.providerPnr || busCancelRow?.bus?.pnr || busCancelRow?.bus?.PNR || busCancelRow?.bus?.providerPNR || busCancelRow?.passenger?.goTicketPNR || busCancelRow?.passenger?.ticketPNR || selectedContract?.pnr || selectedContract?.PNR || selectedContract?.providerPNR || '-' }}</b>
          </div>
          <div v-if="busCancelLoading" class="border-t border-gray-200 py-6 text-center text-sm">در حال دریافت جریمه کنسلی...</div>
          <template v-else-if="busCancelPreview">
            <div class="flex flex-wrap justify-between gap-2 border-t border-gray-200 pt-3"><span>مبلغ بلیت{{ busCancelAll ? '‌ها' : '' }}:</span><b>{{ formatPrice(busCancelPreview.fare) }} ریال</b></div>
            <div class="flex flex-wrap justify-between gap-2"><span>جریمه کنسلی:</span><b class="text-red-600">{{ formatPrice(busCancelPreview.penalty) }} ریال</b></div>
            <div class="flex flex-wrap justify-between gap-2"><span>مبلغ قابل استرداد:</span><b class="text-green-600">{{ formatPrice(busCancelPreview.cashPayment) }} ریال</b></div>
          </template>
        </div>
        <template v-if="!busCancelLoading && busCancelPreview">
          <p class="mt-4 text-xs leading-6 text-gray-500">مبالغ فوق بر اساس جریمه اعلام‌شده پیش از کنسلی است و ممکن است در زمان ثبت نهایی تغییر کنند.</p>
          <p class="mt-2 text-sm font-bold text-gray-700">آیا با جریمه فوق موافقید و کنسلی را تأیید می‌کنید؟</p>
        </template>
        <p v-if="busCancelError" class="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600">{{ busCancelError }}</p>
        <div class="mt-6 grid grid-cols-2 gap-3">
          <button type="button" class="rounded-xl bg-red-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-50" :disabled="busCancelBusy || busContractUpdatePending || !busCancelPreview" @click="confirmBusCancel">{{ busCancelSubmitting ? 'در حال کنسلی...' : 'تأیید کنسلی' }}</button>
          <button type="button" class="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50" :disabled="busCancelBusy" @click="closeBusCancelModal">انصراف</button>
        </div>
      </div>
    </div>
  </Teleport>
  <Teleport to="body">
  <Transition name="profile-edit-modal">
    <div
      v-if="editProfileModalOpen"
      dir="rtl"
      class="fixed inset-0 z-[2500] flex items-center justify-center bg-black/40 p-4"
      @click.self="closeEditProfileModal"
    >
      <div
        class="w-full max-w-[700px] rounded-xl bg-white p-4 shadow-2xl sm:p-6"
      >
        <!-- عنوان مودال -->
        <div
          class="flex items-center justify-between border-b border-gray-200 pb-4"
        >
          <h2 class="text-base font-black text-[#14179e]">
            ✎ ویرایش اطلاعات کاربری شما
          </h2>

          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center text-3xl text-[#14179e]"
            @click="closeEditProfileModal"
          >
            ×
          </button>
        </div>

        <!-- فرم -->
        <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <label class="profile-edit-field">
            <span>نام</span>

            <input
              v-model="editProfileForm.firstName"
              type="text"
            >
          </label>

          <label class="profile-edit-field">
            <span>نام خانوادگی</span>

            <input
              v-model="editProfileForm.lastName"
              type="text"
            >
          </label>

          <label class="profile-edit-field">
            <span>کد ملی</span>

            <input
              v-model="editProfileForm.nationalCode"
              dir="ltr"
              type="text"
            >
          </label>

          <label class="profile-edit-field">
            <span>شماره پاسپورت</span>

            <input
              v-model="editProfileForm.passport"
              dir="ltr"
              type="text"
            >
          </label>

          <label class="profile-edit-field">
            <span>ایمیل</span>

            <input
              v-model="editProfileForm.email"
              dir="ltr"
              type="email"
            >
          </label>

          <label class="profile-edit-field">
            <span>جنسیت</span>

            <select v-model="editProfileForm.gender">
              <option :value="true">
                آقا
              </option>

              <option :value="false">
                خانم
              </option>

              <option :value="null">
                انتخاب نشده
              </option>
            </select>
          </label>

          <!-- تاریخ تولد -->
          <div class="sm:col-span-3">
            <p class="mb-2 text-xs font-bold text-gray-600">
              تاریخ تولد
            </p>

            <div class="grid grid-cols-3 gap-3">
              <label class="profile-edit-field">
                <span>روز</span>

                <input
                  v-model="editProfileForm.birthDay"
                  type="number"
                  min="1"
                  max="31"
                >
              </label>

              <label class="profile-edit-field">
                <span>ماه</span>

                <input
                  v-model="editProfileForm.birthMonth"
                  type="number"
                  min="1"
                  max="12"
                >
              </label>

              <label class="profile-edit-field">
                <span>سال</span>

                <input
                  v-model="editProfileForm.birthYear"
                  type="number"
                  min="1200"
                  max="1500"
                >
              </label>
            </div>
          </div>
        </div>

        <!-- عملیات -->
        <div class="mt-6 flex items-center gap-3">
          <button
            type="button"
            disabled
            class="min-w-[170px] cursor-not-allowed rounded-full bg-[#14179e]/60 px-7 py-3 text-sm font-bold text-white"
          >
            ثبت تغییرات
          </button>
<!-- 
          <span class="text-xs text-gray-400">
            سرویس ویرایش اطلاعات هنوز پیاده‌سازی نشده است.
          </span> -->
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
<Teleport to="body">
 <Transition name="contract-modal">
  <div
   v-if="detailsModalOpen"
   dir="rtl"
   class="
    fixed
    inset-0
    z-[2000]
    flex
    items-center
    justify-center
    bg-black/40
    p-2
    backdrop-blur-[1px]
    sm:p-4
   "
   @click.self="closeOrderDetails"
  >
   <!-- =============================== -->
   <!-- Modal Container -->
   <!-- =============================== -->
   <div
    class="
     flex
     max-h-[96vh]
     w-full
     max-w-[1400px]
     flex-col
     overflow-hidden
     rounded-2xl
     bg-white
     shadow-2xl
     sm:max-h-[92vh]
    "
   >
    <!-- =============================== -->
    <!-- Header -->
    <!-- =============================== -->
    <div
     class="
      flex
      shrink-0
      items-center
      justify-between
      border-b
      border-gray-100
      px-4
      py-3
      sm:px-5
      sm:py-4
     "
    >
     <div>
      <h2
       class="
        text-[14px]
        font-black
        text-gray-800
        sm:text-base
       "
      >
       جزئیات سفارش
      </h2>

      <p
       class="
        mt-1
        text-[10px]
        text-gray-400
        sm:text-xs
       "
      >
       شماره سفارش:
       {{toPersianDigits(selectedContract?.id||'-')}}
      </p>
     </div>

     <button
      type="button"
      class="
       flex
       h-9
       w-9
       shrink-0
       items-center
       justify-center
       rounded-full
       text-3xl
       leading-none
       text-gray-500
       transition
       hover:bg-gray-100
       hover:text-gray-800
      "
      @click="closeOrderDetails"
     >
      ×
     </button>
    </div>


    <!-- =============================== -->
    <!-- Scrollable Content -->
    <!-- =============================== -->
    <div
     class="
      overflow-y-auto
      overflow-x-hidden
      px-3
      pb-6
      pt-4
      sm:px-5
      md:px-7
     "
    >
     <!-- =============================== -->
     <!-- Order Summary -->
     <!-- =============================== -->
     <section
      class="
       grid
       grid-cols-2
       gap-3
       rounded-2xl
       bg-[#e2f2ff]
       p-4
       text-[11px]
       text-gray-800
       sm:grid-cols-2
       sm:gap-x-8
       sm:gap-y-6
       sm:p-6
       sm:text-sm
       xl:grid-cols-4
      "
     >
      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        شماره سفارش:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{toPersianDigits(selectedContract?.id||'-')}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        تاریخ رزرو:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{formatContractDate(selectedContract?.issueDate)}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        ساعت رزرو:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{toPersianDigits(selectedContract?.issueTime||'-')}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        روز رزرو:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{getPersianWeekday(selectedContract?.issueDate)}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
       {{
    selectedContract?.hotel === true ||
    isHotelContract(selectedContract)
      ? 'مدت اقامت:'
      : 'تعداد مسیر:'
  }}
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{getRouteCountTitle(selectedContract)}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        تعداد مسافر:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{toPersianDigits(getPassengerCount(selectedContract))}}
        نفر
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        وضعیت:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{getContractStatusTitle(selectedContract)}}
       </span>
      </div>


      <div
       class="
        rounded-xl
        bg-white/55
        p-3
        sm:bg-transparent
        sm:p-0
       "
      >
       <span
        class="
         block
         text-[10px]
         text-gray-500
         sm:inline
         sm:text-sm
         sm:font-black
         sm:text-gray-800
        "
       >
        نوع سفارش:
       </span>

       <span
        class="
         mt-1
         block
         font-bold
         sm:mr-1
         sm:inline
        "
       >
        {{ isHotelContract(selectedContract) ? 'هتل ' : '' }}
  {{
    isHotelContract(selectedContract)
      ? getHotelDisplayInfo(selectedContract).title
      : getContractServiceType(selectedContract)
  }}
</span>
      </div>
     </section>


     <!-- ================================================= -->
      <!-- ================================================= -->
      <!-- Bus Contract - same responsive pattern as flight -->
      <!-- ================================================= -->
      <section v-if="isBusContract(selectedContract)" class="mt-7">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-[15px] font-black text-gray-800 sm:text-lg">لیست بلیت‌ها</h2>
          <button v-if="busTicketRows.some(row => row.canCancel)" type="button" class="rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50" :disabled="busCancelBusy || busContractUpdatePending" @click="handleBusCancelAll">کنسلی کل بلیت‌های اتوبوس</button>
        </div>
        <div v-if="busTicketRows.length" class="space-y-3 md:hidden">
          <div v-for="row in busTicketRows" :key="row.key" class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div class="flex items-center justify-between bg-[#edf7ff] px-4 py-3">
              <div><p class="text-[10px] text-gray-400">مسافر</p><p class="mt-1 text-[12px] font-black text-gray-800">{{ row.passengerName }}</p></div>
              <span class="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#14179e]">{{ row.status }}</span>
            </div>
            <div class="p-4">
              <div class="grid grid-cols-2 gap-x-4 gap-y-5 text-[11px]">
                <div v-for="field in busFields(row)" :key="field.label"><p class="text-gray-400">{{ field.label }}</p><p class="mt-1 break-all font-bold">{{ field.value }}</p></div>
              </div>
              <div class="mt-4 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                <button type="button" class="w-full rounded-xl border px-4 py-3 text-[11px] font-bold" :class="row.canCancel ? 'border-amber-300 text-amber-700' : 'cursor-not-allowed border-gray-200 text-gray-400'" :disabled="!row.canCancel" @click="handleBusCancel(row)">کنسل کردن</button>
                <button type="button" class="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[11px] font-bold text-[#14179e]" @click="downloadBusTicket()">دانلود بلیت</button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="busTicketRows.length" class="hidden overflow-x-auto rounded-xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.08)] md:block">
          <table class="w-full min-w-[1100px] border-collapse text-center text-sm">
            <thead class="bg-[#d9effd] text-gray-800"><tr>
              <th class="px-4 py-4">نام مسافر</th><th class="px-4 py-4">مبدأ</th><th class="px-4 py-4">مقصد</th><th class="px-4 py-4">مبلغ</th><th class="px-4 py-4">شماره بلیت</th><th class="px-4 py-4">شماره صندلی</th><th class="px-4 py-4">تاریخ حرکت</th><th class="px-4 py-4">ساعت حرکت</th><th class="px-4 py-4">شرکت مسافربری</th><th class="px-4 py-4">وضعیت</th><th class="px-4 py-4">عملیات</th>
            </tr></thead>
            <tbody><tr v-for="row in busTicketRows" :key="row.key" class="border-b border-gray-100 last:border-b-0">
              <td class="px-4 py-5">{{ row.passengerName }}</td><td class="px-4 py-5">{{ row.origin }}</td><td class="px-4 py-5">{{ row.destination }}</td><td class="px-4 py-5">{{ formatPrice(row.amount) }}</td><td class="px-4 py-5">{{ row.ticketNumber }}</td><td class="px-4 py-5">{{ row.seatNo }}</td><td class="px-4 py-5">{{ row.departureDate }}</td><td class="px-4 py-5">{{ row.departureTime }}</td><td class="px-4 py-5">{{ row.company }}</td><td class="px-4 py-5">{{ row.status }}</td>
              <td class="px-4 py-5"><div class="flex justify-center gap-2"><button type="button" class="rounded border px-4 py-2.5 text-xs font-bold" :class="row.canCancel ? 'border-amber-300 text-amber-700' : 'cursor-not-allowed border-gray-200 text-gray-400'" :disabled="!row.canCancel" @click="handleBusCancel(row)">کنسل کردن</button><button type="button" class="rounded border border-gray-300 px-4 py-2.5 text-xs text-[#14179e]" @click="downloadBusTicket()">دانلود بلیت</button></div></td>
            </tr></tbody>
          </table>
        </div>
        <div v-if="!busTicketRows.length" class="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">اطلاعات بلیتی برای این سفارش ثبت نشده است.</div>
      </section>

     <!-- Flight Contract -->
     <!-- ================================================= -->
     <section
      v-else-if="isFlightContract(selectedContract)"
      class="mt-7"
     >
      <h2
       class="
        mb-4
        text-[15px]
        font-black
        text-gray-800
        sm:mb-5
        sm:text-lg
       "
      >
       لیست بلیت‌ها
      </h2>

      <p v-if="sepehranInfoLoading" class="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-gray-600">
        در حال دریافت اطلاعات بلیت‌های سپهران...
      </p>
      <div v-if="sepehranInfoError" class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
        <span>{{ sepehranInfoError }}</span>
        <button type="button" class="font-bold underline" :disabled="sepehranInfoLoading" @click="loadSepehranContractTicketInfo(selectedContract)">تلاش مجدد</button>
      </div>

      <p v-if="airtourInfoLoading" class="mb-4 rounded-xl bg-slate-50 p-3 text-sm text-gray-600">
        در حال دریافت اطلاعات بلیت‌های ایرتور...
      </p>
      <div v-if="airtourInfoError" class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
        <span>{{ airtourInfoError }}</span>
        <button type="button" class="font-bold underline" :disabled="airtourInfoLoading" @click="loadAirtourContractTicketInfo(selectedContract)">تلاش مجدد</button>
      </div>

      <!-- =============================== -->
      <!-- Mobile Flight Cards -->
      <!-- =============================== -->
      <div
       v-if="ticketRows.length"
       class="
        space-y-3
        md:hidden
       "
      >
       <div
        v-for="row in ticketRows"
        :key="row.key"
        class="
         overflow-hidden
         rounded-2xl
         border
         border-gray-100
         bg-white
         shadow-sm
        "
       >
        <!-- Card Header -->
        <div
         class="
          flex
          items-center
          justify-between
          bg-[#edf7ff]
          px-4
          py-3
         "
        >
         <div>
          <p
           class="
            text-[10px]
            text-gray-400
           "
          >
           مسافر
          </p>

          <p
           class="
            mt-1
            text-[12px]
            font-black
            text-gray-800
           "
           dir="ltr"
          >
           {{row.passengerName}}
          </p>
         </div>

         <div
          class="
           rounded-full
           bg-white
           px-3
           py-1.5
           text-[10px]
           font-bold
           text-[#14179e]
          "
         >
          {{row.passengerType}}
         </div>
        </div>


        <!-- Card Body -->
        <div class="p-4">
         <div
          class="
           grid
           grid-cols-2
           gap-x-4
           gap-y-5
           text-[11px]
          "
         >
          <div>
           <p class="text-gray-400">
            مبدا
           </p>

           <p class="mt-1 font-bold">
            {{row.origin}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            مقصد
           </p>

           <p class="mt-1 font-bold">
            {{row.destination}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            تاریخ پرواز
           </p>

           <p class="mt-1 font-bold">
            {{row.departureDate}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            ساعت پرواز
           </p>

           <p class="mt-1 font-bold">
            {{toPersianDigits(row.departureTime)}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            شماره پرواز
           </p>

           <p class="mt-1 font-bold">
            {{toPersianDigits(row.flightNumber)}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            نوع پرواز
           </p>

           <p class="mt-1 font-bold">
            {{row.flightType}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            هواپیمایی
           </p>

           <p class="mt-1 font-bold">
            {{row.airlineName}}
           </p>
          </div>

          <div>
           <p class="text-gray-400">
            شماره بلیت
           </p>

           <p
            class="
             mt-1
             break-all
             font-bold
            "
           >
            {{row.ticketNumber||'-'}}
           </p>
          </div>


          <div
           class="
            col-span-2
            rounded-xl
            bg-gray-50
            p-3
           "
          >
           <div
            class="
             flex
             items-center
             justify-between
             gap-3
            "
           >
            <span class="text-gray-400">
             مبلغ
            </span>

            <span
             class="
              text-[13px]
              font-black
              text-gray-800
             "
            >
             {{ row.amountScope === 'not-separated' ? 'تفکیک نشده' : formatPrice(row.amount) + (row.amountScope === 'pair-total' ? ' (کل رفت‌وبرگشت)' : '') }}
            </span>
           </div>
          </div>
         </div>


         <!-- Actions -->
         <div
          class="
           mt-4
           grid
           grid-cols-1
           gap-2
           border-t
           border-gray-100
           pt-4
          "
         >
          <button
           type="button"
           class="
            w-full
            rounded-xl
            border
            px-4
            py-3
            text-[11px]
            font-bold
            transition
            disabled:cursor-not-allowed
           "
           :class="getCancelButtonClass(row)"
           :disabled="
            (!row.canCancel&&!row.canResumeSepehranRefund&&!row.canFinalizeSepehranRefund&&!row.canFinalizeAirtourRefund)||
            cancellingTicketKey===row.key
           "
@click="handleCancelTicket(row)"          >
           {{
            cancellingTicketKey===row.key
             ?'در حال بررسی جریمه...'
             :getCancellationStatusTitle(row)
           }}
          </button>


          <button
           type="button"
           class="
            w-full
            rounded-xl
            border
            border-gray-300
            px-4
            py-3
            text-[11px]
            font-bold
            transition
           "
           :class="
            row.canDownload
             ?'bg-white text-[#14179e]'
             :'cursor-not-allowed bg-gray-50 text-gray-300'
           "
           :disabled="!row.canDownload"
           @click="downloadContractTicket(row)"
          >
           دانلود بلیت
          </button>
         </div>
        </div>
       </div>
      </div>


      <!-- =============================== -->
      <!-- Desktop Flight Table -->
      <!-- =============================== -->
      <div
       v-if="ticketRows.length"
       class="
        hidden
        overflow-x-auto
        rounded-xl
        bg-white
        shadow-[0_4px_20px_rgba(0,0,0,0.08)]
        md:block
       "
      >
       <table
        class="
         w-full
         min-w-[1100px]
         border-collapse
         text-center
         text-sm
        "
       >
        <thead
         class="
          bg-[#d9effd]
          text-gray-800
         "
        >
         <tr>
          <th class="px-4 py-4">
           نام مسافر
          </th>

          <th class="px-4 py-4">
           بازه سنی
          </th>

          <th class="px-4 py-4">
           مبدا
          </th>

          <th class="px-4 py-4">
           مقصد
          </th>

          <th class="px-4 py-4">
           مبلغ
          </th>

          <th class="px-4 py-4">
           شماره بلیت
          </th>

          <th class="px-4 py-4">
           تاریخ پرواز
          </th>

          <th class="px-4 py-4">
           ساعت پرواز
          </th>

          <th class="px-4 py-4">
           شماره پرواز
          </th>

          <th class="px-4 py-4">
           نوع پرواز
          </th>

          <th class="px-4 py-4">
           هواپیمایی
          </th>

          <th class="px-4 py-4">
           عملیات
          </th>
         </tr>
        </thead>


        <tbody>
         <tr
          v-for="row in ticketRows"
          :key="row.key"
          class="
           border-b
           border-gray-100
           last:border-b-0
          "
         >
          <td
           dir="ltr"
           class="px-4 py-5 font-medium"
          >
           {{row.passengerName}}
          </td>

          <td class="px-4 py-5">
           {{row.passengerType}}
          </td>

          <td class="px-4 py-5">
           {{row.origin}}
          </td>

          <td class="px-4 py-5">
           {{row.destination}}
          </td>

          <td class="px-4 py-5">
           {{ row.amountScope === 'not-separated' ? 'تفکیک نشده' : formatPrice(row.amount) + (row.amountScope === 'pair-total' ? ' (کل رفت‌وبرگشت)' : '') }}
          </td>

          <td class="px-4 py-5">
           {{row.ticketNumber||'-'}}
          </td>

          <td class="px-4 py-5">
           {{row.departureDate}}
          </td>

          <td class="px-4 py-5">
           {{toPersianDigits(row.departureTime)}}
          </td>

          <td class="px-4 py-5">
           {{toPersianDigits(row.flightNumber)}}
          </td>

          <td class="px-4 py-5">
           {{row.flightType}}
          </td>

          <td class="px-4 py-5">
           {{row.airlineName}}
          </td>

          <td class="px-4 py-5">
           <div
            class="
             flex
             min-w-[175px]
             flex-col
             gap-3
            "
           >
            <div
             class="
              rounded
              border
              border-gray-300
              bg-gray-50
              px-3
              py-2
              text-xs
              text-gray-500
             "
            >
             {{
              row.ticketNumber
               ?row.ticketNumber
               :'شماره بلیت ثبت نشده'
             }}
            </div>

            <button
             type="button"
             class="
              rounded
              border
              px-4
              py-2.5
              text-xs
              font-bold
              transition
              disabled:cursor-not-allowed
             "
             :class="getCancelButtonClass(row)"
             :disabled="
              (!row.canCancel&&!row.canResumeSepehranRefund&&!row.canFinalizeSepehranRefund&&!row.canFinalizeAirtourRefund)||
              cancellingTicketKey===row.key
             "
@click="handleCancelTicket(row)"            >
             {{
              cancellingTicketKey===row.key
               ?'در حال بررسی جریمه...'
               :getCancellationStatusTitle(row)
             }}
            </button>

            <button
             type="button"
             class="
              rounded
              border
              border-gray-300
              px-4
              py-2.5
              text-xs
              transition
             "
             :class="
              row.canDownload
               ?'bg-white text-[#14179e] hover:bg-blue-50'
               :'cursor-not-allowed bg-gray-50 text-gray-300'
             "
             :disabled="!row.canDownload"
             @click="downloadContractTicket(row)"
            >
             دانلود بلیت
            </button>
           </div>
          </td>
         </tr>
        </tbody>
       </table>
      </div>


      <div
       v-else
       class="
        rounded-xl
        bg-gray-50
        p-8
        text-center
        text-sm
        text-gray-500
       "
      >
       اطلاعات بلیتی برای این سفارش ثبت نشده است.
      </div>
     </section>


     <!-- ================================================= -->
     <!-- Hotel Contract -->
     <!-- ================================================= -->
     <section
      v-else-if="selectedContract?.hotel"
      class="mt-7"
     >
      <h2
       class="
        mb-4
        text-[15px]
        font-black
        text-gray-800
        sm:mb-5
        sm:text-lg
       "
      >
       اطلاعات هتل
      </h2>


      <!-- =============================== -->
      <!-- Hotel Routes -->
      <!-- =============================== -->
      <div
       v-if="selectedContractRoutes.length"
       class="space-y-3 sm:space-y-4"
      >
       <div
        v-for="route in selectedContractRoutes"
        :key="route.id"
        class="
         grid
         grid-cols-2
         gap-4
         rounded-2xl
         border
         border-gray-100
         bg-white
         p-4
         shadow-sm
         sm:grid-cols-2
         sm:gap-5
         sm:p-5
         lg:grid-cols-4
        "
       >
        <div>
         <p
          class="
           text-[10px]
           text-gray-400
           sm:text-xs
          "
         >
          نام هتل
         </p>

         <p
          class="
           mt-1
           text-[11px]
           font-bold
           sm:mt-2
           sm:text-sm
          "
         >
          {{
           route.hotelName||
           route.name||
           '-'
          }}
         </p>
        </div>

<div>
  <p class="text-[10px] text-gray-400 sm:text-xs">
    شهر
  </p>

  <p class="mt-1 text-[11px] font-bold sm:mt-2 sm:text-sm">
    {{ route.cityNameFarsi || route.cityName || '-' }}
  </p>
</div>
        <div>
         <p
          class="
           text-[10px]
           text-gray-400
           sm:text-xs
          "
         >
          اتاق
         </p>

         <p
          class="
           mt-1
           text-[11px]
           font-bold
           sm:mt-2
           sm:text-sm
          "
         >
          {{
           route.roomName||
           route.roomType||
           '-'
          }}
         </p>
        </div>


        <div>
         <p
          class="
           text-[10px]
           text-gray-400
           sm:text-xs
          "
         >
          تاریخ ورود
         </p>

         <p
          class="
           mt-1
           text-[11px]
           font-bold
           sm:mt-2
           sm:text-sm
          "
         >
          {{
           formatContractDate(
            route.checkIn||
            route.checkInDate
           )
          }}
         </p>
        </div>


        <div>
         <p
          class="
           text-[10px]
           text-gray-400
           sm:text-xs
          "
         >
          تاریخ خروج
         </p>

         <p
          class="
           mt-1
           text-[11px]
           font-bold
           sm:mt-2
           sm:text-sm
          "
         >
          {{
           formatContractDate(
            route.checkOut||
            route.checkOutDate
           )
          }}
         </p>
        </div>
       </div>
      </div>


      <div
       v-else
       class="
        rounded-xl
        bg-gray-50
        p-7
        text-center
        text-sm
        text-gray-500
       "
      >
       اطلاعات هتل برای این قرارداد ثبت نشده است.
      </div>


      <!-- =============================== -->
      <!-- Hotel Passengers -->
      <!-- =============================== -->
      <div class="mt-8">
       <h2
        class="
         mb-4
         text-[15px]
         font-black
         text-gray-800
         sm:mb-5
         sm:text-lg
        "
       >
        اطلاعات مسافران
       </h2>


       <!-- =============================== -->
       <!-- Mobile Passenger Cards -->
       <!-- =============================== -->
       <div
        v-if="selectedContractPassengers.length"
        class="
         space-y-3
         md:hidden
        "
       >
        <div
         v-for="(passenger,index) in selectedContractPassengers"
         :key="passenger.id||index"
         class="
          overflow-hidden
          rounded-2xl
          border
          border-gray-100
          bg-white
          shadow-sm
         "
        >
         <!-- Header -->
         <div
          class="
           flex
           items-center
           justify-between
           bg-[#edf7ff]
           px-4
           py-3
          "
         >
          <div>
           <p
            class="
             text-[10px]
             text-gray-400
            "
           >
            مسافر
           </p>

           <p
            class="
             mt-1
             text-[12px]
             font-black
             text-gray-800
            "
           >
            {{
             passenger.fName||
             passenger.firstName||
             '-'
            }}

            {{
             passenger.lName||
             passenger.lastName||
             ''
            }}
           </p>
          </div>

          <span
           class="
            rounded-full
            bg-white
            px-3
            py-1.5
            text-[10px]
            font-bold
            text-[#14179e]
           "
          >
           {{toPersianDigits(index+1)}}
          </span>
         </div>


         <div class="p-4">
          <div
           class="
            grid
            grid-cols-2
            gap-x-4
            gap-y-5
            text-[11px]
           "
          >
           <div>
            <p class="text-gray-400">
             بازه سنی
            </p>

            <p class="mt-1 font-bold">
             {{
              getPassengerTypeTitle(
               passenger.age
              )
             }}
            </p>
           </div>


           <div>
            <p class="text-gray-400">
             جنسیت
            </p>

            <p class="mt-1 font-bold">
             {{
              getGenderTitle(
               passenger.gender
              )
             }}
            </p>
           </div>


           <div>
            <p class="text-gray-400">
             کد ملی
            </p>

            <p
             class="
              mt-1
              break-all
              font-bold
             "
             dir="ltr"
            >
             {{
              toPersianDigits(
               passenger.codeMelli||
               '-'
              )
             }}
            </p>
           </div>


           <div>
            <p class="text-gray-400">
             شماره پاسپورت
            </p>

            <p
             class="
              mt-1
              break-all
              font-bold
             "
             dir="ltr"
            >
             {{
              passenger.passportNo||
              '-'
             }}
            </p>
           </div>


           <div>
            <p class="text-gray-400">
             ملیت
            </p>

            <p class="mt-1 font-bold">
             {{
              passenger.nationality||
              '-'
             }}
            </p>
           </div>


           <div>
            <p class="text-gray-400">
             تاریخ تولد
            </p>

            <p class="mt-1 font-bold">
             {{
              formatContractDate(
               passenger.birthDate
              )
             }}
            </p>
           </div>


           <div
            class="
             col-span-2
             rounded-xl
             bg-gray-50
             p-3
            "
           >
            <p class="text-gray-400">
             اتاق
            </p>

            <p
             class="
              mt-1
              font-bold
             "
            >
             {{
              passenger.room||
              passenger.roomType||
              passenger.hotelRoom?.roomName||
              passenger.hotelRoom?.name||
              '-'
             }}
            </p>
           </div>
          </div>


          <button
           type="button"
           class="
            mt-4
            w-full
            rounded-xl
            border
            border-[#14179e]
            bg-white
            px-4
            py-3
            text-[11px]
            font-bold
            text-[#14179e]
            transition
            hover:bg-blue-50
            disabled:cursor-not-allowed
            disabled:opacity-40
           "
           :disabled="!selectedContract?.id"
@click="downloadHotelVoucher"
          >
           دانلود واچر هتل
          </button>
         </div>
        </div>
       </div>


       <!-- =============================== -->
       <!-- Desktop Passenger Table -->
       <!-- =============================== -->
       <div
        v-if="selectedContractPassengers.length"
        class="
         hidden
         overflow-x-auto
         rounded-xl
         bg-white
         shadow-[0_4px_20px_rgba(0,0,0,0.08)]
         md:block
        "
       >
        <table
         class="
          w-full
          min-w-[900px]
          border-collapse
          text-center
          text-sm
         "
        >
         <thead
          class="
           bg-[#d9effd]
           text-gray-800
          "
         >
          <tr>
           <th class="px-4 py-4">
            ردیف
           </th>

           <th class="px-4 py-4">
            نام
           </th>

           <th class="px-4 py-4">
            نام خانوادگی
           </th>

           <th class="px-4 py-4">
            بازه سنی
           </th>

           <th class="px-4 py-4">
            کد ملی
           </th>

           <th class="px-4 py-4">
            شماره پاسپورت
           </th>

           <th class="px-4 py-4">
            ملیت
           </th>

           <th class="px-4 py-4">
            جنسیت
           </th>

           <th class="px-4 py-4">
            تاریخ تولد
           </th>

           <th class="px-4 py-4">
            اتاق
           </th>

           <th class="px-4 py-4">
            عملیات
           </th>
          </tr>
         </thead>


         <tbody>
          <tr
           v-for="(passenger,index) in selectedContractPassengers"
           :key="passenger.id||index"
           class="
            border-b
            border-gray-100
            last:border-b-0
           "
          >
           <td class="px-4 py-5">
            {{toPersianDigits(index+1)}}
           </td>

           <td class="px-4 py-5 font-medium">
            {{
             passenger.fName||
             passenger.firstName||
             '-'
            }}
           </td>

           <td class="px-4 py-5 font-medium">
            {{
             passenger.lName||
             passenger.lastName||
             '-'
            }}
           </td>

           <td class="px-4 py-5">
            {{
             getPassengerTypeTitle(
              passenger.age
             )
            }}
           </td>

           <td
            dir="ltr"
            class="px-4 py-5"
           >
            {{
             toPersianDigits(
              passenger.codeMelli||
              '-'
             )
            }}
           </td>

           <td
            dir="ltr"
            class="px-4 py-5"
           >
            {{
             passenger.passportNo||
             '-'
            }}
           </td>

           <td class="px-4 py-5">
            {{
             passenger.nationality||
             '-'
            }}
           </td>

           <td class="px-4 py-5">
            {{
             getGenderTitle(
              passenger.gender
             )
            }}
           </td>

           <td class="px-4 py-5">
            {{
             formatContractDate(
              passenger.birthDate
             )
            }}
           </td>

           <td class="px-4 py-5">
            {{
             passenger.room||
             passenger.roomType||
             passenger.hotelRoom?.roomName||
             passenger.hotelRoom?.name||
             '-'
            }}
           </td>

           <td class="px-4 py-5">
            <button
             type="button"
             class="
              rounded
              border
              border-[#14179e]
              bg-white
              px-4
              py-2
              text-xs
              font-bold
              text-[#14179e]
              hover:bg-blue-50
              disabled:opacity-50
             "
            :disabled="!selectedContract?.id"
@click="downloadHotelVoucher"
            >
             دانلود واچر هتل
            </button>
           </td>
          </tr>
         </tbody>
        </table>
       </div>


       <div
        v-else
        class="
         rounded-xl
         bg-gray-50
         p-7
         text-center
         text-sm
         text-gray-500
        "
       >
        مسافری برای این رزرو هتل ثبت نشده است.
       </div>
      </div>
     </section>
    </div>
   </div>
  </div>
 </Transition>
</Teleport>
<!-- مودال جزئیات تراکنش -->
<Teleport to="body">
  <Transition name="transaction-modal">
    <div
      v-if="transactionModalOpen && selectedTransaction"
      dir="rtl"
      class="fixed inset-0 z-[3000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      @click.self="closeTransactionDetails"
    >
      <div
        class="flex max-h-[92vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <!-- هدر -->
        <div class="flex items-center justify-end px-5 py-4">
          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center rounded-full text-3xl leading-none text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
            @click="closeTransactionDetails"
          >
            ×
          </button>
        </div>

        <div class="overflow-y-auto px-5 pb-8 md:px-8">
          <!-- اطلاعات اصلی تراکنش -->
          <section
            class="grid grid-cols-1 gap-x-10 gap-y-8 rounded-3xl bg-[#e2f2ff] px-7 py-9 text-sm text-gray-800 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div class="flex items-center gap-2">
              <span class="font-black">
                شماره سفارش:
              </span>

              <span>
                {{
                  toPersianDigits(
                    selectedTransaction?.orderNumber ?? '-'
                  )
                }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-black">
                تاریخ پرداخت:
              </span>

              <span>
                {{
                  formatContractDate(
                    selectedTransaction?.date
                  )
                }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-black">
                ساعت پرداخت:
              </span>

              <span>
                {{
                  toPersianDigits(
                    selectedTransaction?.time ?? '-'
                  )
                }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-black">
                نوع پرداخت:
              </span>

              <span>
                {{
                  selectedTransaction?.paymentType || '-'
                }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-black">
                نوع سفارش:
              </span>

              <span> 
                {{
                  selectedTransaction?.orderType || '-'
                }}
              </span>
            </div>

            <div class="flex items-center gap-2">
              <span class="font-black">
                وضعیت:
              </span>

              <span
                class="font-bold"
                :class="{
                  'text-green-600':
                    selectedTransaction?.status === 'موفق',

                  'text-red-600':
                    selectedTransaction?.status === 'ناموفق',

                  'text-orange-600':
                    selectedTransaction?.status === 'در انتظار'
                }"
              >
                {{
                  selectedTransaction?.status || '-'
                }}
              </span>
            </div>
          </section>

          <!-- جزئیات مبلغ -->
          <section class="mt-8 text-center">
            <h3 class="text-base font-black text-gray-800">
              جزئیات تراکنش:
            </h3>

            <div
              class="mx-auto mt-6 max-w-[420px] rounded-2xl border border-gray-200 bg-gray-50 p-6"
            >
              <p class="text-sm text-gray-500">
                مبلغ کل
              </p>

              <p class="mt-3 text-2xl font-black text-gray-800">
                {{
                  formatPrice(
                    selectedTransaction?.amount ?? 0
                  )
                }}
                ریال
              </p>

              <div
                class="mx-auto mt-6 w-fit -rotate-6 border-4 px-5 py-2 text-xl font-black"
                :class="
                  selectedTransaction?.status === 'ناموفق'
                    ? 'border-red-600 text-red-600'
                    : selectedTransaction?.status === 'در انتظار'
                      ? 'border-orange-500 text-orange-500'
                      : 'border-blue-600 text-blue-600'
                "
              >
                {{
                  selectedTransaction?.status === 'ناموفق'
                    ? 'پرداخت ناموفق'
                    : selectedTransaction?.status === 'در انتظار'
                      ? 'در انتظار پرداخت'
                      : 'پرداخت شد'
                }}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
<Teleport to="body">
  <Transition name="passenger-modal">
    <div
      v-if="passengerModalOpen"
      dir="rtl"
      class="fixed inset-0 z-[3200] flex items-center justify-center bg-black/40 p-4"
      @click.self="closePassengerModal"
    >
      <div
        class="max-h-[92vh] w-full max-w-[750px] overflow-y-auto rounded-xl bg-white p-5 shadow-2xl sm:p-7"
      >
        <div
          class="flex items-center justify-between border-b border-gray-200 pb-4"
        >
          <h2 class="text-lg font-black text-[#14179e]">
            {{
              passengerFormMode === 'add'
                ? 'افزودن مسافر'
                : 'ویرایش اطلاعات مسافر'
            }}
          </h2>

          <button
            type="button"
            class="flex h-9 w-9 items-center justify-center text-3xl text-[#14179e]"
            @click="closePassengerModal"
          >
            ×
          </button>
        </div>

        <form
          class="mt-6"
          @submit.prevent="submitPassenger"
        >
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <label class="profile-edit-field">
              <span>نام</span>

              <input
                v-model.trim="passengerForm.fName"
                type="text"
              >
            </label>

            <label class="profile-edit-field">
              <span>نام خانوادگی</span>

              <input
                v-model.trim="passengerForm.lName"
                type="text"
              >
            </label>

            <label class="profile-edit-field">
              <span>کد ملی</span>

              <input
                v-model.trim="passengerForm.codeMelli"
                dir="ltr"
                type="text"
                maxlength="10"
              >
            </label>

            <label class="profile-edit-field">
              <span>شماره پاسپورت</span>

              <input
                v-model.trim="passengerForm.passportNo"
                dir="ltr"
                type="text"
              >
            </label>

            <label class="profile-edit-field">
              <span>ملیت</span>

              <select v-model="passengerForm.nationality">
                <option value="ایرانی">
                  ایرانی
                </option>

                <option value="غیر ایرانی">
                  غیر ایرانی
                </option>
              </select>
            </label>

            <label class="profile-edit-field">
              <span>جنسیت</span>

              <select v-model="passengerForm.gender">
                <option :value="true">
                  آقا
                </option>

                <option :value="false">
                  خانم
                </option>
              </select>
            </label>
          </div>

          <div class="mt-6">
            <p class="mb-3 text-xs font-bold text-gray-700">
              تاریخ تولد
            </p>

            <div class="grid grid-cols-3 gap-3">
              <label class="profile-edit-field">
                <span>روز</span>

                <input
                  v-model="passengerForm.birthDay"
                  type="number"
                  min="1"
                  max="31"
                >
              </label>

              <label class="profile-edit-field">
                <span>ماه</span>

                <input
                  v-model="passengerForm.birthMonth"
                  type="number"
                  min="1"
                  max="12"
                >
              </label>

              <label class="profile-edit-field">
                <span>سال</span>

                <input
                  v-model="passengerForm.birthYear"
                  type="number"
                  min="1200"
                  max="1500"
                >
              </label>
            </div>
          </div>
<div class="mt-6">
  <p class="mb-3 text-xs font-bold text-gray-700">
    تاریخ صدور پاسپورت
  </p>

  <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
    <UiBaseAutocomplete
      :model-value="passengerForm.passportIssueDay"
      :items="dayOptions"
      item-text="label"
      item-value="value"
      label="روز"
      placeholder="روز"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportIssueDay=
          extractValue($event)
      "
    />

    <UiBaseAutocomplete
      :model-value="passengerForm.passportIssueMonth"
      :items="gregorianMonthOptions"
      item-text="label"
      item-value="value"
      label="ماه"
      placeholder="ماه"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportIssueMonth=
          extractValue($event)
      "
    />

    <UiBaseAutocomplete
      :model-value="passengerForm.passportIssueYear"
      :items="passportIssueYearOptions"
      item-text="label"
      item-value="value"
      label="سال"
      placeholder="سال میلادی"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportIssueYear=
          extractValue($event)
      "
    />
  </div>
</div>
         <div class="mt-6">
  <p class="mb-3 text-xs font-bold text-gray-700">
    تاریخ انقضای پاسپورت
  </p>

  <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
    <UiBaseAutocomplete
      :model-value="passengerForm.passportExpDay"
      :items="dayOptions"
      item-text="label"
      item-value="value"
      label="روز"
      placeholder="روز"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportExpDay=
          extractValue($event)
      "
    />

    <UiBaseAutocomplete
      :model-value="passengerForm.passportExpMonth"
      :items="gregorianMonthOptions"
      item-text="label"
      item-value="value"
      label="ماه"
      placeholder="ماه"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportExpMonth=
          extractValue($event)
      "
    />

    <UiBaseAutocomplete
      :model-value="passengerForm.passportExpYear"
      :items="passportExpireYearOptions"
      item-text="label"
      item-value="value"
      label="سال"
      placeholder="سال میلادی"
      :rtl="true"
      :menu-props="scrollableMenuProps"
      @update:model-value="
        passengerForm.passportExpYear=
          extractValue($event)
      "
    />
  </div>
</div>

          <p
            v-if="passengerFormError"
            class="mt-5 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600"
          >
            {{ passengerFormError }}
          </p>

          <div class="mt-7 flex items-center gap-3">
            <button
              type="submit"
              class="min-w-[170px] rounded-full bg-[#14179e] px-7 py-3 text-sm font-bold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              :disabled="passengerSubmitting"
            >
              {{
                passengerSubmitting
                  ? 'در حال ثبت...'
                  : passengerFormMode === 'add'
                    ? 'افزودن مسافر'
                    : 'ثبت تغییرات'
              }}
            </button>

            <button
              type="button"
              class="rounded-full border border-gray-300 px-7 py-3 text-sm text-gray-600"
              :disabled="passengerSubmitting"
              @click="closePassengerModal"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  </Transition>
</Teleport>

<Teleport to="body">
  <Transition name="contract-modal">
    <div
      v-if="cancelModalOpen"
      dir="rtl"
      class="fixed inset-0 z-[4500] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      @click.self="closeCancelModal"
    >
      <div class="max-h-[92vh] w-full max-w-[590px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 class="text-lg font-black text-gray-800">
            تأیید استرداد بلیت
          </h2>

          <button
            type="button"
            class="text-3xl leading-none text-gray-500"
            :disabled="cancelSubmitting"
            @click="closeCancelModal"
          >
            ×
          </button>
        </div>

        <div v-if="cancelModalStep === 'loading'" class="mt-6 py-6 text-center text-sm text-gray-600">
          <div class="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-[#14179e]"></div>
          در حال دریافت اطلاعات بلیت و جریمه {{ selectedCancelRow?.provider === 'AIRTOUR' ? 'ایرتور' : 'سپهران' }}...
        </div>

        <div
          v-else-if="cancelModalStep === 'confirm'"
          class="mt-6"
        >
          <p class="text-center leading-8 text-gray-700">
            آیا از تأیید استرداد بلیت مسافر
            <b dir="auto">{{ selectedCancelRow?.passengerName }}</b>
            در مسیر
            <b>
              {{ cancelDisplayCity(selectedCancelRow?.origin) }}
              به
              {{ cancelDisplayCity(selectedCancelRow?.destination) }}
            </b>
            اطمینان دارید؟
          </p>

          <div class="mt-5 space-y-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
            <div class="flex justify-between gap-4">
              <span>شماره بلیت:</span>
              <b dir="ltr" class="break-all">{{ selectedCancelRow?.ticketNumber || '-' }}</b>
            </div>
            <div class="flex justify-between gap-4">
              <span>کد رزرو:</span>
              <b dir="ltr" class="break-all">{{ selectedCancelRow?.pnr || '-' }}</b>
            </div>
            <div v-if="selectedCancelRow?.provider === 'AIRTOUR'" class="flex justify-between gap-4">
              <span>شماره کوپن:</span>
              <b dir="ltr">{{ selectedCancelRow.airtour?.couponNumber || '-' }}</b>
            </div>
            <template v-if="selectedCancelRow?.provider === 'AIRTOUR'">
              <div v-if="cancelInitialPreview?.totalAmount != null" class="flex justify-between gap-4">
                <span>مبلغ کل این مسیر:</span>
                <b>{{ formatPrice(Math.round(cancelInitialPreview.totalAmount)) }} ریال</b>
              </div>
              <div v-if="cancelInitialPreview?.fareAmount != null" class="flex justify-between gap-4">
                <span>مبلغ پایه:</span>
                <b>{{ formatPrice(Math.round(cancelInitialPreview.fareAmount)) }} ریال</b>
              </div>
              <div v-if="cancelInitialPreview?.taxAmount != null" class="flex justify-between gap-4">
                <span>مالیات و عوارض:</span>
                <b>{{ formatPrice(Math.round(cancelInitialPreview.taxAmount)) }} ریال</b>
              </div>
              <div v-if="cancelInitialPreview?.penaltyPercent != null" class="flex justify-between gap-4">
                <span>درصد جریمه:</span>
                <b>{{ cancelInitialPreview.penaltyPercent }}٪</b>
              </div>
            </template>
            <div class="flex flex-wrap justify-between gap-2 border-t border-gray-200 pt-3">
              <span>جریمه کنسلی:</span>
              <b class="text-red-600">{{ cancelPenalty != null ? formatPrice(['SEPEHRAN','AIRTOUR'].includes(selectedCancelRow?.provider) ? Math.round(cancelPenalty) : cancelPenalty) + ' ریال' : 'اعلام نشده' }}</b>
            </div>
            <div class="flex flex-wrap justify-between gap-2">
              <span>{{ selectedCancelRow?.provider === 'AIRTOUR' ? 'مبلغ قابل استرداد تخمینی:' : 'مبلغ قابل استرداد:' }}</span>
              <b class="text-green-600">{{ cancelRefundAmount != null ? formatPrice(['SEPEHRAN','AIRTOUR'].includes(selectedCancelRow?.provider) ? Math.round(cancelRefundAmount) : cancelRefundAmount) + ' ریال' : 'اعلام نشده' }}</b>
            </div>
          </div>
          <p class="mt-4 text-xs leading-6 text-gray-500">
            مبالغ فوق تقریبی بوده و ممکن است در زمان ثبت نهایی کنسلی تغییر کنند.
          </p>

          <p
            v-if="cancelError"
            class="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600"
          >
            {{ cancelError }}
          </p>

          <p v-if="selectedCancelRow?.provider === 'SEPEHRAN' && !sepehranCanConfirm(cancelInitialPreview)" class="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-800">
            {{ sepehranConfirmBlockReason(cancelInitialPreview) }}
          </p>
          <p v-if="selectedCancelRow?.provider === 'AIRTOUR' && !airtourCanConfirm(cancelInitialPreview)" class="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-6 text-amber-800">
            {{ airtourConfirmBlockReason(cancelInitialPreview) }}
          </p>
          <div class="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              class="rounded-xl bg-red-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
              :disabled="cancelSubmitting || (selectedCancelRow?.provider === 'SEPEHRAN' && !sepehranCanConfirm(cancelInitialPreview)) || (selectedCancelRow?.provider === 'AIRTOUR' && !airtourCanConfirm(cancelInitialPreview))"
              @click="confirmCancelTicket"
            >
              {{
                cancelSubmitting
                  ? 'در حال انجام عملیات...'
                  : 'تأیید کنسلی'
              }}
            </button>

            <button
              type="button"
              class="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
              :disabled="cancelSubmitting"
              @click="closeCancelModal"
            >
              انصراف
            </button>
          </div>
        </div>

        <div v-else-if="cancelModalStep === 'refund-confirm'" class="mt-6">
          <p class="text-center text-sm leading-7 text-gray-700">
            درخواست کنسلی این بلیت قبلاً در سپهران ثبت شده است. آیا مرحله نهایی استرداد ارسال شود؟
          </p>
          <div class="mt-5 space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
            <div class="flex justify-between gap-4"><span>شماره بلیت:</span><b dir="ltr">{{ selectedCancelRow?.ticketNumber }}</b></div>
            <div class="flex justify-between gap-4"><span>شناسه درخواست:</span><b dir="ltr">{{ selectedCancelRow?.sepehranPendingRequestId }}</b></div>
          </div>
          <div class="mt-6 grid grid-cols-2 gap-3">
            <button type="button" class="rounded-xl bg-red-600 px-3 py-3 text-sm font-bold text-white disabled:opacity-60"
              :disabled="cancelSubmitting" @click="confirmSepehranStoredRefund">
              {{ cancelSubmitting ? 'در حال ارسال درخواست...' : 'تأیید استرداد' }}
            </button>
            <button type="button" class="rounded-xl border border-gray-300 px-3 py-3 text-sm font-bold text-gray-600 disabled:opacity-60"
              :disabled="cancelSubmitting" @click="closeCancelModal">انصراف</button>
          </div>
        </div>

        <div
          v-else-if="cancelModalStep === 'success'"
          class="mt-7 text-center"
        >
          <div class="text-5xl">✅</div>

          <h3 class="mt-4 text-lg font-black text-green-600">
            بلیت شما کنسل شد
          </h3>

          <div class="mt-5 space-y-3 rounded-xl bg-green-50 p-4 text-right text-sm">
            <div class="flex justify-between gap-4">
              <span>{{ ['SEPEHRAN','AIRTOUR'].includes(cancelResult?.provider) ? 'مبلغ استرداد محاسبه‌شده:' : 'مبلغ قابل استرداد:' }}</span>
              <b v-if="['SEPEHRAN','AIRTOUR'].includes(cancelResult?.provider)">{{ cancelResult.calculatedRefundAmount != null ? formatPrice(cancelResult.calculatedRefundAmount) + ' ریال' : 'اعلام نشده' }}</b>
              <b v-else>{{ formatPrice(cancelResult?.providerRefundAmount) }} ریال</b>
            </div>
            <div v-if="['SEPEHRAN','AIRTOUR'].includes(cancelResult?.provider)" class="flex justify-between gap-4">
              <span>جریمه نهایی:</span>
              <b>{{ formatPrice(cancelResult.penaltyAmount) }} ریال</b>
            </div>

            <div
              v-if="cancelResult?.bankRefundAmount > 0"
              class="flex justify-between gap-4"
            >
              <span>استرداد بانکی:</span>
              <b>{{ formatPrice(cancelResult.bankRefundAmount) }} ریال</b>
            </div>

            <div
              v-if="cancelResult?.travelCardRefundAmount > 0"
              class="flex justify-between gap-4"
            >
              <span>بازگشت سفرکارت:</span>
              <b>{{ formatPrice(cancelResult.travelCardRefundAmount) }} ریال</b>
            </div>

            <div
              v-if="cancelResult?.agencyCreditAmount > 0"
              class="flex justify-between gap-4"
            >
              <span>بستانکاری آژانس:</span>
              <b>{{ formatPrice(cancelResult.agencyCreditAmount) }} ریال</b>
            </div>

            <div
              v-if="cancelResult?.unresolvedAmount > 0"
              class="flex justify-between gap-4 text-orange-700"
            >
              <span>نیازمند بررسی مالی:</span>
              <b>{{ formatPrice(cancelResult.unresolvedAmount) }} ریال</b>
            </div>
          </div>

          <!-- <p
            v-if="cancelResult?.settlementPending"
            class="mt-4 rounded-lg bg-orange-50 p-3 text-sm font-bold text-orange-700"
          >
            {{ ['SEPEHRAN','AIRTOUR'].includes(cancelResult?.provider)}}
          </p> -->

          <button
            type="button"
            class="mt-6 rounded-full bg-[#14179e] px-8 py-3 text-sm font-bold text-white"
            @click="closeCancelModal"
          >
            بستن
          </button>
        </div>

        <div v-else-if="cancelModalStep === 'review'" class="mt-7 text-center">
          <h3 class="text-lg font-black text-amber-700">نتیجه درخواست {{ selectedCancelRow?.provider === 'AIRTOUR' ? 'ایرتور' : 'سپهران' }} نیازمند بررسی است</h3>
          <p class="mt-4 rounded-lg bg-amber-50 p-4 text-sm leading-7 text-amber-800">{{ cancelError }}</p>
          <button type="button" class="mt-6 rounded-full bg-[#14179e] px-8 py-3 text-sm font-bold text-white" @click="closeCancelModal">بستن</button>
        </div>

        <div
          v-else
          class="mt-7 text-center"
        >
          <div class="text-5xl">⚠️</div>

          <h3 class="mt-4 text-lg font-black text-red-600">
            عملیات با خطا مواجه شد
          </h3>

          <p class="mt-4 rounded-lg bg-red-50 p-4 text-sm font-bold leading-7 text-red-600">
            {{ cancelError }}
          </p>

          <button
            type="button"
            class="mt-6 rounded-full bg-[#14179e] px-8 py-3 text-sm font-bold text-white"
            @click="closeCancelModal"
          >
            بستن
          </button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
<Teleport to="body">
  <Transition name="passenger-modal">
    <div
      v-if="deletePassengerModalOpen"
      dir="rtl"
      class="fixed inset-0 z-[4000] flex items-center justify-center bg-black/40 p-4"
      @click.self="closeDeletePassengerModal"
    >
      <div
        class="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div class="text-center">
          <div
            class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600"
          >
            !
          </div>

          <h2
            class="mt-4 text-lg font-black text-gray-800"
          >
            حذف مسافر
          </h2>

          <p
            class="mt-3 text-sm leading-7 text-gray-500"
          >
            آیا از حذف
            <strong class="text-gray-800">
              {{passengerToDelete?.fName}}
              {{passengerToDelete?.lName}}
            </strong>
            مطمئن هستید؟
          </p>

          <p
            class="mt-1 text-xs text-red-500"
          >
            این عملیات قابل بازگشت نیست.
          </p>
        </div>

        <div
          class="mt-6 flex items-center justify-center gap-3"
        >
          <button
            type="button"
            class="min-w-[120px] rounded-full border border-gray-300 bg-white px-5 py-2.5 text-sm font-bold text-gray-600 transition hover:bg-gray-50"
            :disabled="!!deletingPassengerId"
            @click="closeDeletePassengerModal"
          >
            انصراف
          </button>

          <button
            type="button"
            class="min-w-[120px] rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="!!deletingPassengerId"
            @click="confirmDeletePassenger"
          >
            {{
              deletingPassengerId
                ?'در حال حذف...'
                :'حذف مسافر'
            }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>
<Teleport to="body">
  <Transition name="contract-modal">
    <div
      v-if="internationalCancelModalOpen"
      dir="rtl"
      class="fixed inset-0 z-[5000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
      @click.self="closeInternationalCancelModal"
    >
      <div class="max-h-[92vh] w-full max-w-[590px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
        <div class="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <h2 class="text-lg font-black text-gray-800">درخواست استرداد بلیت خارجی</h2>
          <button type="button" aria-label="بستن" class="text-3xl leading-none text-gray-500 disabled:opacity-60" :disabled="internationalCancelSubmitting" @click="closeInternationalCancelModal">×</button>
        </div>
        <p class="mt-5 text-center text-sm leading-8 text-gray-700">
          آیا از ارسال درخواست لغو بلیت مسافر
          <b dir="auto">{{ internationalCancelRow?.passengerName || '-' }}</b>
          در مسیر
          <b>{{ cancelDisplayCity(internationalCancelRow?.origin) }} به {{ cancelDisplayCity(internationalCancelRow?.destination) }}</b>
          اطمینان دارید؟
        </p>
        <div class="mt-5 space-y-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
          <div class="flex justify-between gap-4">
            <span>شماره قرارداد:</span>
            <b dir="ltr">{{ toPersianDigits(selectedContract?.id || '-') }}</b>
          </div>
          <div class="flex justify-between gap-4">
            <span>شماره بلیت:</span>
            <b dir="ltr" class="break-all">{{ internationalCancelRow?.ticketNumber || '-' }}</b>
          </div>
          <div class="flex justify-between gap-4">
            <span>کد رزرو:</span>
            <b dir="ltr" class="break-all">{{ internationalCancelRow?.pnr || '-' }}</b>
          </div>
        </div>
        <p class="mt-4 text-xs leading-6 text-gray-500">
          با تأیید این فرم، فقط درخواست کنسلی ارسال می‌شود. مبلغ جریمه و استرداد در این مرحله مشخص نیست.
        </p>
        <p v-if="internationalCancelError" class="mt-4 rounded-lg bg-red-50 p-3 text-sm font-bold text-red-600">{{ internationalCancelError }}</p>
        <div class="mt-6 grid grid-cols-2 gap-3">
          <button type="button" class="rounded-xl bg-red-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60" :disabled="internationalCancelSubmitting" @click="confirmInternationalCancel">
            {{ internationalCancelSubmitting ? 'در حال ارسال...' : 'ارسال درخواست کنسلی' }}
          </button>
          <button type="button" class="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-60" :disabled="internationalCancelSubmitting" @click="closeInternationalCancelModal">انصراف</button>
        </div>
      </div>
    </div>
  </Transition>
</Teleport>

<!-- انتخاب نوع دانلود بلیت پرواز داخلی -->
<Teleport to="body">
  <div
    v-if="selectedDownloadTicketRow"
    dir="rtl"
    role="dialog"
    aria-modal="true"
    aria-labelledby="ticket-download-title"
    class="fixed inset-0 z-[5000] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
    @click.self="closeTicketDownloadModal"
    @keydown.esc="closeTicketDownloadModal"
  >
    <div class="w-full max-w-[420px] rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
      <div class="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <h2 id="ticket-download-title" class="text-lg font-black text-gray-800">دانلود بلیت</h2>
        <button type="button" aria-label="بستن" class="text-3xl leading-none text-gray-500" @click="closeTicketDownloadModal">×</button>
      </div>
      <p class="mt-4 text-center text-sm leading-7 text-gray-600">لطفاً نوع بلیت مورد نظر خود را انتخاب کنید.</p>
      <div class="mt-5 flex flex-col gap-3">
        <button type="button" class="w-full rounded-xl bg-[#14179e] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0d107e]" @click="downloadSelectedAhuanTicket">دانلود بلیت آهوان</button>
        <button type="button" class="w-full rounded-xl border border-[#14179e] bg-white px-4 py-3 text-sm font-bold text-[#14179e] transition hover:bg-blue-50" @click="downloadSelectedAirlineTicket">{{ selectedDownloadTicketRow?.provider === 'SEPEHRAN' ? 'مشاهده اطلاعات بلیت ایرلاین' : 'دانلود بلیت ایرلاین' }}</button>
      </div>
      <button type="button" class="mt-4 w-full rounded-xl px-4 py-2 text-sm text-gray-500 hover:bg-gray-50" @click="closeTicketDownloadModal">انصراف</button>
    </div>
  </div>
</Teleport>
<Teleport to="body">
  <div v-if="sepehranAirlineTicketModal" dir="rtl" role="dialog" aria-modal="true"
    class="fixed inset-0 z-[5100] flex items-center justify-center bg-black/40 p-4"
    @click.self="closeSepehranAirlineTicketModal">
    <div class="max-h-[92vh] w-full max-w-[500px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
      <div class="flex items-center justify-between border-b border-gray-100 pb-4">
        <h2 class="text-lg font-black text-gray-800">اطلاعات بلیت سپهران</h2>
        <button type="button" aria-label="بستن" class="text-3xl leading-none text-gray-500" @click="closeSepehranAirlineTicketModal">×</button>
      </div>
      <p v-if="sepehranAirlineTicketLoading" class="py-8 text-center text-sm text-gray-600">در حال دریافت اطلاعات بلیت...</p>
      <p v-else-if="sepehranAirlineTicketError" class="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">{{ sepehranAirlineTicketError }}</p>
      <template v-else-if="sepehranAirlineTicketRow">
        <dl class="mt-5 space-y-3 rounded-xl bg-gray-50 p-4 text-sm">
          <div class="flex justify-between gap-3"><dt>مسافر</dt><dd class="font-bold" dir="ltr">{{ sepehranAirlineTicketRow.passengerName }}</dd></div>
          <div class="flex justify-between gap-3"><dt>مسیر</dt><dd class="font-bold">{{ cancelDisplayCity(sepehranAirlineTicketRow.origin) }} به {{ cancelDisplayCity(sepehranAirlineTicketRow.destination) }}</dd></div>
          <div class="flex justify-between gap-3"><dt>شماره پرواز</dt><dd dir="ltr" class="font-bold">{{ sepehranAirlineTicketRow.flightNumber }}</dd></div>
          <div class="flex justify-between gap-3"><dt>تاریخ و ساعت</dt><dd class="font-bold">{{ sepehranAirlineTicketRow.departureDate }} · {{ sepehranAirlineTicketRow.departureTime }}</dd></div>
          <div class="flex justify-between gap-3"><dt>PNR ایرلاین</dt><dd dir="ltr" class="font-bold">{{ sepehranAirlineTicketRow.pnr }}</dd></div>
          <div class="flex justify-between gap-3"><dt>شماره بلیت</dt><dd dir="ltr" class="font-bold">{{ sepehranAirlineTicketRow.ticketNumber }}</dd></div>
          <div class="flex justify-between gap-3"><dt>مبلغ بلیت</dt><dd class="font-bold">{{ formatPrice(sepehranAirlineTicketRow.amount) }} ریال</dd></div>
          <div class="flex justify-between gap-3"><dt>وضعیت</dt><dd class="font-bold">{{ sepehranAirlineTicketRow.isCancelled ? 'کنسل شده' : sepehranAirlineTicketRow.sepehran.person.ticketStatus }}</dd></div>
        </dl>
        <p class="mt-3 text-xs leading-6 text-gray-500">اطلاعات مستقیم وب‌سرویس سپهران؛ فایل رسمی چاپ ایرلاین هنوز متصل نشده است.</p>
        <button type="button" class="mt-5 w-full rounded-xl bg-[#14179e] px-4 py-3 text-sm font-bold text-white" @click="closeSepehranAirlineTicketModal(); downloadSelectedAhuanTicket()">دانلود بلیت آهوان</button>
      </template>
    </div>
  </div>
</Teleport>
</template>

<script setup>
import {
  computed,
  onMounted,
  ref,
  watch
} from 'vue'
import jalaali from 'jalaali-js'
const { toGregorian } = jalaali
const internationalCancelModalOpen = ref(false)

const internationalCancelRow = ref(null)

const internationalCancelSubmitting = ref(false)

const internationalCancelError = ref('')

// شماره‌ای که درخواست کنسلی برای آن SMS می‌شود.
// بعداً شماره واقعی را اینجا قرار می‌دهیم.
const INTERNATIONAL_CANCEL_MOBILE = ''
const detailsModalOpen = ref(false)
const selectedContract = ref(null)
const selectedDownloadTicketRow = ref(null)
const toast=useToast()
const flightStore=useFlightStore()
const cancelModalOpen=ref(false)
const cancelModalStep=ref('confirm')
const selectedCancelRow=ref(null)
const cancellingTicketKey=ref('')
const cancelSubmitting=ref(false)
const cancelError=ref('')
const cancelPenalty=ref(0)
const cancelRefundAmount=ref(0)
const cancelInitialPreview=ref(null)
const cancelResult=ref(null)
const gregorianMonthOptions=[
  {label:'January',value:'1'},
  {label:'February',value:'2'},
  {label:'March',value:'3'},
  {label:'April',value:'4'},
  {label:'May',value:'5'},
  {label:'June',value:'6'},
  {label:'July',value:'7'},
  {label:'August',value:'8'},
  {label:'September',value:'9'},
  {label:'October',value:'10'},
  {label:'November',value:'11'},
  {label:'December',value:'12'}
]
const airlineOfficeCodes = [
  { code: 'I3', username: 'THR155' },
  { code: 'W5', username: 'THR0498' },
  { code: 'Y9', username: 'THR100' },
  { code: 'J1', username: 'THR158' },
  { code: 'QB', username: 'THR166' },
  { code: 'HH', username: 'THR168' },
  { code: 'EP', username: 'THR100' },
  { code: 'ZV', username: 'THR197' },
  { code: 'NV', username: 'THR100' },
  { code: 'VR', username: 'THR215' },
  { code: 'IRZ', username: 'THR140' },
  { code: 'FP', username: 'THR106' },
  { code: 'CPN', username: 'THR100' },
  { code: 'PA', username: 'THR226' }
]
const scrollableMenuProps={
  maxHeight:'220px',
  overflowY:'auto'
}

const dayOptions=Array.from(
  {length:31},
  (_,i)=>({
    label:String(i+1),
    value:String(i+1)
  })
)
async function handleMenuClick(item){

 if(item.key==='logout'){
  await logout()
  return
 }

 activeItem.value=item.key

}
async function logout(){
 await flightStore.logout()
 await navigateTo('/')
}
function normalizeSupplier(value) {
  return String(value || '')
    .trim()
    .toUpperCase()
}


function isPartoTicket(row) {

  /*
   * ابتدا خود row را بررسی می‌کنیم.
   */
  const rowSupplier = normalizeSupplier(
    row?.flightSupplier ||
    row?.flight?.flightSupplier ||
    row?.provider
  )

  if (rowSupplier === 'PARTO')
    return true


  /*
   * اگر flightSupplier داخل ticketRows
   * قرار نگرفته بود، از contractFlights
   * قرارداد پیدا می‌کنیم.
   */
  const flights = Array.isArray(
    selectedContract.value?.contractFlights
  )
    ? selectedContract.value.contractFlights
    : []


  // اگر بتوانیم flight مربوط به row را پیدا کنیم
  const matchedFlight = flights.find(flight => {

    if (
      row?.flightId &&
      Number(flight?.id) === Number(row.flightId)
    )
      return true

    if (
      row?.flight?.id &&
      Number(flight?.id) === Number(row.flight.id)
    )
      return true

    return false
  })


  if (matchedFlight) {
    return (
      normalizeSupplier(
        matchedFlight?.flightSupplier
      ) === 'PARTO'
    )
  }


  /*
   * fallback:
   * اگر قرارداد فقط PARTO باشد.
   */
  return (
    flights.length > 0 &&
    flights.every(
      flight =>
        normalizeSupplier(
          flight?.flightSupplier
        ) === 'PARTO'
    )
  )
}
function isConfirmedTicket() {

  const status = String(
    selectedContract.value?.ticketStatus || ''
  )
    .trim()
    .toLowerCase()

  return status === 'confirm'
}
function handleCancelTicket(row) {

  if (!row || cancelSubmitting.value || cancellingTicketKey.value || cancelModalOpen.value)
    return

  if(row.provider==='AIRTOUR')return row.canFinalizeAirtourRefund ? confirmAirtourSavedRefund(row) : openAirtourCancelTicket(row)

  if (normalizeFlightProvider(row.provider || row.flight?.flightSupplier) === 'SEPEHRAN' && row.canFinalizeSepehranRefund) {
    return confirmSepehranSavedRefund(row)
  }
  if (normalizeFlightProvider(row.provider || row.flight?.flightSupplier) === 'SEPEHRAN' && row.canResumeSepehranRefund) {
    return openSepehranRefundConfirmation(row)
  }

  if(!row.canCancel||row.isCancelled)return

  if (normalizeFlightProvider(row.provider || row.flight?.flightSupplier) === 'SEPEHRAN') {
    return openSepehranCancelTicket(row)
  }


  // بلیت خارجی PARTO
  if (isPartoTicket(row)) {

    if (!isConfirmedTicket()) {

      toast.error(
        'این بلیت در وضعیت قابل کنسلی قرار ندارد.'
      )

      return
    }


    openInternationalCancelModal(row)

    return
  }


  // سایر بلیت‌ها:
  // همان سیستم کنسلی قبلی
  openCancelTicket(row)
}
function openInternationalCancelModal(row) {

  internationalCancelRow.value = row

  internationalCancelError.value = ''

  internationalCancelModalOpen.value = true
}


function closeInternationalCancelModal() {

  if (internationalCancelSubmitting.value)
    return


  internationalCancelModalOpen.value = false

  internationalCancelRow.value = null

  internationalCancelError.value = ''
}
async function confirmInternationalCancel() {

  const row =
    internationalCancelRow.value

  const contract =
    selectedContract.value


  if (!row || !contract)
    return


  // دوباره قبل از ارسال کنترل می‌کنیم
  if (!isPartoTicket(row)) {

    internationalCancelError.value =
      'اطلاعات تأمین‌کننده بلیت معتبر نیست.'

    return
  }


  if (!isConfirmedTicket()) {

    internationalCancelError.value =
      'این بلیت در وضعیت قابل کنسلی قرار ندارد.'

    return
  }


  try {

    internationalCancelSubmitting.value = true

    internationalCancelError.value = ''


    /*
     * شماره مقصد SMS
     */
    const mobile =
      INTERNATIONAL_CANCEL_MOBILE


    if (!mobile) {

      internationalCancelError.value =
        'شماره دریافت‌کننده درخواست کنسلی تنظیم نشده است.'

      return
    }


    /*
     * نام مسافر
     */
    const passengerName =
      row?.passengerName ||
      `${row?.passenger?.fName || ''} ${row?.passenger?.lName || ''}`.trim() ||
      'نامشخص'


    /*
     * شماره قرارداد
     */
    const contractNumber =
      contract?.id || '-'


    /*
     * متن SMS
     */
    const smsText =
      `مسافر ${passengerName} با شماره قرارداد ${contractNumber} درخواست کنسلی بلیت خارجی دارد.`


    /*
     * ارسال SMS
     */
    const response = await $fetch(
      'https://api.ahuan.ir/api/Auth/Send-Sms',
      {
        method: 'POST',

        body: {
          mobile,
          sms: smsText
        }
      }
    )


    // console.log(
    //   'International cancellation SMS:',
    //   response
    // )


    toast.success(
      'درخواست کنسلی شما با موفقیت ارسال شد.'
    )


    /*
     * بستن Modal
     */
    internationalCancelModalOpen.value = false

    internationalCancelRow.value = null

  }
  catch (error) {

    console.error(
      'Send international cancellation SMS error:',
      error
    )


    internationalCancelError.value =
      'ارسال درخواست کنسلی با خطا مواجه شد.'
  }
  finally {

    internationalCancelSubmitting.value = false
  }
}
function getPassportIssueYearOptions(){
  const years=[]
  const currentYear=new Date().getFullYear()

  for(
    let year=currentYear;
    year>=1920;
    year--
  ){
    years.push({
      label:String(year),
      value:String(year)
    })
  }

  return years
}

function getPassportExpireYearOptions(){
  const years=[]
  const currentYear=new Date().getFullYear()

  for(
    let year=currentYear;
    year<=currentYear+15;
    year++
  ){
    years.push({
      label:String(year),
      value:String(year)
    })
  }

  return years
}

const passportIssueYearOptions=
  getPassportIssueYearOptions()

const passportExpireYearOptions=
  getPassportExpireYearOptions()
const BANK_REFUND_API='https://panel.ahuan.ir/api/Refund'
const SAFAR_CARD_RESTORE_API=''

const CANCELLATION_STATUS={
  IDLE:'idle',
  PENALTY_CHECKED:'penalty-checked',
  PROCESSING:'processing',
  PROVIDER_CANCELLED:'provider-cancelled',
  SETTLEMENT_PENDING:'settlement-pending',
  SUCCESS:'success',
  FAILED:'failed',
  MANUAL_REVIEW:'manual-review'
}

function openOrderDetails(contract) {
  if (!contract) return

  selectedContract.value = contract
  detailsModalOpen.value = true
  void loadSepehranContractTicketInfo(contract)
  void loadAirtourContractTicketInfo(contract)

  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function closeOrderDetails() {
  closeTicketDownloadModal()
  closeSepehranAirlineTicketModal()
  ++sepehranInfoSequence
  sepehranInfoLoading.value=false
  sepehranInfoByFlight.value={}
  sepehranInfoError.value=''
  ++airtourInfoSequence
  airtourInfoLoading.value=false
  airtourInfoByFlight.value={}
  airtourInfoError.value=''
  detailsModalOpen.value = false
  selectedContract.value = null

  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

const selectedContractFlights = computed(() => {
  return Array.isArray(
    selectedContract.value?.contractFlights
  )
    ? selectedContract.value.contractFlights
    : []
})

const selectedContractPassengers = computed(() => {
  return Array.isArray(
    selectedContract.value?.contractPassengers
  )
    ? selectedContract.value.contractPassengers
    : []
})


const selectedContractRoutes = computed(() => {
  const contract = selectedContract.value

  if (!contract) return []

  const routes = Array.isArray(contract.contractRoutes)
    ? contract.contractRoutes
    : []

  const hotels = Array.isArray(contract.contractHotels)
    ? contract.contractHotels
    : []

  const snappHotels = hotels.filter(hotel =>
    String(hotel?.source || '')
      .trim()
      .toUpperCase() === 'SNAPPTRIP'
  )

  const normalRoutes = routes.filter(route =>
    String(route?.source || '')
      .trim()
      .toUpperCase() !== 'SNAPPTRIP'
  )

  const mappedSnappHotels = snappHotels.map(hotel => {
    let description = null

    try {
      description =
        typeof hotel.description === 'string'
          ? JSON.parse(hotel.description)
          : hotel.description
    } catch {
      description = null
    }

    const savedPrice = Number(description?.totalPrice)

    return {
      ...hotel,
      roomType: hotel.roomName,
      stayNights: hotel.nights,
      cityNameFarsi: hotel.cityName,
      price:
        Number.isFinite(savedPrice) && savedPrice > 0
          ? savedPrice
          : Number(hotel.price ?? hotel.totalPrice ?? 0),
      reservationCode:
        description?.reservationCode ??
        description?.response?.reservation_code ??
        contract.mainContractNo ??
        null,
      reservationStatus:
        description?.status ??
        description?.response?.state ??
        null,
      bookingDescription: description
    }
  })

  return [...normalRoutes, ...mappedSnappHotels]
})


function getPassengerCount(contract) {
  const passengers = Array.isArray(
    contract?.contractPassengers
  )
    ? contract.contractPassengers
    : []

  if (passengers.length) {
    return passengers.length
  }

  return Number(
    contract?.passengersNo || 0
  )
}


function getRouteCountTitle(contract) {
  if (!contract) return '-'
  if (isBusContract(contract)) {
    const buses = Array.isArray(contract.contractBuses) ? contract.contractBuses : []
    const uniqueRoutes = new Set(buses.map(bus => [
      bus.providerCode || '', bus.providerMoveCode || '', bus.direction ?? '',
      bus.orgCityName || '', bus.dstCityName || '', bus.date || '', bus.time || ''
    ].join('|')))
    return `${uniqueRoutes.size} مسیر`
  }

  const flights = Array.isArray(contract.contractFlights)
    ? contract.contractFlights
    : []

  const routes = Array.isArray(contract.contractRoutes)
    ? contract.contractRoutes
    : []

  const hotels = Array.isArray(contract.contractHotels)
    ? contract.contractHotels
    : []

  // قرارداد هتل
  if (contract.hotel === true || isHotelContract(contract)) {
    const stays = [
      ...routes,
      ...hotels
    ]

    const totalNights = stays.reduce((total, stay) => {
      const nights = Number(
        stay.stayNights ?? stay.nights
      )

      if (Number.isFinite(nights) && nights >= 0) {
        return total + nights
      }

      // محاسبه از تاریخ ورود و خروج در صورت نبود تعداد شب
      if (stay.checkIn && stay.checkOut) {
        const start = Date.parse(stay.checkIn)
        const end = Date.parse(stay.checkOut)

        if (Number.isFinite(start) && Number.isFinite(end)) {
          return total + Math.max(
            0,
            Math.round((end - start) / 86400000)
          )
        }
      }

      return total
    }, 0)

    return `${toPersianDigits(totalNights)} شب`
  }

  // قرارداد پرواز
  const count = flights.length || routes.length

  if (count === 1) return 'تک مسیر'
  if (count === 2) return 'رفت و برگشت'
  if (count > 2) return `${toPersianDigits(count)} مسیر`

  return 'مسیر ثبت نشده'
}


function isCancelledTicketStatus(value) {
  return ['cancel', 'cancelled', 'canceled'].includes(
    String(value ?? '').trim().toLowerCase()
  )
}

function getContractStatusTitle(contract) {
  if (
    isCancelledTicketStatus(contract?.confirmStatus) ||
    isCancelledTicketStatus(contract?.ticketStatus)
  ) {
    return 'لغو شده'
  }

  const status = String(
    contract?.confirmStatus ||
    contract?.ticketStatus ||
    ''
  )
    .trim()
    .toLowerCase()

  if (
    status === 'confirm' ||
    status === 'confirmed'
  ) {
    return 'صادر شده'
  }

  if (
    status.includes('temp')
  ) {
    return 'در انتظار تکمیل'
  }

  if (
    status.includes('cancel')
  ) {
    return 'لغو شده'
  }

  return status || '-'
}

function isBusContract(contract) {
  return Boolean(
    (Array.isArray(contract?.contractBuses) && contract.contractBuses.length > 0) ||
    ['اتوبوس', 'BUS'].includes(String(contract?.travelVehicle || '').trim().toUpperCase())
  )
}

function isFlightContract(contract) {
  if (isBusContract(contract)) return false
  return Boolean(
    contract?.ticket === true ||
    (
      Array.isArray(
        contract?.contractFlights
      ) &&
      contract.contractFlights.length
    ) ||
    String(contract?.travelVehicle || '').trim() === 'هواپیما'
  )
}

function getContractServiceType(contract) {
  if (isBusContract(contract)) return 'بلیت اتوبوس'
  if (contract?.hotel === true) {
    return 'هتل'
  }

  if (contract?.tour === true) {
    return 'تور'
  }

  if (isFlightContract(contract)) {
    return getFlightOrderType(contract)
  }

  if (contract?.visa === true) {
    return 'ویزا'
  }

  if (contract?.insurance === true) {
    return 'بیمه'
  }

  return '-'
}

const getFlightOrderType = (contract) => {
  const flights = Array.isArray(contract?.contractFlights)
    ? contract.contractFlights
    : []

  if (!flights.length) {
    return 'پرواز'
  }

  const suppliers = flights.map(flight =>
    String(flight?.flightSupplier || '')
      .trim()
      .toUpperCase()
  )

  if (suppliers.includes('PARTO')) {
    return 'پرواز خارجی'
  }

  if (suppliers.includes('NIRA')) {
    return 'پرواز داخلی'
  }

  return 'پرواز'
}
function formatContractDate(value) {
  if (!value) return '-'

  const date = new Date(
    String(value).includes('T')
      ? String(value)
      : `${value}T00:00:00`
  )

  if (Number.isNaN(date.getTime())) {
    return String(value)
  }

  return date.toLocaleDateString(
    'fa-IR-u-ca-persian',
    {
      year:'numeric',
      month:'long',
      day:'numeric'
    }
  )
}

function getPersianWeekday(value) {
  if (!value) return '-'

  const date = new Date(
    String(value).includes('T')
      ? String(value)
      : `${value}T00:00:00`
  )

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return date.toLocaleDateString(
    'fa-IR',
    {
      weekday:'long'
    }
  )
}

function getPassengerTypeTitle(value) {
  const type = String(value || '')
    .trim()
    .toUpperCase()

  if (
    type === 'ADL' ||
    type === 'AD'
  ) {
    return 'بزرگسال'
  }

  if (
    type === 'CHD' ||
    type === 'CH'
  ) {
    return 'کودک'
  }

  if (
    type === 'INF' ||
    type === 'IN'
  ) {
    return 'نوزاد'
  }

  return type || '-'
}

function getPassengerFullName(passenger) {
  return [
    passenger?.fName ||
    passenger?.firstName,
    passenger?.lName ||
    passenger?.lastName
  ]
    .filter(Boolean)
    .join(' ')
    .trim() || '-'
}

function parseJsonValue(value){
  let result=value

  for(let index=0;index<3;index++){
    if(typeof result!=='string') break

    const normalized=result.trim()

    if(!normalized) return null

    try{
      result=JSON.parse(normalized)
    }catch{
      return result
    }
  }

  return result
}
function canDownloadHotelVoucher(passenger){
  return Boolean(
    passenger?.voucherUrl||
    passenger?.hotelVoucherUrl||
    passenger?.voucherFile||
    selectedContract.value?.voucherUrl
  )
}
function downloadHotelVoucher(){

  const contractId=
    Number(
      selectedContract.value?.id||0
    )

  if(!contractId){
    toast.error(
      'شناسه قرارداد یافت نشد.'
    )
    return
  }

  const encodedContractId=
    window.btoa(
      String(contractId)
    )

  navigateTo(
    `/downloadticket/${encodedContractId}`
  )
}

function extractTicketEntries(value){
  const text=String(value||'')
    .replace(/\r?\n/g,' ')
    .trim()

  if(!text) return[]

  const matches=[
    ...text.matchAll(
      /([A-Z0-9' -]+\/[A-Z0-9' -]+?)\s*[=:]\s*(\d{10,14})/gi
    )
  ]

  if(matches.length){
    return matches.map(item=>({
      passengerName:String(item[1]||'')
        .trim()
        .toUpperCase(),
      ticketNumber:String(item[2]||'')
        .trim()
    }))
  }

  return(
    text.match(/\b\d{10,14}\b/g)||[]
  ).map(ticketNumber=>({
    passengerName:'',
    ticketNumber
  }))
}

function normalizePassengerLatinName(passenger){
  return[
    passenger?.lName,
    passenger?.fName
  ]
    .filter(Boolean)
    .join('/')
    .replace(/\s+/g,'')
    .toUpperCase()
}

function readFlightDocument(flight){
  const parsed=parseJsonValue(
    flight?.flightJson
  )

  if(
    parsed&&
    typeof parsed==='object'&&
    !Array.isArray(parsed)
  ){
    return parsed
  }

  return{
    version:1,
    payment:null,
    issue:null,
    cancellations:[],
    updatedAt:new Date().toISOString()
  }
}

function writeFlightDocument(
  flight,
  documentValue
){
  documentValue.version=Number(
    documentValue?.version||1
  )

  documentValue.updatedAt=
    new Date().toISOString()

  flight.flightJson=
    JSON.stringify(documentValue)
}

function getFlightTicketEntries(flight){
  const parsed=parseJsonValue(
    flight?.flightJson
  )

  if(!parsed) return[]

  const documents=Array.isArray(parsed)
    ?parsed
    :[parsed]

  const entries=[]

  for(const documentValue of documents){
    const issueTicketNumbers=
      Array.isArray(
        documentValue?.issue?.ticketNumbers
      )
        ?documentValue.issue.ticketNumbers
        :[]

    for(const value of issueTicketNumbers){
      entries.push(
        ...extractTicketEntries(value)
      )
    }

    const legacyValues=[
      documentValue?.Tickets,
      documentValue?.tickets,
      ...(Array.isArray(
        documentValue?.AirNRSTICKETS
      )
        ?documentValue.AirNRSTICKETS.map(
            item=>item?.Tickets
          )
        :[]),
      ...(Array.isArray(
        documentValue?.issue?.response?.AirNRSTICKETS
      )
        ?documentValue.issue.response.AirNRSTICKETS.map(
            item=>item?.Tickets
          )
        :[])
    ]

    for(const value of legacyValues){
      if(!value) continue

      entries.push(
        ...extractTicketEntries(value)
      )
    }
  }

  return entries.filter(
    (item,index,list)=>
      list.findIndex(
        other=>
          other.ticketNumber===
          item.ticketNumber
      )===index
  )
}

function getPassengerTicketNumber(
  passenger,
  flight,
  passengerIndex,
  flightIndex
){
  const provider = normalizeFlightProvider(
  flight?.flightSupplier ||
  flight?.provider
)

if (provider === 'PARTO') {
  // flightJson از API به‌صورت string می‌آید.
  const documentValue = parseJsonValue(
    flight?.flightJson
  )

  const issue = documentValue?.issue

  const customers =
    issue?.response
      ?.booking
      ?.travelItinerary
      ?.itineraryInfo
      ?.customerInfoes || []

  const normalizeName = value =>
    String(value || '')
      .trim()
      .replace(/\s+/g, '')
      .toUpperCase()

  const firstName = normalizeName(
    passenger?.fName ||
    passenger?.firstName
  )

  const lastName = normalizeName(
    passenger?.lName ||
    passenger?.lastName
  )

  // ابتدا شماره بلیت را بر اساس نام مسافر پیدا می‌کنیم.
  const matchedCustomer = customers.find(item => {
    const name = item?.customer?.paxName

    return (
      normalizeName(name?.passengerFirstName) === firstName &&
      normalizeName(name?.passengerLastName) === lastName
    )
  })

  const ticketNumber =
    matchedCustomer?.eTicketNumbers?.[0]?.eTicketNumber ||
    matchedCustomer?.eTickets

  if (ticketNumber) {
    return String(ticketNumber).trim()
  }

  // اگر اطلاعات تفکیکی مسافران موجود نبود،
  // از آرایه شماره‌بلیت‌های ذخیره‌شده استفاده کن.
  const fallbackTicket =
    issue?.ticketNumbers?.[passengerIndex]

  if (fallbackTicket) {
    return String(fallbackTicket).trim()
  }
}
  const directTicket=
    flightIndex===0
      ?(
          passenger?.goTicketNumber||
          passenger?.ticketNumber||
          flight?.ticketNumber
        )
      :(
          passenger?.retTicketNumber||
          passenger?.ticketNumber||
          flight?.ticketNumber
        )

  if(directTicket){
    return String(directTicket).trim()
  }

  const entries=
    getFlightTicketEntries(flight)

  const normalizedName=
    normalizePassengerLatinName(passenger)

  const matchedByName=
    entries.find(item=>{
      const entryName=String(
        item?.passengerName||''
      )
        .replace(/\s+/g,'')
        .toUpperCase()

      return(
        normalizedName&&
        entryName&&
        (
          entryName.includes(normalizedName)||
          normalizedName.includes(entryName)
        )
      )
    })

  return String(
    matchedByName?.ticketNumber||
    entries?.[passengerIndex]?.ticketNumber||
    ''
  ).trim()
}
function buildPassportDate({
  year,
  month,
  day
}){
  const y=Number(year)
  const m=Number(month)
  const d=Number(day)

  if(!y||!m||!d){
    return null
  }

  const date=new Date(
    y,
    m-1,
    d
  )

  if(
    Number.isNaN(date.getTime())||
    date.getFullYear()!==y||
    date.getMonth()!==m-1||
    date.getDate()!==d
  ){
    return null
  }

  return[
    String(y).padStart(4,'0'),
    String(m).padStart(2,'0'),
    String(d).padStart(2,'0')
  ].join('-')
}
function normalizeFlightProvider(value){
  const provider=String(value||'')
    .trim()
    .toUpperCase()

  if(provider==='NRS') return'NIRA'
  if(provider==='W5') return'MAHAN'
  if(provider==='IS') return'SEPEHRAN'
  if(provider==='B9') return'AIRTOUR'

  return provider
}

function normalizePaymentType(value){
  const type=String(value||'')
    .trim()
    .toLowerCase()

  return type==='agancy'
    ?'agency'
    :type
}
function extractValue(payload){
  if(payload==null)return''

  if(typeof payload==='object'){
    if(
      'target' in payload&&
      payload.target?.value!=null
    ){
      return payload.target.value
    }

    if(
      'value' in payload&&
      payload.value!=null
    ){
      return payload.value
    }
  }

  return payload
}
function getCancellationList(documentValue){
  return Array.isArray(
    documentValue?.cancellations
  )
    ?documentValue.cancellations
    :[]
}

function getTicketCancellation(
  flight,
  ticketNumber
){
  return getCancellationList(
    readFlightDocument(flight)
  ).find(
    item=>
      String(item?.ticketNumber)===
      String(ticketNumber)
  )||null
}

function upsertCancellation(
  documentValue,
  cancellation
){
  const list=[
    ...getCancellationList(
      documentValue
    )
  ]

  const index=list.findIndex(
    item=>
      String(item?.ticketNumber)===
      String(cancellation?.ticketNumber)
  )

  if(index>=0){
    list.splice(
      index,
      1,
      {
        ...list[index],
        ...cancellation
      }
    )
  }else{
    list.push(cancellation)
  }

  documentValue.cancellations=list
}


// استرداد وجه بانکی/سفرکارت اتوبوس عمداً تا اضافه شدن busJson غیرفعال است.
const BUS_CUSTOMER_SETTLEMENT_ENABLED = false
const BUS_API = 'https://api.ahuan.ir/api/nira-bus'
const busCancelModalOpen = ref(false)
const busCancelLoading = ref(false)
const busCancelSubmitting = ref(false)
const busCancelError = ref('')
const busCancelPreview = ref(null)
const busCancelRow = ref(null)
const busCancelAll = ref(false)
const busCancelTargetCount = ref(0)
const busCancelledLocally = ref(new Set())
const busCancelBusy = computed(() => busCancelLoading.value || busCancelSubmitting.value)

function busValue(...values) { return values.find(v => v !== null && v !== undefined && String(v).trim() !== '') ?? '' }
function getBusIdentifiers(contract, row, requirePnr = false) {
  const bus = row?.bus || contract?.contractBuses?.[0] || {}
  const passenger = row?.passenger || contract?.contractPassengers?.[0] || {}
  const origin = String(busValue(bus.origin, bus.originCode, bus.orgCityCode, bus.originAMSCode, bus.tripOrigin, bus.providerOrigin, contract?.originCode)).trim()
  const co = String(busValue(bus.companyCode, bus.co, bus.providerCompanyCode, bus.providerCode, contract?.companyCode)).trim()
  const pnr = String(busValue(bus.pnr, bus.PNR, bus.providerPNR, passenger.goTicketPNR, passenger.ticketPNR, contract?.pnr, contract?.PNR, contract?.providerPNR)).trim()
  if (!origin || !co) throw new Error('Bus penalty identifiers missing: origin or co')
  if (requirePnr && !pnr) throw new Error('Bus refund identifier missing: PNR')
  return { origin, co, pnr }
}
const busTicketRows = computed(() => {
  const contract = selectedContract.value
  if (!isBusContract(contract)) return []
  const buses = Array.isArray(contract?.contractBuses) ? contract.contractBuses : []
  const passengers = Array.isArray(contract?.contractPassengers) ? contract.contractPassengers : []
  return passengers.map((p, i) => {
    const bus = buses[0] || {}
    const number = String(p.goTicketNumber || '').trim()
    const key = `bus-${contract?.id}-${p.id ?? i}`
    const rawStatus = String(p.goTicketStatus || contract?.ticketStatus || '').trim().toUpperCase()
    const cancelled = busCancelledLocally.value.has(key) || /CANCEL|REFUND|لغو|استرداد/.test(rawStatus)
    const status = cancelled ? 'لغو شده' : number ? 'صادر شده' : 'در انتظار صدور'
    return {
      key, bus, passenger: p, passengerName: [p.fName, p.lName].filter(Boolean).join(' ') || '-',
      origin: bus.orgCityName || bus.originName || bus.tripOriginName || bus.originCity || bus.origin || '-',
      destination: bus.dstCityName || bus.destinationName || bus.selectedDestinationName || bus.destinationCity || bus.destination || '-',
      departureDate: bus.date || bus.departureDate || bus.depDate || bus.moveDate || '-',
      departureTime: bus.time || bus.departureTime || bus.depTime || bus.moveTime || '-',
      company: bus.companyName || bus.busCompanyName || '-',
      ticketNumber: number || '-', seatNo: p.goBusSeatNo || '-',
      amount: Number(p.goTicketPrice || bus.price || 0), status,
      canCancel: Boolean(number && !cancelled)
    }
  })
})
function busFields(row) {
  return [
    { label: 'مبدأ', value: row.origin }, { label: 'مقصد', value: row.destination },
    { label: 'تاریخ حرکت', value: row.departureDate }, { label: 'ساعت حرکت', value: row.departureTime },
    { label: 'شرکت مسافربری', value: row.company }, { label: 'شماره بلیت', value: row.ticketNumber },
    { label: 'شماره صندلی', value: row.seatNo }, { label: 'مبلغ', value: formatPrice(row.amount) }
  ]
}
function downloadBusTicket() {
  const id = selectedContract.value?.id
  if (!id) return toast.error('شناسه قرارداد یافت نشد.')
  navigateTo(`/downloadticket/${window.btoa(String(id))}`)
}
function closeBusCancelModal() {
  if (busCancelBusy.value) return
  busCancelModalOpen.value = false
  busCancelPreview.value = null
  busCancelError.value = ''
}
async function handleBusCancel(row) { await openBusCancel(row, false) }
async function handleBusCancelAll() { await openBusCancel(null, true) }
async function openBusCancel(row, refundAll) {
  if (busCancelBusy.value || busContractUpdatePending.value) return
  const active = busTicketRows.value.filter(x => x.canCancel)
  if (!active.length || (!refundAll && !row?.canCancel)) return
  busCancelAll.value = refundAll
  busCancelRow.value = refundAll ? active[0] : row
  busCancelTargetCount.value = refundAll ? active.length : 1
  busCancelPreview.value = null
  busCancelError.value = ''
  busCancelModalOpen.value = true
  busCancelLoading.value = true
  try {
    const { origin, co } = getBusIdentifiers(selectedContract.value, busCancelRow.value)
    const ticketId = busCancelRow.value.ticketNumber
    if (!ticketId || ticketId === '-') throw new Error('شماره بلیت برای بررسی جریمه یافت نشد.')
    const response = await $fetch(`${BUS_API}/penalty`, { method: 'GET', query: { origin, co, ticketId } })
    if (response?.error && String(response.error).toLowerCase() !== 'no error') throw new Error(String(response.error))
    const data = response?.data
    if (!data || ![data.fare, data.penalty, data.cashPayment].every(v => v !== null && v !== undefined && Number.isFinite(Number(v)))) throw new Error('پاسخ جریمه معتبر نیست.')
    const count = busCancelTargetCount.value
    // Penalty for one ticket is the same for each active ticket in the PNR, per provider contract.
    busCancelPreview.value = {
      fare: Number(data.fare) * count,
      penalty: Number(data.penalty) * count,
      cashPayment: Number(data.cashPayment) * count
    }
  } catch (error) {
    console.error('Bus penalty failed:', error)
    busCancelError.value = 'دریافت جریمه کنسلی ناموفق بود. لطفاً دوباره تلاش کنید.'
  } finally { busCancelLoading.value = false }
}
// پس از تأیید کنسلی توسط شرکت مسافربری، وضعیت بلیت‌ها در قرارداد آهوان ثبت می‌شود.
// بازگشت وجه بانکی و سفرکارت عمداً در این مسیر فراخوانی نمی‌شود.
const busContractUpdatePending = ref(false)
function buildCancelledBusContract(contract, affectedRows) {
  const updated = structuredClone(toRaw(contract))
  const passengers = Array.isArray(updated.contractPassengers) ? updated.contractPassengers : []
  const ids = new Set(affectedRows.map(x => String(x.passenger?.id ?? '')))
  const ticketNumbers = new Set(affectedRows.map(x => String(x.ticketNumber ?? '').trim()))
  let changed = 0
  for (const passenger of passengers) {
    if (ids.has(String(passenger.id ?? '')) || ticketNumbers.has(String(passenger.goTicketNumber ?? '').trim())) {
      passenger.goTicketStatus = 'cancelled'
      changed++
    }
  }
  if (changed !== affectedRows.length) throw new Error('Bus contract passenger matching failed')
  updated.reduceFlightLoad = 0
  updated.reduceHotelLoad = 0
  const issued = passengers.filter(p => String(p.goTicketNumber || '').trim())
  if (issued.length && issued.every(p => String(p.goTicketStatus || '').trim().toLowerCase() === 'cancelled')) {
    updated.ticketStatus = 'cancelled'
    updated.confirmStatus = 'cancelled'
  }
  return updated
}
async function saveCancelledBusContract(contract, affectedRows) {
  const payload = buildCancelledBusContract(contract, affectedRows)
  const response = await updateCancelledContract(payload)
  // قرارداد آپدیت‌شده را از پاسخ سرور یا payload برمی‌داریم.
  const result = response && typeof response === 'object' && response.id ? response : payload
  selectedContract.value = result
  const index = contracts.value.findIndex(item => String(item?.id) === String(result.id))
  if (index >= 0) contracts.value.splice(index, 1, result)
  return result
}
async function confirmBusCancel() {
  if (!busCancelPreview.value || busCancelBusy.value || busContractUpdatePending.value) return
  busCancelSubmitting.value = true
  busCancelError.value = ''
  let providerConfirmed = false
  let affected = []
  try {
    const contract = selectedContract.value
    const row = busCancelRow.value
    const { origin, co, pnr } = getBusIdentifiers(contract, row, true)
    affected = busCancelAll.value ? busTicketRows.value.filter(x => x.canCancel) : [row]
    if (!affected.length) throw new Error('No cancellable bus tickets')
    const payload = { origin, co, PNR: pnr, TicketID: busCancelAll.value ? '' : row.ticketNumber, refundAll: busCancelAll.value }
    const response = await $fetch(`${BUS_API}/refund`, { method: 'POST', body: payload })
    const errorText = String(response?.error || '').trim()
    if (errorText && errorText.toLowerCase() !== 'no error') throw new Error(errorText)
    if (response?.success === false || response?.data?.success === false || response?.data?.isSuccess === false || response?.data?.statusCode === '0') throw new Error('Nira bus refund rejected')
    const operationStatus = String(response?.operationStatus ?? '').trim().toLowerCase()
    const requiresReconciliation = response?.requiresReconciliation === true
    const providerError = String(response?.data?.err ?? '').trim().toLowerCase()
    if (providerError && providerError !== 'no error') throw new Error(String(response.data.err))
    if (operationStatus && operationStatus !== 'completed') throw new Error(`Bus refund status: ${operationStatus}`)
    if (requiresReconciliation) throw new Error('Bus refund requires reconciliation')
    const confirmed = operationStatus === 'completed' || response?.success === true || response?.data?.success === true || response?.data?.isSuccess === true || response?.data?.statusCode === '1'
    if (!confirmed) throw new Error('Bus refund success not confirmed')
    providerConfirmed = true
    // بلافاصله پس از موفقیت کنسلی، از ارسال دوباره refund جلوگیری می‌کنیم.
    busContractUpdatePending.value = true
    const keys = new Set(busCancelledLocally.value)
    for (const item of affected) keys.add(item.key)
    busCancelledLocally.value = keys
    await saveCancelledBusContract(contract, affected)
    busContractUpdatePending.value = false
    busCancelModalOpen.value = false
    busCancelPreview.value = null
    toast.success('کنسلی بلیت اتوبوس با موفقیت انجام شد.')
  } catch (error) {
    console.error(providerConfirmed ? 'Bus contract update failed after provider cancellation:' : 'Bus cancellation failed:', error)
    busCancelError.value = providerConfirmed
      ? 'کنسلی انجام شد، اما ثبت وضعیت سفارش ناموفق بود. لطفاً با پشتیبانی تماس بگیرید.'
      : 'کنسلی بلیت اتوبوس ناموفق بود. لطفاً وضعیت بلیت را بررسی کنید.'
  } finally { busCancelSubmitting.value = false }
}

// --- تعامل با وب‌سرویس سپهران ---
// پس از Cancel معتبر با وضعیت Pending، Refund به‌صورت خودکار ارسال می‌شود.
const SEPEHRAN_CANCEL_TEST_ENABLED = true
const SEPEHRAN_ZERO_PENALTY = false // استرداد عادی؛ درخواست معافیت از جریمه نیست
const SEPEHRAN_API = 'https://api.ahuan.ir/api/Sepehran'
const sepehranInfoByFlight = ref({})
const sepehranInfoLoading = ref(false)
const sepehranInfoError = ref('')
let sepehranInfoSequence = 0
const sepehranAirlineTicketModal = ref(false)
const sepehranAirlineTicketLoading = ref(false)
const sepehranAirlineTicketError = ref('')
const sepehranAirlineTicketRow = ref(null)
let sepehranAirlineTicketSequence = 0
const sepehranReviewLocks = ref(new Set())
const sepehranText = value => String(value ?? '').trim()
const sepehranCode = value => sepehranText(value).toUpperCase()
const sepehranFlightNumber = value => sepehranText(value).replace(/^0+(?=\d)/, '')
const sepehranProfileFlightKey = (flight,index) => sepehranText(flight?.id ?? index)
const isSepehranFlight = flight => normalizeFlightProvider(flight?.flightSupplier || flight?.provider) === 'SEPEHRAN'
function getSepehranProfileReference(flight) {
  const doc = readFlightDocument(flight)
  const refs = [
    doc.providerPnr, doc.referenceId, doc.issue?.referenceId, doc.issue?.sepehran?.referenceId,
    doc.issue?.reservationPnr, doc.reserveResponse?.referenceId
  ].map(sepehranText).filter(Boolean)
  const fallback = sepehranText(flight?.pnr)
  const reference = refs[0] || (/^\d+$/.test(fallback) ? fallback : '')
  if (!/^\d+$/.test(reference) || /^0+$/.test(reference) || refs.some(ref=>ref!==reference))
    throw new Error('مرجع رزرو سپهران در flightJson معتبر نیست.')
  return reference
}
async function fetchSepehranProfileTicketInfo(reference) {
  const raw = await $fetch(SEPEHRAN_API + '/ticket-info', {method:'POST',body:{reference}})
  const data = unwrapApiResponse(raw)
  if (data?.success !== true || sepehranText(data.reference)!==reference ||
      sepehranCode(data.currency)!=='IRR' || !Array.isArray(data.flights) || !Array.isArray(data.passengers))
    throw new Error(data?.message || 'اطلاعات بلیت سپهران معتبر نیست.')
  return data
}
function sepehranProfilePax(type) {
  const v=sepehranCode(type)
  if (['AD','ADL','ADT','ADULT','1'].includes(v)) return 'AD'
  if (['CH','CHD','CHILD','2'].includes(v)) return 'CH'
  if (['IN','INF','INFANT','3'].includes(v)) return 'IN'
  return ''
}
function getSepehranProfileRoutes(flight, data) {
  const doc=readFlightDocument(flight)
  const paired=doc.isRoundTrip===true
  const expected=[
    {origin:flight.origin||doc.origin,destination:flight.destination||doc.destination,
      number:flight.flightNumber||doc.flightNumber,ref:paired?doc.outboundOfferId:doc.meta?.offerId||doc.id},
    ...(paired?[{origin:doc.returnOrigin,destination:doc.returnDestination,number:doc.returnFlightNumber,ref:doc.returnOfferId}]:[])
  ]
  if (data.flights.length!==expected.length) throw new Error('تعداد مسیرهای بلیت سپهران با قرارداد مطابقت ندارد.')
  return expected.map(route=>{
    const candidates=data.flights.filter(f=>
      sepehranCode(f.origin)===sepehranCode(route.origin)&&
      sepehranCode(f.destination)===sepehranCode(route.destination)&&
      sepehranFlightNumber(f.flightNumber)===sepehranFlightNumber(route.number)&&
      (!route.ref||sepehranText(f.refNumber)===sepehranText(route.ref)))
    if(candidates.length!==1||!sepehranText(candidates[0].refNumber))
      throw new Error('تطبیق مسیر پرواز سپهران با قرارداد امکان‌پذیر نیست.')
    return candidates[0]
  })
}
function isSepehranLiveCancelled(person,coupon) {
  return [person?.ticketStatus,person?.refundStatus,coupon?.ticketStatus,coupon?.status,coupon?.segmentStatus]
    .map(sepehranCode).some(s=>['REFUNDED','CANCELLED','CANCELED','VOIDED','استرداد شده','لغو شده','کنسل شده','مسترد شده'].includes(s))
}
function isSepehranLiveCancellable(person,coupon) {
  const statuses=[person?.ticketStatus,coupon?.ticketStatus].map(sepehranCode)
  const closed=[coupon?.usedStatus,coupon?.segmentStatus,coupon?.status].map(sepehranCode)
  return statuses.some(s=>['CONFIRMED','TICKETED','ISSUED','OPEN FOR USE','OPENFORUSE'].includes(s))&&
    !isSepehranLiveCancelled(person,coupon)&&
    !closed.some(s=>['USED','FLOWN','CHECKEDIN','CHECKED IN','CLOSED'].includes(s))
}
function getSepehranProfileRows(contract,flight,flightIndex,data) {
  const doc=readFlightDocument(flight)
  const reference=getSepehranProfileReference(flight)
  if(sepehranText(data.reference)!==reference) throw new Error('مرجع بلیت با رزرو مطابقت ندارد.')
  const routes=getSepehranProfileRoutes(flight,data)
  const paired=routes.length===2
  const people=Array.isArray(contract?.contractPassengers)?contract.contractPassengers:[]
  const seen=new Set()
  const rows=[]
  for(const person of data.passengers){
    const national=sepehranCode(person.nationalCode),passport=sepehranCode(person.passportNumber)
    const matches=people.filter(p=>national?sepehranCode(p.codeMelli||p.nationalCode)===national:
      !!passport&&sepehranCode(p.passportNo||p.passportNumber)===passport)
    if(matches.length!==1||!sepehranProfilePax(person.passengerType)||
       sepehranProfilePax(matches[0].age)!==sepehranProfilePax(person.passengerType))
      throw new Error('هویت مسافر سپهران با قرارداد تطبیق ندارد.')
    const passenger=matches[0]
    const ticketNumber=sepehranText(person.ticketNumber),pnr=sepehranCode(person.airlinePnr)
    if(!/^\d+$/.test(ticketNumber)||!pnr||pnr===reference||!Array.isArray(data.airlinePnrs)||
       !data.airlinePnrs.map(sepehranCode).includes(pnr)||
       !Array.isArray(person.coupons)||person.coupons.length!==1)
      throw new Error('شماره بلیت، PNR ایرلاین یا کوپن سپهران معتبر نیست.')
    const coupon=person.coupons[0]
    const routeIndex=routes.findIndex(route=>sepehranText(route.refNumber)===sepehranText(coupon.flightSegmentRef)&&
      sepehranCode(route.origin)===sepehranCode(coupon.origin)&&
      sepehranCode(route.destination)===sepehranCode(coupon.destination)&&
      sepehranFlightNumber(route.flightNumber)===sepehranFlightNumber(coupon.flightNumber))
    if(routeIndex<0) throw new Error('کوپن بلیت با مسیر سپهران مطابقت ندارد.')
    const route=routes[routeIndex]
    const directions=paired?[routeIndex===0?'go':'ret']:
      ['go','ret'].filter(d=>sepehranText(passenger[d+'TicketNumber'])===ticketNumber||
        [reference,pnr].includes(sepehranCode(passenger[d+'TicketPNR'])))
    if(directions.length!==1) throw new Error('جهت بلیت سپهران در قرارداد مشخص نیست.')
    const direction=directions[0]
    const savedTicket=sepehranText(passenger[direction+'TicketNumber'])
    const savedPnr=sepehranCode(passenger[direction+'TicketPNR'])
    if((savedTicket&&savedTicket!==ticketNumber)||(savedPnr&&![reference,pnr].includes(savedPnr)))
      throw new Error('شماره بلیت یا PNR مسافر با قرارداد مطابقت ندارد.')
    const issued=doc.issue?.passengerTickets||doc.issue?.sepehran?.passengerTickets
    if(Array.isArray(issued)&&issued.length){
      const recorded=issued.filter(t=>String(t.passengerId)===String(passenger.id)&&t.direction===direction)
      if(recorded.length!==1||sepehranText(recorded[0].ticketNumber)!==ticketNumber||
         sepehranCode(recorded[0].airlinePnr)!==pnr)
        throw new Error('بلیت با اطلاعات صدور ذخیره‌شده مطابقت ندارد.')
    }
    const key='SEPEHRAN-'+reference+'-'+ticketNumber+'-'+sepehranText(route.refNumber)
    if(seen.has(key)||rows.some(r=>r.ticketNumber===ticketNumber||
      (r.direction===direction&&String(r.passenger.id)===String(passenger.id))))
      throw new Error('بلیت تکراری در پاسخ سپهران وجود دارد.')
    seen.add(key)
    const cancellation=getTicketCancellation(flight,ticketNumber)
    const cancellationStatus=isSepehranStoredCancelTypeRejection(cancellation,reference,ticketNumber,pnr)
      ?'failed':sepehranText(cancellation?.status).toLowerCase()
    const refundIdentity={ticketNumber,pnr,sepehran:{reference,segmentRef:sepehranText(route.refNumber)}}
    const pendingRefund=getSepehranPendingRefundRecord(cancellation,refundIdentity)
    const confirmedRefund=getSepehranStoredSuccessfulRefund(cancellation,refundIdentity)
    const locked=['processing','provider-review','provider-cancelled','settlement-pending','success','manual-review'].includes(cancellationStatus)||
      sepehranReviewLocks.value.has(key)
    const cancelled=!!confirmedRefund||isSepehranLiveCancelled(person,coupon)||isCancelledTicketStatus(passenger[direction+'TicketStatus'])||
      ['success','provider-cancelled','settlement-pending'].includes(cancellationStatus)
    const departure=sepehranText(route.departureDateTime).replace(' ','T')
    const date=departure.slice(0,10),time=departure.slice(11,16)
    const departureMs=Date.parse(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(departure)&&!/[zZ]|[+-]\d{2}:\d{2}$/.test(departure)?departure+'+03:30':departure)
    const amount=person.totalPrice==null||person.totalPrice===''?NaN:Number(person.totalPrice)
    if(!Number.isFinite(amount)||amount<0||!Number.isFinite(departureMs))
      throw new Error('مبلغ یا تاریخ بلیت سپهران معتبر نیست.')
    rows.push({
      key,flight,passenger,flightIndex:direction==='go'?0:1,contractFlightIndex:flightIndex,direction,
      passengerName:getPassengerFullName(passenger),passengerType:getPassengerTypeTitle(passenger.age),
      origin:route.origin,destination:route.destination,departureDate:formatContractDate(date),departureTime:time,
      flightNumber:sepehranText(route.flightNumber),flightType:flight.charterFlight?'چارتر':'سیستمی',
      airlineName:flight.airlineNameFarsi||flight.airlineName||'سپهران',airlineCode:sepehranCode(route.airlineCode||'IS'),
      amount,ticketNumber,pnr,provider:'SEPEHRAN',canDownload:true,cancellation,cancellationStatus,
      isCancelled:cancelled,canCancel:!cancelled&&!locked&&departureMs>Date.now()&&isSepehranLiveCancellable(person,coupon),
      canResumeSepehranRefund:!!pendingRefund&&!cancelled&&!sepehranReviewLocks.value.has(key),
      canFinalizeSepehranRefund:!!confirmedRefund&&!sepehranReviewLocks.value.has(key),
      sepehranPendingRequestId:pendingRefund?.requestId||'',
      // شماره کوپن در نمونه ticket-info واقعاً null بوده؛ عدد فرضی تولید نمی‌کنیم.
      sepehran:{reference,segmentRef:sepehranText(route.refNumber),couponNumber:sepehranText(coupon.couponNumber),
        itemReference:reference,person,coupon,route}
    })
  }
  return rows.sort((a,b)=>a.flightIndex-b.flightIndex||people.indexOf(a.passenger)-people.indexOf(b.passenger))
}
async function loadSepehranContractTicketInfo(contract) {
  const seq=++sepehranInfoSequence
  sepehranInfoByFlight.value={}
  sepehranInfoError.value=''
  const flights=Array.isArray(contract?.contractFlights)?contract.contractFlights:[]
  const selected=flights.map((flight,index)=>({flight,index})).filter(x=>isSepehranFlight(x.flight))
  sepehranInfoLoading.value=selected.length>0
  if(!selected.length)return
  const seen=new Map()
  const results=await Promise.allSettled(selected.map(async ({flight,index})=>{
    const reference=getSepehranProfileReference(flight)
    if(seen.has(reference))return null // یک رزرو Pair یک درخواست دارد
    const request=fetchSepehranProfileTicketInfo(reference)
    seen.set(reference,request)
    const data=await request
    // قبل از ورود به جدول، پاسخ واقعی با قرارداد تطبیق داده می‌شود.
    getSepehranProfileRows(contract,flight,index,data)
    return {key:sepehranProfileFlightKey(flight,index),data}
  }))
  if(seq!==sepehranInfoSequence)return
  const data={}
  for(const result of results){
    if(result.status==='fulfilled'&&result.value)data[result.value.key]=result.value.data
    else if(result.status==='rejected')sepehranInfoError.value='دریافت اطلاعات بعضی بلیت‌های سپهران ناموفق بود. دوباره تلاش کنید.'
  }
  sepehranInfoByFlight.value=data
  sepehranInfoLoading.value=false
}
async function refreshSepehranProfileRow(row,contract) {
  if(!row?.sepehran||!contract) throw new Error('اطلاعات بلیت سپهران موجود نیست.')
  const flights=Array.isArray(contract.contractFlights)?contract.contractFlights:[]
  const index=flights.findIndex(f=>f===row.flight||(f.id!=null&&String(f.id)===String(row.flight?.id)))
  if(index<0)throw new Error('پرواز در قرارداد پیدا نشد.')
  const flight=flights[index]
  const reference=getSepehranProfileReference(flight)
  const data=await fetchSepehranProfileTicketInfo(reference)
  const live=getSepehranProfileRows(contract,flight,index,data).filter(r=>
    r.ticketNumber===row.ticketNumber&&r.pnr===row.pnr&&r.sepehran.segmentRef===row.sepehran.segmentRef&&
    String(r.passenger.id)===String(row.passenger.id))
  if(live.length!==1)throw new Error('بلیت انتخاب‌شده با پاسخ جدید سپهران مطابقت ندارد.')
  return live[0]
}
function buildSepehranPenaltyPayload(row) {
  const info=row?.sepehran
  if(!/^\d+$/.test(sepehranText(info?.reference))||!row.pnr||!row.ticketNumber)
    throw new Error('اطلاعات مرجع رزرو یا بلیت برای استعلام جریمه ناقص است.')
  // items.reference مرجع رزرو TicketInfo است؛ نه flightSegmentRef.
  const reference=sepehranText(info.reference)
  return {reference,pnr:row.pnr,items:[{
    ticketNumber:row.ticketNumber,couponNumber:info.couponNumber,reference,
    zeroPenalty:SEPEHRAN_ZERO_PENALTY
  }]}
}
function buildSepehranCancelPayload(row) {
  return {reference:row.sepehran.reference,pnr:[row.pnr],tickets:[row.ticketNumber],type:''}
}
// پاسخ قطعی 10244: درخواست به علت نوع نامعتبر رد شده و هیچ بلیتی کنسل نشده است.
// فقط همین نمونه تأییدشده برای باز کردن قفل تلاش مجدد قابل استفاده است.
function isSepehranRejectedCancelType(data,ticketNumber,pnr) {
  return sepehranCode(data?.status)==='FAILED'&&
    sepehranCode(data?.statusCode)==='ERROR'&&
    sepehranText(data?.errorCode)==='10244'&&
    sepehranCode(data?.message||data?.statusMessage)==='INVALID CANCEL TYPE'&&
    sepehranText(data?.ticketNumber)===ticketNumber&&sepehranCode(data?.pnr)===pnr&&
    Array.isArray(data?.cancelledTickets)&&data.cancelledTickets.length===0&&
    data.requestId===''&&data.cancelationDate===null&&data.refundAmount===null
}
function isSepehranStoredCancelTypeRejection(cancellation,reference,ticketNumber,pnr) {
  const result=cancellation?.providerResult
  return sepehranCode(cancellation?.provider)==='SEPEHRAN'&&
    ['provider-review','failed'].includes(sepehranText(cancellation?.status).toLowerCase())&&
    ['cancel-response','cancel-rejected'].includes(result?.stage)&&
    sepehranText(result.reference)===reference&&sepehranText(result.ticketNumber)===ticketNumber&&
    sepehranCode(result.pnr)===pnr&&
    isSepehranRejectedCancelType(result.cancelResponse,ticketNumber,pnr)
}
function readSepehranMoney(value) {
  if(value==null||value===''||typeof value==='boolean'||!Number.isFinite(Number(value))||Number(value)<0)return null
  return Number(value)
}
// فیلدهای واقعی Penalty: successful, errorMessage, totalPenalty, totalRefund.
// چون فقط یک بلیت در items ارسال می‌شود، مبالغ کل همین استعلام مربوط به همان بلیت‌اند.
function parseSepehranPenaltyResponse(raw) {
  const data=unwrapApiResponse(raw)
  if(data?.successful!==true)
    throw new Error(sepehranText(data?.errorMessage)||'استعلام جریمه سپهران ناموفق بود.')
  if(sepehranCode(data.currency)!=='IRR')
    throw new Error('واحد پول جریمه سپهران معتبر نیست.')
  const readTotal=value=>typeof value==='number'||(typeof value==='string'&&value.trim()!=='')
    ?readSepehranMoney(value):null
  const penaltyAmount=readTotal(data.totalPenalty)
  const providerRefundAmount=readTotal(data.totalRefund)
  if(penaltyAmount===null)throw new Error('مبلغ جریمه (totalPenalty) در پاسخ سپهران معتبر نیست.')
  // اگر مبلغ استرداد null باشد، مقدار فرضی یا صفر تولید نمی‌شود.
  return {provider:'SEPEHRAN',penaltyAmount,providerRefundAmount,
    totalFare:readTotal(data.totalFare),totalTax:readTotal(data.totalTax),
    isEstimate:data.isEstimate===true,quotedAt:data.quotedAt??null,
    penalties:Array.isArray(data.penalties)?data.penalties:[],response:data}
}
// پنالتی باید دقیقاً متعلق به بلیت و مسیر انتخاب‌شده باشد.
function validateSepehranPenaltyForRow(preview, row) {
  const items=preview.penalties
  if(items.length!==1)throw new Error('تعداد ردیف‌های جریمه با بلیت انتخاب‌شده مطابقت ندارد.')
  const item=items[0],info=row.sepehran
  if(sepehranText(item?.ticketNumber)!==row.ticketNumber||
    sepehranText(item?.reference)!==info.reference||
    sepehranCode(item?.pnr)!==row.pnr||
    sepehranText(item?.flightRef)!==info.segmentRef||
    sepehranText(item?.couponNumber)!==info.couponNumber||
    sepehranCode(item?.origin)!==sepehranCode(row.origin)||
    sepehranCode(item?.destination)!==sepehranCode(row.destination)||
    sepehranFlightNumber(item?.flightNumber)!==sepehranFlightNumber(row.flightNumber)||
    sepehranCode(item?.currency)!=='IRR'||
    !sepehranProfilePax(item?.passengerType)||
    sepehranProfilePax(item?.passengerType)!==sepehranProfilePax(row.passenger.age))
    throw new Error('اطلاعات پنالتی با بلیت انتخاب‌شده مطابقت ندارد.')
  const sameMoney=(a,b)=>a!==null&&b!==null&&Math.abs(a-b)<0.000001
  if(!sameMoney(readSepehranMoney(item.penalty),preview.penaltyAmount)||
    !sameMoney(readSepehranMoney(item.refundAmount),preview.providerRefundAmount))
    throw new Error('مبالغ جریمه و استرداد با جزئیات پنالتی مطابقت ندارد.')
  const eligible=item.isRefundable===true&&item.isCheckedIn===false&&item.isOnlineCheckedIn===false
  return {...preview,eligible,eligibilityMessage:eligible?'':sepehranText(item.message)||'طبق استعلام سپهران، امکان استرداد این بلیت تأیید نشده است.'}
}
async function fetchSepehranCancellationPreview(row) {
  const live=await refreshSepehranProfileRow(row,selectedContract.value)
  if(!live.canCancel)throw new Error('این بلیت در وضعیت قابل کنسلی قرار ندارد.')
  const payload=buildSepehranPenaltyPayload(live)
  const response=await $fetch(SEPEHRAN_API+'/penalty',{method:'POST',body:payload})
  const preview=validateSepehranPenaltyForRow(parseSepehranPenaltyResponse(response),live)
  return {...preview,row:live,payload}
}
// ساختار واقعی Cancel: Pending / process، بدون خطا و با requestId معتبر.
function parseSepehranCancelResponse(raw,row) {
  const data=unwrapApiResponse(raw)
  const requestId=sepehranText(data?.requestId)
  if(sepehranCode(data?.status)!=='PENDING'||sepehranCode(data?.statusCode)!=='PROCESS'||
    sepehranText(data?.errorCode)!==''||!requestId||
    sepehranCode(data?.currency)!=='IRR'||!row||
    sepehranCode(data?.pnr)!==row.pnr||sepehranText(data?.ticketNumber)!==row.ticketNumber||
    !Array.isArray(data?.cancelledTickets)||data.cancelledTickets.length!==0||
    data.cancelationDate!==null||data.refundAmount!==null)
    throw new Error(sepehranText(data?.message||data?.statusMessage)||'نتیجه Cancel یا requestId برای ارسال Refund معتبر نیست.')
  return {requestId,response:data}
}
// فقط Cancel ثبت‌شده‌ای که Refund آن هنوز ارسال نشده قابل ادامه است.
function getSepehranPendingRefundRecord(cancellation,row) {
  const result=cancellation?.providerResult
  if(sepehranCode(cancellation?.provider)!=='SEPEHRAN'||cancellation?.status!=='provider-review'||
    !['cancel-response','cancel-request-id'].includes(result?.stage)||
    result.refundAttemptedAt||result.refundResponse!=null||
    sepehranText(result.reference)!==row.sepehran.reference||
    sepehranText(result.ticketNumber)!==row.ticketNumber||sepehranCode(result.pnr)!==row.pnr||
    sepehranText(result.segmentRef)!==row.sepehran.segmentRef)return null
  try{
    const pending=parseSepehranCancelResponse(result.cancelResponse,row)
    if(result.requestId!=null&&sepehranText(result.requestId)!==pending.requestId)return null
    return {...result,requestId:pending.requestId}
  }catch{return null}
}
// ساختار قطعی Refund: موفقیت کل درخواست و موفقیت همان شماره بلیت.
function parseSepehranRefundResponse(raw,row) {
  const data=unwrapApiResponse(raw)
  if(data?.success!==true||sepehranCode(data?.statusCode)!=='SUCCESS'||
    sepehranText(data?.errorCode)!==''||sepehranCode(data?.currency)!=='IRR'||
    !Array.isArray(data?.refunds)||data.refunds.length!==1)
    throw new Error(sepehranText(data?.message)||'موفقیت Refund تأیید نشد.')
  const item=data.refunds[0]
  const penalty=readSepehranMoney(item?.penalty),totalPenalty=readSepehranMoney(data.totalPenalty)
  if(sepehranText(item?.ticketNumber)!==row.ticketNumber||item?.isSuccess!==true||
    sepehranCode(item?.statusCode)!=='SUCCESS'||!Number.isSafeInteger(penalty)||
    !Number.isSafeInteger(totalPenalty)||penalty!==totalPenalty)
    throw new Error('موفقیت و جریمه Refund با بلیت انتخاب‌شده مطابقت ندارد.')
  return {penaltyAmount:penalty,response:data}
}
function getSepehranStoredSuccessfulRefund(cancellation,row) {
  const result=cancellation?.providerResult
  if(sepehranCode(cancellation?.provider)!=='SEPEHRAN'||cancellation?.status!=='provider-review'||
    !['refund-response','refund-response-parsed','refund-confirmed','finalize-sent'].includes(result?.stage)||
    sepehranText(result.reference)!==row.sepehran.reference||
    sepehranText(result.ticketNumber)!==row.ticketNumber||sepehranCode(result.pnr)!==row.pnr||
    sepehranText(result.segmentRef)!==row.sepehran.segmentRef)return null
  try{
    const pending=parseSepehranCancelResponse(result.cancelResponse,row)
    if(sepehranText(result.requestId)!==pending.requestId)return null
    const refund=parseSepehranRefundResponse(result.refundResponse,row)
    return {...result,requestId:pending.requestId,penaltyAmount:refund.penaltyAmount}
  }catch{return null}
}
// Refund مبلغ نهایی استرداد را ندارد. مبلغ محاسبه‌شده صرفاً برای ثبت و نمایش است.
function getSepehranCalculatedRefundAmount(row,record,penaltyAmount){
  const quote=record.finalPenaltyResponse||record.penaltyResponse
  const item=Array.isArray(quote?.penalties)&&quote.penalties.length===1?quote.penalties[0]:null
  if(!item||sepehranText(item.ticketNumber)!==row.ticketNumber||
    sepehranText(item.reference)!==row.sepehran.reference||sepehranCode(item.pnr)!==row.pnr||
    sepehranText(item.flightRef)!==row.sepehran.segmentRef)return null
  const amount=readSepehranMoney(row.amount)
  const total=readSepehranMoney(item.total)
  const fare=readSepehranMoney(quote.totalFare),tax=readSepehranMoney(quote.totalTax)
  if(!Number.isSafeInteger(amount)||penaltyAmount>amount||
    (total!=null&&total!==amount)||(fare!=null&&tax!=null&&fare+tax!==amount)||
    (total==null&&(fare==null||tax==null)))return null
  return amount-penaltyAmount
}
// Pair سپهران/ایرتور ممکن است فقط یک contractFlight داشته باشد ولی دو مسیر دارد.
function areAllSepehranContractTicketsCancelled(contract,row){
  const flights=contract?.contractFlights,passengers=contract?.contractPassengers
  if(!Array.isArray(flights)||!flights.length||!Array.isArray(passengers)||!passengers.length)return false
  const paired=flights.some(f=>{
    const d=readFlightDocument(f)
    return d.isRoundTrip===true||!!(d.returnOrigin&&d.returnDestination&&d.returnFlightNumber)
  })
  const directions=flights.length>1||paired?['go','ret']:[row.direction]
  return directions.every(d=>['go','ret'].includes(d)&&passengers.every(p=>isCancelledTicketStatus(p[d+'TicketStatus'])))
}
function sepehranConfirmBlockReason(preview) {
  if(!SEPEHRAN_CANCEL_TEST_ENABLED)return 'ارسال کنسلی سپهران غیرفعال است.'
  if(preview?.provider!=='SEPEHRAN'||preview.eligible!==true)
    return preview?.eligibilityMessage||'قابلیت استرداد بلیت تأیید نشده است.'
  if(preview.penaltyAmount==null||preview.providerRefundAmount==null)
    return 'مبالغ استعلام کامل نیست.'
  return ''
}
function sepehranCanConfirm(preview) {
  return !sepehranConfirmBlockReason(preview)
}
async function openSepehranCancelTicket(row) {
  if(!row?.canCancel||cancelSubmitting.value||cancellingTicketKey.value||cancelModalOpen.value)return
  const contract=selectedContract.value
  cancellingTicketKey.value=row.key
  selectedCancelRow.value=row
  cancelInitialPreview.value=null
  cancelResult.value=null
  cancelError.value=''
  cancelPenalty.value=null
  cancelRefundAmount.value=null
  cancelModalStep.value='loading'
  cancelModalOpen.value=true
  try{
    const preview=await fetchSepehranCancellationPreview(row)
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است.')
    selectedCancelRow.value=preview.row
    cancelPenalty.value=preview.penaltyAmount
    cancelRefundAmount.value=preview.providerRefundAmount
    cancelInitialPreview.value=preview
    cancelModalStep.value='confirm'
  }catch(error){
    cancelError.value=getApiErrorMessage(error,'دریافت جریمه سپهران ناموفق بود.')
    cancelModalStep.value='error'
  }finally{cancellingTicketKey.value=''}
}
async function saveSepehranCancellationReview(contract,row,record,error='',status='provider-review'){
  // search-user این دو فیلد را bool برمی‌گرداند؛ DTO متد Update عدد می‌خواهد.
  // در این مرحله صرفاً flightJson را ثبت می‌کنیم، بدون کاهش load.
  // ابتدا روی کپی پرواز تغییر می‌دهیم تا در صورت 400، بلیت اشتباهاً قفل نشود.
  const draftFlight={...row.flight}
  setTicketCancellationState({row:{...row,flight:draftFlight},status,
    provider:'SEPEHRAN',providerResult:record,error})
  const payload={...contract,reduceFlightLoad:0,reduceHotelLoad:0,
    contractFlights:contract.contractFlights.map(f=>String(f.id)===String(draftFlight.id)?draftFlight:f)}
  const response=await $fetch('https://api.ahuan.ir/api/Contract/update',{
    method:'PUT',body:payload,headers:{'Content-Type':'application/json'},retry:0
  })
  let saved=unwrapApiResponse(response)
  const findSavedFlight=value=>value?.contractFlights?.find(f=>String(f.id)===String(row.flight.id))
  const isSaved=value=>{
    const flight=findSavedFlight(value)
    const state=flight?getTicketCancellation(flight,row.ticketNumber):null
    return String(value?.id)===String(contract.id)&&state?.status===status&&
      state?.providerResult?.stage===record.stage&&
      sepehranText(state.providerResult.reference)===record.reference&&
      sepehranCode(state.providerResult.pnr)===record.pnr&&
      sepehranText(state.providerResult.ticketNumber)===record.ticketNumber&&
      (record.requestId==null||sepehranText(state.providerResult.requestId)===record.requestId)
  }
  // بعضی پاسخ‌های Update فقط موفقیت را برمی‌گردانند؛ در این صورت از سرور بررسی می‌کنیم.
  if(!isSaved(saved)){
    saved=unwrapApiResponse(await $fetch(
      'https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id)),{method:'GET'}))
  }
  if(!isSaved(saved))throw new Error('ثبت وضعیت پیگیری کنسلی در قرارداد تأیید نشد.')
  row.flight.flightJson=findSavedFlight(saved).flightJson
}
// بعد از موفقیت قطعی Refund، فقط بلیت/قرارداد را به‌روزرسانی می‌کنیم.
// هیچ متد بانک، سفرکارت یا تسویه مالی از این مسیر اجرا نمی‌شود.
async function finalizeSepehranRefundContract(contract,row,record){
  const refund=parseSepehranRefundResponse(record.refundResponse,row)
  const pending=parseSepehranCancelResponse(record.cancelResponse,row)
  if(sepehranText(record.requestId)!==pending.requestId)throw new Error('شناسه Refund معتبر نیست.')
  const fresh=unwrapApiResponse(await $fetch(
    'https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id)),{method:'GET'}))
  if(String(fresh?.id)!==String(contract.id)||!Array.isArray(fresh.contractFlights)||!Array.isArray(fresh.contractPassengers))
    throw new Error('قرارداد معتبر دریافت نشد.')
  const flight=fresh.contractFlights.find(f=>String(f.id)===String(row.flight.id))
  if(!flight||getSepehranProfileReference(flight)!==row.sepehran.reference)
    throw new Error('پرواز قرارداد با رزرو سپهران مطابقت ندارد.')
  const stored=getTicketCancellation(flight,row.ticketNumber)
  const storedRecord=getSepehranStoredSuccessfulRefund(stored,row)
  if(!storedRecord||storedRecord.requestId!==record.requestId||storedRecord.penaltyAmount!==refund.penaltyAmount)
    throw new Error('پاسخ موفق Refund ذخیره‌شده برای این بلیت تأیید نشد.')
  const draft=JSON.parse(JSON.stringify(fresh))
  const draftFlight=draft.contractFlights.find(f=>String(f.id)===String(row.flight.id))
  const passenger=draft.contractPassengers.find(p=>String(p.id)===String(row.passenger.id))
  const direction=row.direction
  if(!passenger||!['go','ret'].includes(direction)||
    (sepehranText(passenger[direction+'TicketNumber'])!==''&&sepehranText(passenger[direction+'TicketNumber'])!==row.ticketNumber))
    throw new Error('شماره بلیت مسافر قرارداد معتبر نیست.')
  const amount=getSepehranCalculatedRefundAmount(row,record,refund.penaltyAmount)
  const finalRecord={...storedRecord,...record,stage:'completed',penaltyAmount:refund.penaltyAmount,
    providerRefundAmount:null,calculatedRefundAmount:amount,
    refundAmountSource:amount==null?null:'ticket-total-minus-confirmed-penalty',
    settlementStatus:'pending-manual',completedAt:new Date().toISOString()}
  const documentValue=readFlightDocument(draftFlight)
  upsertCancellation(documentValue,{
    ticketNumber:row.ticketNumber,passengerId:passenger.id,passengerName:row.passengerName,
    provider:'SEPEHRAN',status:'success',providerStatus:'REFUND SUCCESS',
    pnr:row.pnr,origin:row.origin,destination:row.destination,
    penaltyAmount:refund.penaltyAmount,providerRefundAmount:null,calculatedRefundAmount:amount,
    refundAmountSource:finalRecord.refundAmountSource,settlementStatus:'pending-manual',
    providerResult:finalRecord,error:'',completedAt:finalRecord.completedAt,updatedAt:finalRecord.completedAt
  })
  writeFlightDocument(draftFlight,documentValue)
  passenger[direction+'TicketStatus']='cancel'
  // بدون کاهش مجدد ظرفیت در قرارداد؛ تأمین‌کننده قبلاً کنسلی را انجام داده است.
  draft.reduceFlightLoad=0
  draft.reduceHotelLoad=0
  if(areAllSepehranContractTicketsCancelled(draft,row)){
    draft.ticketStatus='cancel'
    draft.confirmStatus='cancel'
  }
  const isFinalized=value=>{
    const f=value?.contractFlights?.find(f=>String(f.id)===String(row.flight.id))
    const p=value?.contractPassengers?.find(p=>String(p.id)===String(row.passenger.id))
    const state=f?getTicketCancellation(f,row.ticketNumber):null
    return String(value?.id)===String(draft.id)&&state?.status==='success'&&
      state?.providerResult?.stage==='completed'&&sepehranText(state.providerResult.requestId)===record.requestId&&
      state?.penaltyAmount===refund.penaltyAmount&&isCancelledTicketStatus(p?.[direction+'TicketStatus'])&&
      sepehranText(value.ticketStatus)===sepehranText(draft.ticketStatus)&&
      sepehranText(value.confirmStatus)===sepehranText(draft.confirmStatus)
  }
  // اگر PUT نهایی نتیجه نامشخص داشت، رکورد قبل از آن را بازنویسی نمی‌کنیم؛
  // پاسخ Refund موفق قبلاً ثبت شده و پس از Refresh می‌توان فقط ثبت قرارداد را ادامه داد.
  record.stage='finalize-sent'
  let saved=unwrapApiResponse(await $fetch('https://api.ahuan.ir/api/Contract/update',{
    method:'PUT',body:draft,headers:{'Content-Type':'application/json'},retry:0
  }))
  if(!isFinalized(saved))saved=unwrapApiResponse(await $fetch(
    'https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id)),{method:'GET'}))
  if(!isFinalized(saved))throw new Error('ثبت نهایی وضعیت کنسلی در قرارداد تأیید نشد.')
  selectedContract.value=saved
  const index=contracts.value.findIndex(c=>String(c.id)===String(saved.id))
  if(index>=0)contracts.value.splice(index,1,saved)
  cancelResult.value={provider:'SEPEHRAN',penaltyAmount:refund.penaltyAmount,providerRefundAmount:null,
    calculatedRefundAmount:amount,settlementPending:true}
  cancelError.value=''
  cancelModalStep.value='success'
}
// اگر پاسخ موفق Refund در نسخه قبل ذخیره شده ولی وضعیت قرارداد هنوز ثبت نشده باشد،
// این دکمه فقط به‌روزرسانی قرارداد را انجام می‌دهد؛ Cancel/Refund تکرار نمی‌شود.
async function confirmSepehranSavedRefund(row){
  const contract=selectedContract.value
  if(!row?.canFinalizeSepehranRefund||!contract||cancelSubmitting.value||cancelModalOpen.value)return
  const record=getSepehranStoredSuccessfulRefund(getTicketCancellation(row.flight,row.ticketNumber),row)
  if(!record)return
  cancelSubmitting.value=true
  selectedCancelRow.value=row
  cancelError.value=''
  cancelResult.value=null
  cancelModalStep.value='loading'
  cancelModalOpen.value=true
  try{await finalizeSepehranRefundContract(contract,row,record)}
  catch(error){
    cancelError.value='Refund قبلاً موفق بوده است، اما ثبت قرارداد تأیید نشد. '+getApiErrorMessage(error,'نیازمند پیگیری')
    cancelModalStep.value='review'
  }finally{cancelSubmitting.value=false}
}
// ثبت مرحله قبل از Refund ضروری است تا کلیک/Refresh باعث استرداد تکراری نشود.
async function sendSepehranRefundForPendingCancel(contract,row,record,saveReview) {
  const result=parseSepehranCancelResponse(record.cancelResponse,row)
  if(record.requestId!=null&&sepehranText(record.requestId)!==result.requestId)
    throw new Error('شناسه درخواست استرداد با پاسخ کنسلی مطابقت ندارد.')
  record.requestId=result.requestId
  record.stage='cancel-request-id'
  await saveReview()
  record.stage='refund-sent'
  record.refundAttemptedAt=new Date().toISOString()
  await saveReview()
  const refundRaw=await $fetch(SEPEHRAN_API+'/refund',{
    method:'POST',body:{requestId:result.requestId},retry:0
  })
  record.refundResponse=unwrapApiResponse(refundRaw)
  record.stage='refund-response'
  await saveReview()
  // فقط موفقیت صریح همان شماره بلیت اجازه ثبت نهایی کنسلی را می‌دهد.
  await finalizeSepehranRefundContract(contract,row,record)
}
function openSepehranRefundConfirmation(row){
  if(!row?.canResumeSepehranRefund||cancelSubmitting.value||cancelModalOpen.value)return
  selectedCancelRow.value=row
  cancelInitialPreview.value=null
  cancelResult.value=null
  cancelError.value=''
  cancelPenalty.value=null
  cancelRefundAmount.value=null
  cancelModalStep.value='refund-confirm'
  cancelModalOpen.value=true
}
// ادامه استرداد درخواست‌های Pending ثبت‌شده در نسخه قبل، بدون ارسال مجدد Cancel.
async function confirmSepehranStoredRefund(){
  const row=selectedCancelRow.value,contract=selectedContract.value
  if(cancelSubmitting.value||!row?.canResumeSepehranRefund||!contract||
    cancelModalStep.value!=='refund-confirm'||sepehranReviewLocks.value.has(row.key))return
  cancelSubmitting.value=true
  cancelError.value=''
  let record=null,liveRow=null,freshContract=null
  const lock=()=>{const keys=new Set(sepehranReviewLocks.value);keys.add(row.key);sepehranReviewLocks.value=keys}
  try{
    // وضعیت ثبت‌شده روی سرور را مجدداً می‌خوانیم، نه وضعیت قدیمی جدول.
    freshContract=unwrapApiResponse(await $fetch(
      'https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id)),{method:'GET'}))
    if(String(freshContract?.id)!==String(contract.id))throw new Error('قرارداد معتبر دریافت نشد.')
    const flight=freshContract.contractFlights?.find(f=>String(f.id)===String(row.flight.id))
    if(!flight||getSepehranProfileReference(flight)!==row.sepehran.reference)
      throw new Error('مرجع رزرو سپهران با قرارداد مطابقت ندارد.')
    liveRow={...row,flight}
    record=getSepehranPendingRefundRecord(getTicketCancellation(flight,row.ticketNumber),liveRow)
    if(!record||record.requestId!==row.sepehranPendingRequestId)
      throw new Error('درخواست استرداد قبلاً پردازش شده یا شناسه آن معتبر نیست؛ Refund تکرار نشد.')
    // پیش از ادامه Pending، وضعیت زنده را هم بررسی کن؛ ممکن است قبلاً خارج از این صفحه Refund شده باشد.
    const live=await refreshSepehranProfileRow(liveRow,freshContract)
    if(live.isCancelled||!live.canResumeSepehranRefund)
      throw new Error('بلیت دیگر در وضعیت قابل ادامه استرداد نیست؛ Refund تکرار نشد.')
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است.')
    lock()
    await sendSepehranRefundForPendingCancel(freshContract,liveRow,record,(error='')=>saveSepehranCancellationReview(freshContract,liveRow,record,error))
  }catch(error){
    if(record&&liveRow&&freshContract&&sepehranReviewLocks.value.has(row.key)){
      if(record.stage!=='finalize-sent')try{await saveSepehranCancellationReview(freshContract,liveRow,record,getApiErrorMessage(error,'نیازمند بررسی'))}catch{}
      cancelError.value='نتیجه استرداد نیازمند بررسی است. '+getApiErrorMessage(error,'خطا در Refund')+' درخواست را تکرار نکنید.'
      cancelModalStep.value='review'
    }else{
      cancelError.value=getApiErrorMessage(error,'Refund ارسال نشد.')
      cancelModalStep.value='error'
    }
  }finally{
    if(liveRow?.flight?.flightJson)row.flight.flightJson=liveRow.flight.flightJson
    cancelSubmitting.value=false
  }
}
// در وضعیت نامشخص، کنسلی را مجدد ارسال نکن. وضعیت داخل flightJson
// ثبت می‌شود؛ وضعیت بلیت فقط پس از موفقیت قطعی Refund تغییر می‌کند و تسویه مالی جداست.
async function confirmSepehranCancelTicket() {
  const row=selectedCancelRow.value,preview=cancelInitialPreview.value,contract=selectedContract.value
  if(cancelSubmitting.value)return
  if(!row||!contract||cancelModalStep.value!=='confirm'||!sepehranCanConfirm(preview)||
     preview.row?.key!==row.key||sepehranReviewLocks.value.has(row.key)){
    cancelError.value=sepehranConfirmBlockReason(preview)||'اطلاعات بلیت یا وضعیت درخواست کنسلی معتبر نیست. درخواست ارسال نشد.'
    cancelModalStep.value='error'
    return
  }
  cancelSubmitting.value=true
  cancelError.value=''
  const record={reference:row.sepehran.reference,pnr:row.pnr,ticketNumber:row.ticketNumber,
    segmentRef:row.sepehran.segmentRef,penaltyResponse:preview.response,stage:'before-cancel'}
  let dispatched=false
  const lock=()=>{const keys=new Set(sepehranReviewLocks.value);keys.add(row.key);sepehranReviewLocks.value=keys}
  const unlock=()=>{const keys=new Set(sepehranReviewLocks.value);keys.delete(row.key);sepehranReviewLocks.value=keys}
  let currentStep='استعلام مجدد بلیت'
  const saveReview=(error='',status='provider-review')=>saveSepehranCancellationReview(contract,row,record,error,status)
  try{
    // پیش از تماس تغییردهنده، دریافت جدید و تطبیق مسیر/مسافر ضروری است.
    const live=await refreshSepehranProfileRow(row,contract)
    if(!live.canCancel)throw new Error('این بلیت دیگر قابل کنسلی نیست.')
    currentStep='استعلام مجدد جریمه'
    const finalPreview=await $fetch(SEPEHRAN_API+'/penalty',{method:'POST',body:buildSepehranPenaltyPayload(live)})
    const finalPenalty=validateSepehranPenaltyForRow(parseSepehranPenaltyResponse(finalPreview),live)
    if(!finalPenalty.eligible)throw new Error(finalPenalty.eligibilityMessage)
    if(finalPenalty.penaltyAmount!==preview.penaltyAmount||finalPenalty.providerRefundAmount!==preview.providerRefundAmount)
      throw new Error('جریمه تغییر کرده است؛ پیش از تأیید، دوباره استعلام بگیرید.')
    const payload=buildSepehranCancelPayload(live)
    record.cancelPayload=payload
    record.finalPenaltyResponse=finalPenalty.response
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است.')
    // اگر ثبت وضعیت قبل از درخواست موفق نشود، Cancel ارسال نمی‌شود.
    currentStep='ثبت وضعیت اولیه قرارداد (Contract/update)'
    await saveReview()
    lock()
    dispatched=true
    currentStep='ارسال درخواست Cancel سپهران'
    record.stage='cancel-sent'
    const raw=await $fetch(SEPEHRAN_API+'/cancel',{method:'POST',body:payload,retry:0})
    record.cancelResponse=unwrapApiResponse(raw)
    record.stage='cancel-response'
    if(isSepehranRejectedCancelType(record.cancelResponse,row.ticketNumber,row.pnr)){
      record.stage='cancel-rejected'
      const message='سپهران درخواست کنسلی را به دلیل نوع نامعتبر رد کرد (10244). بلیت کنسل نشده است.'
      await saveReview(message,'failed')
      unlock()
      cancelError.value=message+' پس از بررسی مجدد می‌توانید تلاش کنید.'
      cancelModalStep.value='error'
      return
    }
    // در همان تأیید کاربر، بدون سؤال مجدد، مرحله Refund اجرا می‌شود.
    // اگر Cancel معتبر نباشد، تابع مشترک قبل از ارسال Refund خطا می‌دهد.
    await sendSepehranRefundForPendingCancel(contract,row,record,saveReview)
  }catch(error){
    if(dispatched){
      lock()
      record.stage=record.stage||'unknown'
      if(record.stage!=='finalize-sent')try{await saveReview(getApiErrorMessage(error,'نیازمند بررسی'))}catch{/* قفل همین نشست حفظ می‌شود */}
      cancelError.value='درخواست تغییردهنده سپهران ارسال شده است. '+getApiErrorMessage(error,'نتیجه نیازمند بررسی است.')+' کنسلی را تکرار نکنید.'
      cancelModalStep.value='review'
    }else{
      const validation=error?.data?.errors??error?.response?._data?.errors
      const details=validation&&typeof validation==='object'
        ?Object.entries(validation).map(([field,messages])=>field+': '+(Array.isArray(messages)?messages.join('، '):String(messages))).join(' | ')
        :''
      cancelError.value='در مرحله «'+currentStep+'» خطا رخ داد؛ Cancel ارسال نشد. '+
        (details||getApiErrorMessage(error,'عملیات ناموفق بود.'))
      cancelModalStep.value='error'
    }
  }finally{cancelSubmitting.value=false}
}
function closeSepehranAirlineTicketModal() {
  ++sepehranAirlineTicketSequence
  sepehranAirlineTicketModal.value=false
  sepehranAirlineTicketLoading.value=false
  sepehranAirlineTicketError.value=''
  sepehranAirlineTicketRow.value=null
}
async function openSepehranAirlineTicket(row) {
  const seq=++sepehranAirlineTicketSequence
  sepehranAirlineTicketModal.value=true
  sepehranAirlineTicketLoading.value=true
  sepehranAirlineTicketError.value=''
  sepehranAirlineTicketRow.value=null
  try{
    const live=await refreshSepehranProfileRow(row,selectedContract.value)
    if(seq===sepehranAirlineTicketSequence)sepehranAirlineTicketRow.value=live
  }catch(error){
    if(seq===sepehranAirlineTicketSequence)sepehranAirlineTicketError.value=getApiErrorMessage(error,'دریافت اطلاعات بلیت سپهران ناموفق بود.')
  }finally{
    if(seq===sepehranAirlineTicketSequence)sepehranAirlineTicketLoading.value=false
  }
}

// --- تعامل با وب‌سرویس ایرتور ---
// پاسخ واقعی Penalty تأیید شده است؛ Refund فقط پس از تأیید کاربر ارسال می‌شود.
const AIRTOUR_PROFILE_API='https://api.ahuan.ir/api/AirTour'
const AIRTOUR_ZERO_PENALTY=false
const airtourInfoByFlight=ref({})
const airtourInfoLoading=ref(false)
const airtourInfoError=ref('')
const airtourReviewLocks=ref(new Set())
let airtourInfoSequence=0
const airtourText=value=>String(value??'').trim()
const airtourCode=value=>airtourText(value).toUpperCase()
const airtourNumber=value=>airtourText(value).replace(/^0+(?=\d)/,'')
const airtourDate=value=>airtourText(value).replace(' ','T').slice(0,16)
const airtourFlightKey=(flight,index)=>String(flight?.id??index)
const isAirtourFlight=flight=>normalizeFlightProvider(flight?.flightSupplier||flight?.provider)==='AIRTOUR'
function airtourPax(value){
  const code=airtourCode(value)
  if(['1','AD','ADT','ADL','ADULT'].includes(code))return 'AD'
  if(['2','CH','CHD','CHILD'].includes(code))return 'CH'
  if(['3','IN','INF','INFANT'].includes(code))return 'IN'
  return ''
}
function getAirtourProfilePnr(flight){
  const d=readFlightDocument(flight)
  const pnrs=[flight?.pnr,d.pnr,d.issue?.airtour?.pnr,d.issue?.pnr,d.reserveResponse?.reserveInfos?.[0]?.pnr]
    .map(airtourCode).filter(Boolean)
  if(!pnrs.length||pnrs.some(x=>x!==pnrs[0]))throw new Error('PNR ایرتور در قرارداد معتبر نیست.')
  return pnrs[0]
}
function getAirtourPenaltyReference(flight,pnr){
  const d=readFlightDocument(flight)
  // شناسه رزرو ایرتور؛ نه شناسه رزرو سپهران و نه refNumber مسیر.
  // در نبود reference مستقل، PNR رزرو به‌عنوان reference ارسال می‌شود.
  return airtourText(d.airtourReference??d.issue?.airtour?.reference??pnr)
}
async function fetchAirtourProfileTicketInfo(pnr){
  const raw=await $fetch(AIRTOUR_PROFILE_API+'/ticket-info',{method:'POST',body:{pnr}})
  const data=unwrapApiResponse(raw)
  if(data?.success!==true||airtourCode(data.pnr)!==pnr||airtourCode(data.currency)!=='IRR'||
    !Array.isArray(data.flights)||!data.flights.length||!Array.isArray(data.passengers)||!data.passengers.length)
    throw new Error(airtourText(data?.message)||'اطلاعات بلیت ایرتور معتبر نیست.')
  return data
}
function airtourRouteMatches(saved,live){
  const date=airtourDate(saved?.departureDateTime||saved?.departure)
  return airtourCode(saved?.origin)===airtourCode(live?.origin)&&
    airtourCode(saved?.destination)===airtourCode(live?.destination)&&
    !!airtourNumber(saved?.flightNumber)&&airtourNumber(saved.flightNumber)===airtourNumber(live?.flightNumber)&&
    (!date||date===airtourDate(live?.departureDateTime))
}
function getAirtourProfileRoutes(flight,data){
  const d=readFlightDocument(flight)
  const fallback=[{origin:flight.origin||d.origin,destination:flight.destination||d.destination,
    flightNumber:flight.flightNumber||d.flightNumber,
    departureDateTime:d.departure||(flight.depDate&&flight.depTime?String(flight.depDate).slice(0,10)+'T'+flight.depTime:'')},
    ...(d.isRoundTrip===true?[{origin:d.returnOrigin,destination:d.returnDestination,flightNumber:d.returnFlightNumber,departureDateTime:d.returnDeparture}]:[])]
  const saved=d.searchOffer?.flights
  const expected=Array.isArray(saved)&&saved.length&&saved.every(x=>x.origin&&x.destination&&x.flightNumber)?
    [...saved].sort((a,b)=>Number(a.directionIndex??0)-Number(b.directionIndex??0)):fallback
  if(![1,2].includes(expected.length)||expected.length!==data.flights.length||
    (d.isRoundTrip===true&&expected.length!==2)||(d.isRoundTrip===false&&expected.length!==1))
    throw new Error('مسیرهای بلیت ایرتور با قرارداد مطابقت ندارند.')
  const routes=expected.map(x=>{
    const candidates=data.flights.filter(f=>airtourRouteMatches(x,f))
    if(candidates.length!==1||!airtourText(candidates[0].refNumber))
      throw new Error('مسیر پرواز ایرتور قابل تطبیق نیست.')
    return candidates[0]
  })
  if(new Set(routes.map(x=>x.refNumber)).size!==routes.length)throw new Error('مسیر تکراری ایرتور.')
  return routes
}
// کلید کنسلی ایرتور: شماره بلیت + شماره کوپن + مرجع مسیر.
// از getTicketCancellation عمومی که فقط با ticketNumber تطبیق می‌دهد استفاده نمی‌کنیم.
function getAirtourCouponCancellation(flight,ticketNumber,couponNumber,segmentRef){
  const rows=getCancellationList(readFlightDocument(flight)).filter(x=>
    airtourText(x?.ticketNumber)===ticketNumber&&airtourCode(x?.provider)==='AIRTOUR')
  return rows.find(x=>airtourText(x.couponNumber)===couponNumber&&airtourText(x.segmentRef)===segmentRef)||
    rows.find(x=>!airtourText(x.couponNumber)||!airtourText(x.segmentRef))||null
}
function airtourCouponStatus(coupon,person,paired){
  const statuses=[coupon?.status,coupon?.usedStatus,coupon?.ticketStatus,coupon?.segmentStatus,
    ...(!paired?[person?.ticketStatus,person?.refundStatus]:[])]
    .map(x=>airtourCode(x).replace(/[\s_-]/g,''))
  const cancelled=statuses.some(x=>['REFUNDED','CANCELLED','CANCELED','VOIDED','استردادشده','لغوشده','کنسلشده'].includes(x))
  const closed=statuses.some(x=>['USED','FLOWN','CHECKEDIN','CLOSED','SUSPENDED','UNAVAILABLE'].includes(x))
  const open=statuses.some(x=>['OPENFORUSE','AVAILABLE','TICKETED','CONFIRMED','ISSUED'].includes(x))
  return {cancelled,cancellable:open&&!cancelled&&!closed}
}
function airtourMoneyOrNull(value){
  if(value==null||typeof value==='boolean'||(typeof value==='string'&&!value.trim())||
    !['string','number'].includes(typeof value)||!Number.isFinite(Number(value))||Number(value)<0)return null
  return Number(value)
}
function getAirtourProfileRows(contract,flight,flightIndex,data){
  const pnr=getAirtourProfilePnr(flight),reference=getAirtourPenaltyReference(flight,pnr)
  if(!reference||airtourCode(data.pnr)!==pnr)throw new Error('مرجع رزرو ایرتور معتبر نیست.')
  const routes=getAirtourProfileRoutes(flight,data)
  const paired=routes.length===2,people=contract.contractPassengers||[]
  if(!people.length||data.passengers.length!==people.length)throw new Error('تعداد مسافران ایرتور با قرارداد مطابقت ندارد.')
  const rows=[],seen=new Set(),seenTickets=new Set(),seenPeople=new Set()
  for(const person of data.passengers){
    const national=airtourCode(person.nationalCode),passport=airtourCode(person.passportNumber),pax=airtourPax(person.passengerType)
    const matches=people.filter(p=>national?airtourCode(p.codeMelli||p.nationalCode)===national:
      !!passport&&airtourCode(p.passportNo||p.passportNumber)===passport)
    if(matches.length!==1||!pax||airtourPax(matches[0].age)!==pax)throw new Error('هویت مسافر ایرتور با قرارداد تطبیق ندارد.')
    const passenger=matches[0],ticketNumber=airtourText(person.ticketNumber)
    if(!/^\d+$/.test(ticketNumber)||/^0+$/.test(ticketNumber)||seenTickets.has(ticketNumber)||seenPeople.has(String(passenger.id)))
      throw new Error('شماره بلیت یا مسافر ایرتور نامعتبر/تکراری است.')
    seenTickets.add(ticketNumber);seenPeople.add(String(passenger.id))
    if(!Array.isArray(person.coupons)||person.coupons.length!==routes.length)throw new Error('کوپن‌های بلیت ایرتور کامل نیست.')
    const personTotal=airtourMoneyOrNull(person.totalPrice)
    if(personTotal===null)throw new Error('مبلغ بلیت ایرتور معتبر نیست.')
    routes.forEach((route,index)=>{
      const direction=paired?(index===0?'go':'ret'):(flightIndex===0?'go':'ret')
      const savedTicket=airtourText(passenger[direction+'TicketNumber']),savedPnr=airtourCode(passenger[direction+'TicketPNR'])
      if((!savedTicket&&!savedPnr)||(savedTicket&&savedTicket!==ticketNumber)||(savedPnr&&savedPnr!==pnr))
        throw new Error('شماره بلیت یا PNR مسیر ایرتور با قرارداد مطابقت ندارد.')
      const candidates=person.coupons.filter(c=>airtourText(c.flightSegmentRef)===airtourText(route.refNumber)&&airtourRouteMatches(c,route))
      if(candidates.length!==1)throw new Error('کوپن ایرتور با مسیر پرواز مطابقت ندارد.')
      const coupon=candidates[0],couponNumber=airtourText(coupon.couponNumber),segmentRef=airtourText(route.refNumber)
      if(!/^\d+$/.test(couponNumber)||/^0+$/.test(couponNumber))throw new Error('شماره کوپن ایرتور معتبر نیست.')
      const key='AIRTOUR-'+pnr+'-'+ticketNumber+'-'+couponNumber+'-'+segmentRef
      if(seen.has(key)||rows.some(r=>r.ticketNumber===ticketNumber&&r.airtour.couponNumber===couponNumber))
        throw new Error('شماره کوپن تکراری ایرتور.')
      seen.add(key)
      const cancellation=getAirtourCouponCancellation(flight,ticketNumber,couponNumber,segmentRef)
      const cancellationStatus=airtourText(cancellation?.status).toLowerCase()
      const locked=['processing','provider-review','provider-cancelled','settlement-pending','success','manual-review'].includes(cancellationStatus)||
        airtourReviewLocks.value.has(key)
      const state=airtourCouponStatus(coupon,person,paired)
      const cancelled=state.cancelled||isCancelledTicketStatus(passenger[direction+'TicketStatus'])||
        ['success','provider-cancelled','settlement-pending','manual-review'].includes(cancellationStatus)
      const dep=airtourText(route.departureDateTime).replace(' ','T')
      const departureMs=Date.parse(/[zZ]|[+-]\d{2}:\d{2}$/.test(dep)?dep:dep+'+03:30')
      if(!Number.isFinite(departureMs))throw new Error('تاریخ پرواز ایرتور معتبر نیست.')
      const ownPrice=airtourMoneyOrNull(coupon.totalPrice)
      const amount=ownPrice??(!paired||index===0?personTotal:null)
      rows.push({key,flight,passenger,flightIndex:direction==='go'?0:1,contractFlightIndex:flightIndex,direction,
        passengerName:getPassengerFullName(passenger),passengerType:getPassengerTypeTitle(passenger.age),
        origin:route.origin,destination:route.destination,departureDate:formatContractDate(dep.slice(0,10)),
        departureTime:dep.slice(11,16),flightNumber:airtourText(route.flightNumber),flightType:flight.charterFlight?'چارتر':'سیستمی',
        airlineName:flight.airlineNameFarsi||flight.airlineName||'ایرتور',airlineCode:airtourCode(route.airlineCode||'B9'),
        amount,amountScope:paired&&ownPrice===null?(index===0?'pair-total':'not-separated'):null,
        ticketNumber,pnr,provider:'AIRTOUR',canDownload:true,cancellation,cancellationStatus,isCancelled:cancelled,
        canFinalizeAirtourRefund:!!getAirtourSuccessfulRefund(cancellation?.providerResult,{ticketNumber,pnr,airtour:{couponNumber,segmentRef}})&&cancellationStatus==='provider-review',
        canCancel:!cancelled&&!locked&&departureMs>Date.now()&&state.cancellable,
        airtour:{reference,couponNumber,segmentRef,person,coupon,route,currency:airtourCode(data.currency)}})
    })
  }
  return rows.sort((a,b)=>a.flightIndex-b.flightIndex||people.indexOf(a.passenger)-people.indexOf(b.passenger))
}
async function loadAirtourContractTicketInfo(contract){
  const seq=++airtourInfoSequence
  airtourInfoByFlight.value={};airtourInfoError.value=''
  const selected=(contract?.contractFlights||[]).map((flight,index)=>({flight,index})).filter(x=>isAirtourFlight(x.flight))
  airtourInfoLoading.value=selected.length>0
  if(!selected.length)return
  const pnrs=new Set()
  const results=await Promise.allSettled(selected.map(async({flight,index})=>{
    const pnr=getAirtourProfilePnr(flight)
    if(pnrs.has(pnr))throw new Error('PNR تکراری ایرتور در قرارداد.')
    pnrs.add(pnr)
    const data=await fetchAirtourProfileTicketInfo(pnr)
    getAirtourProfileRows(contract,flight,index,data)
    return {key:airtourFlightKey(flight,index),data}
  }))
  if(seq!==airtourInfoSequence)return
  const result={}
  for(const item of results){
    if(item.status==='fulfilled')result[item.value.key]=item.value.data
    else airtourInfoError.value='دریافت یا تطبیق اطلاعات بعضی بلیت‌های ایرتور ناموفق بود. دوباره تلاش کنید.'
  }
  airtourInfoByFlight.value=result;airtourInfoLoading.value=false
}
async function refreshAirtourProfileRow(row,contract){
  if(!row?.airtour||!contract)throw new Error('اطلاعات کوپن ایرتور موجود نیست.')
  const index=(contract.contractFlights||[]).findIndex(f=>String(f.id)===String(row.flight?.id))
  if(index<0)throw new Error('پرواز ایرتور در قرارداد پیدا نشد.')
  const flight=contract.contractFlights[index]
  const pnr=getAirtourProfilePnr(flight),data=await fetchAirtourProfileTicketInfo(pnr)
  const matches=getAirtourProfileRows(contract,flight,index,data).filter(r=>r.key===row.key&&String(r.passenger.id)===String(row.passenger.id))
  if(matches.length!==1)throw new Error('کوپن انتخاب‌شده با پاسخ جدید ایرتور مطابقت ندارد.')
  return matches[0]
}
function buildAirtourPenaltyPayload(row){
  return {items:[{ticketNumber:row.ticketNumber,couponNumber:row.airtour.couponNumber,
    reference:row.airtour.reference,zeroPenalty:AIRTOUR_ZERO_PENALTY}]}
}
function buildAirtourRefundPayload(row){
  return {items:[{ticketNumbers:[row.ticketNumber],couponNumber:row.airtour.couponNumber,zeroPenalty:AIRTOUR_ZERO_PENALTY}]}
}
// ساختار واقعی Penalty ایرتور: مبلغ و امکان استرداد در penalties هر کوپن است.
function parseAirtourPenaltyPreview(raw,row){
  const data=unwrapApiResponse(raw)
  if(data?.successful!==true)
    throw new Error(airtourText(data?.errorMessage||data?.message)||'استعلام جریمه ایرتور ناموفق بود.')
  const matches=Array.isArray(data.penalties)?data.penalties.filter(x=>
    airtourText(x?.ticketNumber)===row?.ticketNumber&&
    airtourText(x?.couponNumber)===row?.airtour?.couponNumber):[]
  // برای یک کوپن استعلام گرفته‌ایم؛ پاسخ اضافی یا مبهم اجازه Refund نمی‌دهد.
  if(matches.length!==1||data.penalties.length!==1)
    throw new Error('شماره بلیت و کوپن در پاسخ جریمه ایرتور با انتخاب شما مطابقت ندارد.')
  const item=matches[0]
  // پاسخ واقعی Penalty واحد پول ندارد؛ ticket-info همان رزرو قبلاً IRR را تأیید کرده است.
  const currency=airtourCode(item.currency||data.currency||row?.airtour?.currency)
  if(currency!=='IRR'||(data.currency&&airtourCode(data.currency)!=='IRR')||
    (item.currency&&airtourCode(item.currency)!=='IRR'))
    throw new Error('واحد پول جریمه ایرتور معتبر نیست.')
  const totalAmount=airtourMoneyOrNull(item.total)
  const fareAmount=airtourMoneyOrNull(item.fare)
  const taxAmount=airtourMoneyOrNull(item.tax)
  const penaltyAmount=airtourMoneyOrNull(item.penalty)
  const penaltyPercent=airtourMoneyOrNull(item.penaltyPercent)
  const eligible=item.isRefundable===true
  if(eligible&&([totalAmount,fareAmount,taxAmount,penaltyAmount,penaltyPercent].some(x=>x===null)||
    penaltyAmount>totalAmount||penaltyPercent>100))
    throw new Error('مبالغ جریمه کوپن ایرتور کامل یا معتبر نیست.')
  // RefundAmount در نمونه واقعی وجود ندارد؛ این تفاضل صرفاً برآورد نمایش است.
  const providerRefundAmount=totalAmount!==null&&penaltyAmount!==null&&penaltyAmount<=totalAmount?
    totalAmount-penaltyAmount:null
  return {provider:'AIRTOUR',response:data,currency,totalAmount,fareAmount,taxAmount,
    penaltyAmount,penaltyPercent,providerRefundAmount,eligible,isEstimate:true,
    message:airtourText(item.message)}
}
async function fetchAirtourCancellationPreview(row){
  const live=await refreshAirtourProfileRow(row,selectedContract.value)
  if(!live.canCancel)throw new Error('این کوپن ایرتور در وضعیت قابل کنسلی قرار ندارد.')
  const payload=buildAirtourPenaltyPayload(live)
  const raw=await $fetch(AIRTOUR_PROFILE_API+'/penalty',{method:'POST',body:payload})
  return {...parseAirtourPenaltyPreview(raw,live),row:live,payload}
}
function airtourConfirmBlockReason(preview){
  if(preview?.provider!=='AIRTOUR')return 'استعلام جریمه ایرتور معتبر نیست.'
  if(preview.eligible!==true)return preview.message||'این کوپن ایرتور قابل استرداد نیست.'
  if(preview.penaltyAmount==null||preview.providerRefundAmount==null)
    return 'مبالغ استرداد ایرتور هنوز تأیید نشده است.'
  return ''
}
function airtourCanConfirm(preview){return !airtourConfirmBlockReason(preview)}
async function openAirtourCancelTicket(row){
  if(!row?.canCancel||cancelSubmitting.value||cancellingTicketKey.value||cancelModalOpen.value)return
  const contract=selectedContract.value
  cancellingTicketKey.value=row.key
  selectedCancelRow.value=row
  cancelInitialPreview.value=null;cancelResult.value=null;cancelError.value=''
  cancelPenalty.value=null;cancelRefundAmount.value=null
  cancelModalStep.value='loading';cancelModalOpen.value=true
  try{
    const preview=await fetchAirtourCancellationPreview(row)
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است.')
    selectedCancelRow.value=preview.row;cancelInitialPreview.value=preview
    cancelPenalty.value=preview.penaltyAmount;cancelRefundAmount.value=preview.providerRefundAmount
    cancelModalStep.value='confirm'
  }catch(error){
    cancelError.value=getApiErrorMessage(error,'دریافت جریمه ایرتور ناموفق بود.')
    cancelModalStep.value='error'
  }finally{cancellingTicketKey.value=''}
}
async function saveAirtourCouponReview(contract,row,record,status='provider-review',error=''){
  const flight={...row.flight},doc=readFlightDocument(flight)
  const list=[...getCancellationList(doc)]
  const entry={provider:'AIRTOUR',ticketNumber:row.ticketNumber,couponNumber:row.airtour.couponNumber,
    segmentRef:row.airtour.segmentRef,direction:row.direction,passengerId:row.passenger?.id,
    status,providerResult:record,error,updatedAt:new Date().toISOString()}
  const index=list.findIndex(x=>airtourCode(x.provider)==='AIRTOUR'&&airtourText(x.ticketNumber)===entry.ticketNumber&&
    airtourText(x.couponNumber)===entry.couponNumber&&airtourText(x.segmentRef)===entry.segmentRef)
  if(index<0)list.push(entry);else list[index]={...list[index],...entry}
  doc.cancellations=list
  writeFlightDocument(flight,doc)
  const payload={...contract,reduceFlightLoad:0,reduceHotelLoad:0,
    contractFlights:contract.contractFlights.map(f=>String(f.id)===String(flight.id)?flight:f)}
  const response=await $fetch('https://api.ahuan.ir/api/Contract/update',{method:'PUT',body:payload,retry:0})
  let saved=unwrapApiResponse(response)
  const findFlight=value=>value?.contractFlights?.find(f=>String(f.id)===String(flight.id))
  const verified=value=>{
    const f=findFlight(value)
    const state=f?getAirtourCouponCancellation(f,entry.ticketNumber,entry.couponNumber,entry.segmentRef):null
    return String(value?.id)===String(contract.id)&&state?.status===status&&
      state?.providerResult?.stage===record.stage&&airtourText(state.couponNumber)===entry.couponNumber&&airtourText(state.segmentRef)===entry.segmentRef
  }
  if(!verified(saved))saved=unwrapApiResponse(await $fetch('https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id)),{method:'GET'}))
  if(!verified(saved))throw new Error('ثبت وضعیت استرداد کوپن ایرتور تأیید نشد.')
  row.flight.flightJson=findFlight(saved).flightJson
}
function getAirtourSuccessfulRefund(record,row){
  const data=record?.refundResponse, items=record?.refundPayload?.items
  if(record?.pnr!==row.pnr||record?.ticketNumber!==row.ticketNumber||
    record?.couponNumber!==row.airtour.couponNumber||record?.segmentRef!==row.airtour.segmentRef||
    items?.length!==1||items[0].couponNumber!==row.airtour.couponNumber||
    items[0].ticketNumbers?.length!==1||items[0].ticketNumbers[0]!==row.ticketNumber||
    data?.success!==true||data.refunds?.length!==1)return null
  const item=data.refunds[0]
  return item?.isSuccess===true&&airtourText(item.ticketNumber)===row.ticketNumber?item:null
}
async function finalizeAirtourRefund(contract,row){
  const url='https://api.ahuan.ir/api/Contract/'+encodeURIComponent(String(contract.id))
  const fresh=unwrapApiResponse(await $fetch(url,{method:'GET'}))
  if(String(fresh?.id)!==String(contract.id))throw new Error('قرارداد معتبر نیست.')
  const draft=JSON.parse(JSON.stringify(fresh))
  const flight=draft.contractFlights.find(f=>String(f.id)===String(row.flight.id))
  if(!flight||getAirtourProfilePnr(flight)!==row.pnr)throw new Error('رزرو ایرتور معتبر نیست.')
  const doc=readFlightDocument(flight)
  const entry=getAirtourCouponCancellation(flight,row.ticketNumber,row.airtour.couponNumber,row.airtour.segmentRef)
  const record=entry?.providerResult,item=getAirtourSuccessfulRefund(record,row)
  if(!item||!['go','ret'].includes(row.direction)||entry.direction!==row.direction||String(entry.passengerId)!==String(row.passenger.id))throw new Error('پاسخ ذخیره‌شده معتبر نیست.')
  const live=await refreshAirtourProfileRow(row,draft)
  if(!airtourCouponStatus(live.airtour.coupon,live.airtour.person,true).cancelled)throw new Error('استرداد کوپن هنوز در Ticket-info تأیید نشده است.')
  const passenger=draft.contractPassengers.find(p=>String(p.id)===String(row.passenger.id))
  if(!passenger||airtourText(passenger[row.direction+'TicketNumber'])!==row.ticketNumber)throw new Error('شماره بلیت قرارداد معتبر نیست.')
  const total=airtourMoneyOrNull(item.totalPrice),penalty=airtourMoneyOrNull(item.penalty)
  const amount=total!==null&&penalty!==null&&penalty<=total?total-penalty:null
  const completedAt=new Date().toISOString()
  doc.cancellations=getCancellationList(doc).map(x=>airtourCode(x.provider)==='AIRTOUR'&&airtourText(x.ticketNumber)===row.ticketNumber&&airtourText(x.couponNumber)===row.airtour.couponNumber&&airtourText(x.segmentRef)===row.airtour.segmentRef?{...x,status:'success',error:'',penaltyAmount:penalty,calculatedRefundAmount:amount,settlementStatus:'pending-manual',completedAt,updatedAt:completedAt,providerResult:{...record,stage:'completed',penaltyAmount:penalty,calculatedRefundAmount:amount,settlementStatus:'pending-manual'}}:x)
  writeFlightDocument(flight,doc)
  passenger[row.direction+'TicketStatus']='cancel'
  draft.reduceFlightLoad=0;draft.reduceHotelLoad=0
  if(areAllSepehranContractTicketsCancelled(draft,row)){draft.ticketStatus='cancel';draft.confirmStatus='cancel'}
  await $fetch('https://api.ahuan.ir/api/Contract/update',{method:'PUT',body:draft,retry:0})
  const saved=unwrapApiResponse(await $fetch(url,{method:'GET'}))
  const sf=saved?.contractFlights?.find(f=>String(f.id)===String(flight.id))
  const sp=saved?.contractPassengers?.find(p=>String(p.id)===String(passenger.id))
  if(String(saved?.id)!==String(draft.id)||!sf||getAirtourCouponCancellation(sf,row.ticketNumber,row.airtour.couponNumber,row.airtour.segmentRef)?.status!=='success'||!isCancelledTicketStatus(sp?.[row.direction+'TicketStatus'])||saved.ticketStatus!==draft.ticketStatus||saved.confirmStatus!==draft.confirmStatus)throw new Error('ثبت نهایی قرارداد تأیید نشد.')
  selectedContract.value=saved
  const index=contracts.value.findIndex(c=>String(c.id)===String(saved.id))
  if(index>=0)contracts.value.splice(index,1,saved)
  await loadAirtourContractTicketInfo(saved)
  cancelResult.value={provider:'AIRTOUR',penaltyAmount:penalty,calculatedRefundAmount:amount,settlementPending:true}
  cancelError.value='';cancelModalStep.value='success'
}
async function confirmAirtourSavedRefund(row){
  if(cancelSubmitting.value||cancelModalOpen.value)return
  cancelSubmitting.value=true;selectedCancelRow.value=row;cancelResult.value=null;cancelError.value='';cancelModalOpen.value=true;cancelModalStep.value='loading'
  try{await finalizeAirtourRefund(selectedContract.value,row)}catch(error){cancelError.value=getApiErrorMessage(error,'ثبت نهایی قرارداد ناموفق بود؛ Refund را تکرار نکنید.');cancelModalStep.value='review'}finally{cancelSubmitting.value=false}
}
async function confirmAirtourCancelTicket(){
  const row=selectedCancelRow.value,preview=cancelInitialPreview.value,contract=selectedContract.value
  if(cancelSubmitting.value)return
  if(!row||!contract||cancelModalStep.value!=='confirm'||!airtourCanConfirm(preview)||
    preview.row?.key!==row.key||airtourReviewLocks.value.has(row.key)){
    cancelError.value=airtourConfirmBlockReason(preview)||'اطلاعات کوپن ایرتور معتبر نیست.'
    return
  }
  cancelSubmitting.value=true;cancelError.value=''
  const record={pnr:row.pnr,ticketNumber:row.ticketNumber,couponNumber:row.airtour.couponNumber,
    segmentRef:row.airtour.segmentRef,reference:row.airtour.reference,penaltyResponse:preview.response,stage:'before-refund'}
  let dispatched=false
  const lock=()=>{const keys=new Set(airtourReviewLocks.value);keys.add(row.key);airtourReviewLocks.value=keys}
  try{
    const fresh=await fetchAirtourCancellationPreview(row)
    if(!airtourCanConfirm(fresh)||['currency','totalAmount','fareAmount','taxAmount','penaltyAmount','penaltyPercent','providerRefundAmount'].some(k=>fresh[k]!==preview[k]))
      throw new Error('جریمه یا قابلیت استرداد کوپن تغییر کرده است.')
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است.')
    const payload=buildAirtourRefundPayload(fresh.row)
    record.finalPenaltyResponse=fresh.response;record.refundPayload=payload
    record.stage='refund-dispatch-pending';record.refundAttemptedAt=new Date().toISOString()
    await saveAirtourCouponReview(contract,row,record)
    lock()
    if(selectedContract.value!==contract)throw new Error('قرارداد انتخاب‌شده تغییر کرده است؛ Refund ارسال نشد و وضعیت نیازمند بررسی است.')
    dispatched=true;record.stage='refund-sent'
    // ایرتور Cancel جداگانه ندارد؛ فقط Refund برای همان کوپن.
    const raw=await $fetch(AIRTOUR_PROFILE_API+'/refund',{method:'POST',body:payload,retry:0})
    record.refundResponse=unwrapApiResponse(raw);record.stage='refund-response'
    await saveAirtourCouponReview(contract,row,record)
    if(!getAirtourSuccessfulRefund(record,row))throw new Error('پاسخ Refund ایرتور نیازمند بررسی است.')
    await finalizeAirtourRefund(contract,row)
  }catch(error){
    if(dispatched){
      lock()
      if(!getAirtourSuccessfulRefund(record,row))try{await saveAirtourCouponReview(contract,row,record,'provider-review',getApiErrorMessage(error,'نیازمند بررسی'))}catch{}
      cancelError.value='Refund ایرتور ارسال شده و نتیجه نیازمند بررسی است. درخواست را تکرار نکنید.'
      cancelModalStep.value='review'
    }else{
      cancelError.value=getApiErrorMessage(error,'Refund ایرتور ارسال نشد.')
      cancelModalStep.value='error'
    }
  }finally{cancelSubmitting.value=false}
}

const ticketRows=computed(()=>{
  const flights=
    selectedContractFlights.value

  const passengers=
    selectedContractPassengers.value

  const rows=[]

  flights.forEach((flight,flightIndex)=>{
    if(isAirtourFlight(flight)){
      const data=airtourInfoByFlight.value[airtourFlightKey(flight,flightIndex)]
      if(data){try{rows.push(...getAirtourProfileRows(selectedContract.value,flight,flightIndex,data))}catch{}}
      return
    }
    if (isSepehranFlight(flight)) {
      const data=sepehranInfoByFlight.value[sepehranProfileFlightKey(flight,flightIndex)]
      if(data){
        try{rows.push(...getSepehranProfileRows(selectedContract.value,flight,flightIndex,data))}
        catch{/* داده نامعتبر هرگز به دکمه کنسلی تبدیل نشود */}
      }
      return
    }
    passengers.forEach(
      (passenger,passengerIndex)=>{
        const ticketNumber=
          getPassengerTicketNumber(
            passenger,
            flight,
            passengerIndex,
            flightIndex
          )

        const ticketStatus=String(
          flightIndex===0
            ?passenger?.goTicketStatus
            :passenger?.retTicketStatus
        )
          .trim()
          .toLowerCase()

        const provider=
          normalizeFlightProvider(
            flight?.flightSupplier||
            flight?.provider
          )

        const cancellation=
          getTicketCancellation(
            flight,
            ticketNumber
          )

        const cancellationStatus=
          String(
            cancellation?.status||''
          )
            .trim()
            .toLowerCase()

        const datePart=String(
          flight?.depDate||''
        ).split('T')[0]

        const timePart=String(
          flight?.depTime||'00:00'
        ).slice(0,5)

        const departureDateTime=
          new Date(
            `${datePart}T${timePart}:00`
          )

        const flightExpired=
          !Number.isNaN(
            departureDateTime.getTime()
          )&&
          departureDateTime.getTime()<=
          Date.now()

        const ticketUrl=
          flightIndex===0
            ?passenger?.goTicketUrl
            :passenger?.retTicketUrl

        const lockedStatuses=[
          CANCELLATION_STATUS.PROCESSING,
          CANCELLATION_STATUS.PROVIDER_CANCELLED,
          CANCELLATION_STATUS.SETTLEMENT_PENDING,
          CANCELLATION_STATUS.SUCCESS,
          CANCELLATION_STATUS.MANUAL_REVIEW
        ]

        rows.push({
          key:
            `${flight?.id||flightIndex}-`+
            `${passenger?.id||passengerIndex}`,

          flight,
          passenger,
          flightIndex,
          passengerIndex,

          passengerName:
            getPassengerFullName(passenger),

          passengerType:
            getPassengerTypeTitle(
              passenger?.age
            ),

          origin:flight?.origin||'-',
          destination:
            flight?.destination||'-',

          amount: Number(
  flightIndex === 0
    ? (passenger?.goTicketPrice ?? 0)
    : (passenger?.retTicketPrice ?? 0)
),

          ticketNumber,

          departureDate:
            formatContractDate(
              flight?.depDate
            ),

          departureTime:String(
            flight?.depTime||'-'
          ),

          flightNumber:String(
            flight?.flightNumber||'-'
          ),

          flightType:
            flight?.charterFlight===true
              ?'چارتر'
              :'سیستمی',

          airlineName:
            flight?.airlineNameFarsi||
            flight?.airlineName||
            flight?.airlineIataCode||
            '-',

          airlineCode:String(
            flight?.airlineIataCode||
            flight?.airlineCode||
            flight?.airline||
            ''
          )
            .trim()
            .toUpperCase(),

          provider,

          pnr:String(
            flight?.pnr||
            (
              flightIndex===0
                ?passenger?.goTicketPNR
                :passenger?.retTicketPNR
            )||
            ''
          ).trim(),

          ticketUrl,
          cancellation,
          cancellationStatus,

          isCancelled:Boolean(
            isCancelledTicketStatus(ticketStatus)||
            cancellationStatus===
              CANCELLATION_STATUS.SUCCESS||
            cancellationStatus===
              CANCELLATION_STATUS.PROVIDER_CANCELLED||
            cancellationStatus===
              CANCELLATION_STATUS.MANUAL_REVIEW
          ),

          canCancel: Boolean(
  (
    provider === 'PARTO'
      ? String(
          selectedContract.value?.ticketStatus || ''
        ).trim().toLowerCase() === 'confirm'
      : cancellationProviders[provider] && ticketNumber
  ) &&
  !flightExpired &&
  !isCancelledTicketStatus(ticketStatus) &&
  !lockedStatuses.includes(cancellationStatus)
),

          canDownload: Boolean(
  ticketNumber ||
  ticketUrl ||
  (
    provider === 'PARTO' &&
    String(
      selectedContract.value?.ticketStatus || ''
    ).trim().toLowerCase() === 'confirm'
  )
)
        })
      }
    )
  })

  return rows
})

function getCancellationStatusTitle(row){
  if(row?.canFinalizeAirtourRefund||row?.canFinalizeSepehranRefund)return 'ثبت نهایی کنسلی'
  if(row?.canResumeSepehranRefund)return 'ادامه استرداد سپهران'
  const status=String(
    row?.cancellationStatus||''
  )

  if(status==='provider-review'){
    return row?.isCancelled?'کنسل شده؛ ثبت قرارداد نیازمند بررسی':row?.provider==='AIRTOUR'?'نیازمند بررسی ایرتور':'نیازمند بررسی سپهران'
  }

  if(status===CANCELLATION_STATUS.PROCESSING){
    return'در حال کنسلی'
  }

  if(
    status===CANCELLATION_STATUS.PROVIDER_CANCELLED||
    status===CANCELLATION_STATUS.SETTLEMENT_PENDING
  ){
    return'کنسل شده؛ در انتظار تسویه'
  }

  if(status===CANCELLATION_STATUS.MANUAL_REVIEW){
    return'کنسل شده؛ نیازمند پیگیری'
  }

  if(
    row?.isCancelled||
    status===CANCELLATION_STATUS.SUCCESS
  ){
    return'بلیت کنسل شده'
  }

  if(status===CANCELLATION_STATUS.FAILED){
    return'تلاش مجدد برای کنسلی'
  }

  return'کنسل کردن بلیت'
}

function getCancelButtonClass(row){
  if(row?.canFinalizeAirtourRefund||row?.canResumeSepehranRefund||row?.canFinalizeSepehranRefund)return 'border-[#d7a05b] bg-white text-[#a76b20] hover:bg-[#fff8ef]'
  if(
    row?.isCancelled||
    [
      CANCELLATION_STATUS.PROCESSING,
      CANCELLATION_STATUS.PROVIDER_CANCELLED,
      CANCELLATION_STATUS.SETTLEMENT_PENDING,
      CANCELLATION_STATUS.SUCCESS,
      CANCELLATION_STATUS.MANUAL_REVIEW
    ].includes(row?.cancellationStatus)
  ){
    return'cursor-not-allowed border-gray-300 bg-gray-100 text-gray-400'
  }

  return row?.canCancel
    ?'border-[#d7a05b] bg-white text-[#a76b20] hover:bg-[#fff8ef]'
    :'cursor-not-allowed border-gray-300 bg-gray-50 text-gray-300'
}

// function downloadContractTicket(row){
//   const contractId=
//     selectedContract.value?.id

//   if(!contractId) return

//   if(row?.ticketUrl){
//     window.open(
//       row.ticketUrl,
//       '_blank'
//     )

//     return
//   }

//   const encodedContractId=
//     window.btoa(
//       String(contractId)
//     )

//   navigateTo(
//     `/downloadticket/${encodedContractId}`
//   )
// }
function isDomesticTicket(row){

  const provider=
    normalizeFlightProvider(
      row?.provider||
      row?.flight?.flightSupplier
    )

  if(provider==='PARTO'){
    return false
  }

  if(
    [
      'NIRA',
      'MAHAN',
      'SEPEHRAN',
      'AIRTOUR'
    ].includes(provider)
  ){
    return true
  }

  const domesticCodes=
    new Set(
      [
        ...(flightStore.iranAirports||[]),
        ...(flightStore.popularCities||[])
      ]
        .flatMap(item=>[
          item?.cityCode,
          item?.iataCode
        ])
        .filter(Boolean)
        .map(item=>
          String(item)
            .trim()
            .toUpperCase()
        )
    )

  const origin=
    String(
      row?.origin||
      row?.flight?.origin||
      ''
    )
      .trim()
      .toUpperCase()

  const destination=
    String(
      row?.destination||
      row?.flight?.destination||
      ''
    )
      .trim()
      .toUpperCase()

  return(
    domesticCodes.has(origin)&&
    domesticCodes.has(destination)
  )
}

function downloadContractTicket(row) {
  const contractId = selectedContract.value?.id

  if (!contractId) {
    toast.error('شناسه قرارداد یافت نشد.')
    return
  }

  // پرواز داخلی: انتخاب بلیت آهوان یا ایرلاین
  if (isDomesticTicket(row)) {
    selectedDownloadTicketRow.value = row
    return
  }

  // پرواز خارجی: صفحه دانلود بلیت آهوان
  const encodedContractId = window.btoa(String(contractId))

  navigateTo(`/downloadticket/${encodedContractId}`)
}

function closeTicketDownloadModal() {
  selectedDownloadTicketRow.value = null
}

function downloadSelectedAhuanTicket() {
  const contractId = selectedContract.value?.id
  if (!contractId) {
    toast.error('شناسه قرارداد یافت نشد.')
    return
  }
  closeTicketDownloadModal()
  const encodedContractId = window.btoa(String(contractId))
  navigateTo(`/downloadticket/${encodedContractId}`)
}

function downloadSelectedAirlineTicket() {
  const row = selectedDownloadTicketRow.value
  closeTicketDownloadModal()
  downloadAirlineTicket(row)
}

function downloadAirlineTicket(row) {

  if (!row) {
    toast.error('اطلاعات بلیط یافت نشد.')
    return
  }

  if (normalizeFlightProvider(row.provider || row.flight?.flightSupplier) === 'SEPEHRAN') {
    return openSepehranAirlineTicket(row)
  }

  const airlineCode = String(
    row?.airlineCode ||
    row?.flight?.airlineIataCode ||
    ''
  )
    .trim()
    .toUpperCase()

  // دریافت اطلاعات ایرلاین از Store
  const airline = (flightStore.airlines || [])
    .find(item =>
      String(item?.code || '')
        .trim()
        .toUpperCase() === airlineCode
    )

  if (!airline) {
    toast.error('اطلاعات ایرلاین یافت نشد.')
    return
  }

  const website = String(
    airline?.website || ''
  )
    .trim()
    .replace(/\/+$/, '')

  if (!website) {
    toast.error('آدرس سایت ایرلاین تعریف نشده است.')
    return
  }

  const pnr = String(
    row?.pnr ||
    row?.flight?.pnr ||
    ''
  ).trim()

  if (!pnr) {
    toast.error('PNR بلیط یافت نشد.')
    return
  }

  // تمام بلیت‌های همین پرواز، ایرلاین و PNR؛ رفت و برگشت مخلوط نشوند.
  const sameFlightRows = ticketRows.value.filter(item =>
    item.flightIndex === row.flightIndex &&
    String(item.airlineCode || item.flight?.airlineIataCode || '').trim().toUpperCase() === airlineCode
  )
  const sameBookingRows = sameFlightRows.filter(item =>
    String(item.pnr || item.flight?.pnr || '').trim().toUpperCase() === pnr.toUpperCase()
  )

  // اگر همه ردیف‌های پرواز به همین PNR تعلق دارند، شماره‌های ثبت‌شده
  // در پاسخ صدور نیرا را هم لحاظ کن (حتی اگر ticketNumber روی پرواز null باشد).
  const flightPnr = String(row.flight?.pnr || '').trim().toUpperCase()
  const issueEntries = normalizeFlightProvider(row.provider || row.flight?.flightSupplier) === 'NIRA' &&
    flightPnr === pnr.toUpperCase() &&
    sameFlightRows.every(item =>
      String(item.pnr || item.flight?.pnr || '').trim().toUpperCase() === pnr.toUpperCase()
    )
    ? getFlightTicketEntries(row.flight)
    : []

  const ticketNo = [...new Set([
    ...sameBookingRows.map(item => item.ticketNumber),
    ...issueEntries.map(item => item.ticketNumber),
    row.ticketNumber
  ].flatMap(value => String(value || '').split(','))
    .map(value => value.trim())
    .filter(Boolean))]
    .map(value => encodeURIComponent(value))
    .join(',')

  if (!ticketNo) {
    toast.error('شماره بلیط یافت نشد.')
    return
  }

  // دریافت Office Code از آرایه داخلی Profile
  const oc = airlineOfficeCodes.find(
    item => item.code === airlineCode
  )?.username || ''

  if (!oc) {
    toast.error('کد دفتر ایرلاین تعریف نشده است.')
    return
  }

  const url = airlineCode === 'I3'
    ? `${website}/TicketPrint.aspx` +
      `?TicketNo=${ticketNo}&lang=FA&ShortTicket=&TicketWithoutPrice=0` +
      `&oc=${encodeURIComponent(oc)}&PNR=${encodeURIComponent(pnr)}`
    : `${website}/TicketPrint.aspx` +
      `?PNR=${encodeURIComponent(pnr)}` +
      `&TicketNo=${ticketNo}` +
      `&OC=${encodeURIComponent(oc)}` +
      `&lang=FA`

  window.open(
    url,
    '_blank',
    'noopener,noreferrer'
  )
}
function unwrapApiResponse(response){
  let value=response

  if(
    value&&
    typeof value==='object'&&
    value.data!==undefined
  ){
    value=value.data
  }

  return parseJsonValue(value)??value
}

function getApiErrorMessage(
  error,
  fallback
){
  const raw=
    error?.data??
    error?.response?._data??
    error?.response?.data??
    error

  const parsed=
    parseJsonValue(raw)??raw

  return(
    parsed?.message||
    parsed?.Message||
    error?.message||
    fallback
  )
}

function getNiraPenaltyData(response){
  const unwrapped=
    unwrapApiResponse(response)

  const data=
    parseJsonValue(unwrapped)??
    unwrapped

  return{
    raw:data,
    penalty:
      data&&
      typeof data==='object'&&
      !Array.isArray(data)
        ?data.NRSPenalty||null
        :null
  }
}

async function fetchNiraPenaltyNow(row){
  const response=await $fetch(
    'https://api.ahuan.ir/api/Nira/PenaltyNow',
    {
      method:'GET',
      query:{
        Airline:row.airlineCode,
        TicketNo:row.ticketNumber
      }
    }
  )

  const result=
    getNiraPenaltyData(response)

  if(!result.penalty){
    const rawMessage=
      typeof result.raw==='string'
        ?result.raw
        :result.raw?.message||
         result.raw?.Message||
         ''

    if(
      String(rawMessage)
        .toUpperCase()
        .includes(
          'NO COUPON EXISTS FOR REFUND'
        )
    ){
      throw new Error(
        'این بلیت قبلاً کنسل شده یا امکان استرداد ندارد.'
      )
    }

    throw new Error(
      rawMessage||
      'اطلاعات جریمه دریافت نشد.'
    )
  }

  return{
    response:result.raw,
    penalty:Math.max(
      Math.floor(
        Number(
          result.penalty?.PENALTY||0
        )
      ),
      0
    ),
    refundedAmount:Math.max(
      Math.floor(
        Number(
          result.penalty?.RefundedAmount||0
        )
      ),
      0
    ),
    isDomestic:
      result.penalty?.IsDomestic===true,
    refundedTaxes:Array.isArray(
      result.penalty?.RefundedTaxes
    )
      ?result.penalty.RefundedTaxes
      :[],
    legs:Array.isArray(
      result.penalty?.Legs
    )
      ?result.penalty.Legs
      :[]
  }
}

async function fetchNiraEtr(row){
  const response=await $fetch(
    'https://api.ahuan.ir/api/Nira/ETR',
    {
      method:'GET',
      query:{
        AirLine:row.airlineCode,
        TicketNo:row.ticketNumber
      }
    }
  )

  const data=unwrapApiResponse(response)

  if(
    !data||
    typeof data!=='object'||
    data?.Fare===undefined
  ){
    throw new Error(
      'اطلاعات مالی بلیت از ETR دریافت نشد.'
    )
  }

  const taxes=Array.isArray(data?.TAXES)
    ?data.TAXES
    :[]

  const fare=Math.max(
    Math.floor(
      Number(data?.Fare||0)
    ),
    0
  )

  const lp=Math.max(
    Math.floor(
      taxes
        .filter(
          tax=>
            String(tax?.TaxCode||'')
              .trim()
              .toUpperCase()==='LP'
        )
        .reduce(
          (sum,tax)=>
            sum+
            Number(tax?.TaxAmount||0),
          0
        )
    ),
    0
  )

  const ku=Math.max(
    Math.floor(
      taxes
        .filter(
          tax=>
            String(tax?.TaxCode||'')
              .trim()
              .toUpperCase()!=='LP'
        )
        .reduce(
          (sum,tax)=>
            sum+
            Number(tax?.TaxAmount||0),
          0
        )
    ),
    0
  )

  return{
    response:data,
    fare,
    ku,
    lp
  }
}

async function cancelNiraSeat(row){
  const departureDate=String(
    row?.flight?.depDate||''
  ).split('T')[0]

  const response=await $fetch(
    'https://api.ahuan.ir/api/Nira/CancelSeat',
    {
      method:'GET',
      query:{
        Airline:row.airlineCode,
        PNR:row.pnr,
        PassengerName:String(
          row?.passenger?.fName||''
        ).trim(),
        PassengerLastName:String(
          row?.passenger?.lName||''
        ).trim(),
        DepartureDate:departureDate,
        FlightNo:row.flightNumber
      }
    }
  )

  const data=unwrapApiResponse(response)
  const item=data?.AirCancelSeat?.[0]

  const success=String(
    item?.Done||''
  )
    .trim()
    .toLowerCase()==='true'

  if(!success){
    throw new Error(
      'آزادسازی صندلی مسافر ناموفق بود.'
    )
  }

  return{
    success:true,
    newPnr:String(
      item?.NewSplittedPNR||''
    ).trim(),
    response:data
  }
}
function openDeletePassengerModal(passenger){
  passengerToDelete.value=passenger
  deletePassengerModalOpen.value=true

  if(import.meta.client){
    document.body.style.overflow='hidden'
  }
}

function closeDeletePassengerModal(){
  if(deletingPassengerId.value){
    return
  }

  deletePassengerModalOpen.value=false
  passengerToDelete.value=null

  if(import.meta.client){
    document.body.style.overflow=''
  }
}

async function confirmDeletePassenger(){
  if(!passengerToDelete.value){
    return
  }

  await deletePassenger(
    passengerToDelete.value
  )
}
async function executeNiraEtRefund(
  row,
  etr,
  penalty
){
  const response=await $fetch(
    'https://api.ahuan.ir/api/Nira/ETRefund',
    {
      method:'GET',
      query:{
        Airline:row.airlineCode,
        TicketNo:row.ticketNumber,
        Fare:etr.fare,
        KU:etr.ku,
        LP:etr.lp,
        Penalty:penalty
      }
    }
  )

  const data=unwrapApiResponse(response)
  const item=data?.AirNRSRefund?.[0]

  const done=String(
    item?.Done??''
  ).trim()

  const description=String(
    item?.Desc||''
  ).trim()

  const success=
    done==='0'||
    description
      .toUpperCase()
      .includes('REFUND SUCCESS')

  if(!success){
    throw new Error(
      description||
      'استرداد بلیت ناموفق بود.'
    )
  }

  return{
    success:true,
    response:data
  }
}

async function fetchNiraCancellationPreview(row){
  const penalty=
    await fetchNiraPenaltyNow(row)

  return{
    provider:'NIRA',
    penaltyAmount:
      penalty.penalty,
    providerRefundAmount:
      penalty.refundedAmount,
    response:penalty.response
  }
}

async function cancelNiraTicket(row){
  const etr=await fetchNiraEtr(row)
  const cancelSeat=
    await cancelNiraSeat(row)

  if(cancelSeat.newPnr){
    row.pnr=cancelSeat.newPnr
    row.flight.pnr=cancelSeat.newPnr
  }

  const penalty=
    await fetchNiraPenaltyNow(row)

  const refund=
    await executeNiraEtRefund(
      row,
      etr,
      penalty.penalty
    )

  return{
    success:true,
    provider:'NIRA',
    providerStatus:'REFUND SUCCESS',
    ticketNumber:row.ticketNumber,
    pnr:row.pnr,
    newPnr:cancelSeat.newPnr||'',
    penaltyAmount:penalty.penalty,
    providerRefundAmount:
      penalty.refundedAmount,
    responses:{
      etr:etr.response,
      cancel:cancelSeat.response,
      penalty:penalty.response,
      refund:refund.response
    }
  }
}

function createUnsupportedProviderHandler(
  provider
){
  return{
    async getPreview(){
      throw new Error(
        `سرویس محاسبه جریمه ${provider} هنوز در این کامپوننت متصل نشده است.`
      )
    },
    async cancel(){
      throw new Error(
        `سرویس کنسلی ${provider} هنوز در این کامپوننت متصل نشده است.`
      )
    }
  }
}

const cancellationProviders={
  NIRA:{
    getPreview:
      fetchNiraCancellationPreview,
    cancel:cancelNiraTicket
  },
  MAHAN:
    createUnsupportedProviderHandler(
      'ماهان'
    ),
  SEPEHRAN:{
    getPreview:fetchSepehranCancellationPreview,
    cancel:confirmSepehranCancelTicket
  },
  AIRTOUR:{
    getPreview:fetchAirtourCancellationPreview,
    cancel:confirmAirtourCancelTicket
  }
}

function getCancellationProvider(row){
  const provider=
    normalizeFlightProvider(
      row?.provider||
      row?.flight?.flightSupplier
    )

  const handler=
    cancellationProviders[provider]

  if(!handler){
    throw new Error(
      `کنسلی خودکار برای Provider «${provider||'-'}» پیاده‌سازی نشده است.`
    )
  }

  return{
    provider,
    handler
  }
}

function getCancellationPayment(row){
  const documentValue=
    readFlightDocument(row.flight)

  const payment=documentValue?.payment

  if(
    !payment||
    typeof payment!=='object'
  ){
    throw new Error(
      'اطلاعات منابع پرداخت داخل flightJson ثبت نشده است.'
    )
  }

  return{
    documentValue,
    payment:{
      ...payment,
      type:normalizePaymentType(
        payment?.type
      ),
      bankAmount:Math.max(
        Number(
          payment?.bankAmount||0
        ),
        0
      ),
      travelCardAmount:Math.max(
        Number(
          payment?.travelCardAmount||0
        ),
        0
      )
    }
  }
}

function calculateCancellationSettlement(
  payment,
  providerRefundAmount
){
  const type=
    normalizePaymentType(
      payment?.type
    )

  const bankAmount=Math.max(
    Math.floor(
      Number(
        payment?.bankAmount||0
      )
    ),
    0
  )

  const travelCardAmount=Math.max(
    Math.floor(
      Number(
        payment?.travelCardAmount||0
      )
    ),
    0
  )

  const providerAmount=Math.max(
    Math.floor(
      Number(
        providerRefundAmount||0
      )
    ),
    0
  )

  if(type==='agency'){
    return{
      type,
      providerRefundAmount:
        providerAmount,
      customerRefundAmount:
        providerAmount,
      bankRefundAmount:0,
      travelCardRefundAmount:0,
      agencyCreditAmount:
        providerAmount,
      unresolvedAmount:0
    }
  }

  const customerPaidAmount=
    bankAmount+travelCardAmount

  if(customerPaidAmount<=0){
    throw new Error(
      'مبالغ پرداخت بانک و سفرکارت معتبر نیست.'
    )
  }

  const refundableAmount=Math.min(
    providerAmount,
    customerPaidAmount
  )

  if(type==='gateway'){
    const bankRefundAmount=Math.min(
      refundableAmount,
      bankAmount
    )

    return{
      type,
      providerRefundAmount:
        providerAmount,
      customerRefundAmount:
        bankRefundAmount,
      bankRefundAmount,
      travelCardRefundAmount:0,
      agencyCreditAmount:0,
      unresolvedAmount:Math.max(
        providerAmount-
        bankRefundAmount,
        0
      )
    }
  }

  if(type==='travelcard'){
    const travelCardRefundAmount=
      Math.min(
        refundableAmount,
        travelCardAmount
      )

    return{
      type,
      providerRefundAmount:
        providerAmount,
      customerRefundAmount:
        travelCardRefundAmount,
      bankRefundAmount:0,
      travelCardRefundAmount,
      agencyCreditAmount:0,
      unresolvedAmount:Math.max(
        providerAmount-
        travelCardRefundAmount,
        0
      )
    }
  }

  if(type==='travelcard-gateway'){
    const bankRatio=
      bankAmount/customerPaidAmount

    let bankRefundAmount=Math.round(
      refundableAmount*bankRatio
    )

    bankRefundAmount=Math.min(
      bankRefundAmount,
      bankAmount
    )

    let travelCardRefundAmount=
      refundableAmount-
      bankRefundAmount

    travelCardRefundAmount=Math.min(
      travelCardRefundAmount,
      travelCardAmount
    )

    return{
      type,
      providerRefundAmount:
        providerAmount,
      customerRefundAmount:
        bankRefundAmount+
        travelCardRefundAmount,
      bankRefundAmount,
      travelCardRefundAmount,
      agencyCreditAmount:0,
      unresolvedAmount:Math.max(
        providerAmount-
        bankRefundAmount-
        travelCardRefundAmount,
        0
      )
    }
  }

  throw new Error(
    `نوع پرداخت «${type||'-'}» معتبر نیست.`
  )
}

function parseContractPaymentId(contract){
  const value=String(
    contract?.paymentId||''
  ).trim()

  const separator=
    value.includes(',')
      ?','
      :'-'

  const parts=value.split(separator)

  return{
    amount:Number(
      parts.shift()||0
    ),
    rrn:String(
      parts.shift()||''
    ).trim(),
    traceNo:String(
      parts.shift()||''
    ).trim(),
    requestId:parts
      .join(separator)
      .trim()
  }
}

async function refundGatewayPayment(
  contract,
  amount
){
  const refundAmount=Math.max(
    Math.floor(
      Number(amount||0)
    ),
    0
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

  const payment=
    parseContractPaymentId(contract)

  if(
    !payment.rrn||
    !payment.traceNo||
    !payment.requestId
  ){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:null,
      error:
        'اطلاعات تراکنش بانکی قرارداد کامل نیست.'
    }
  }

  if(
    payment.amount>0&&
    refundAmount>payment.amount
  ){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:null,
      error:
        'مبلغ استرداد بیشتر از مبلغ پرداخت‌شده بانکی است.'
    }
  }

  try{
    const response=await $fetch(
      BANK_REFUND_API,
      {
        method:'POST',
        body:{
          rrn:payment.rrn,
          amount:refundAmount,
          stan:payment.traceNo,
          terminal:'08102574',
          acceptor:'992180008102574',
          requestId:payment.requestId,
          isSettled:false,
          checkdate:''
        }
      }
    )

    const data=unwrapApiResponse(response)

    const success=
      response===true||
      data===true||
      response?.success===true||
      data?.success===true||
      data?.done===true

    return{
      attempted:true,
      success,
      amount:refundAmount,
      response,
      error:success
        ?''
        :data?.message||
         response?.message||
         'استرداد بانکی ناموفق بود.'
    }
  }catch(error){
    return{
      attempted:true,
      success:false,
      amount:refundAmount,
      response:error?.data||null,
      error:getApiErrorMessage(
        error,
        'خطا در استرداد بانکی'
      )
    }
  }
}

async function restoreTravelCardCredit({
  payment,
  contractId,
  ticketNumber,
  amount
}){
  const restoreAmount=Math.max(
    Math.floor(
      Number(amount||0)
    ),
    0
  )

  if(restoreAmount<=0){
    return{
      attempted:false,
      success:true,
      amount:0,
      sentAmount:0,
      response:null,
      error:''
    }
  }

  const cardNumber=String(
    payment?.travelCardNumber||
    payment?.cardNumber||
    ''
  ).trim()

  if(!cardNumber){
    return{
      attempted:true,
      success:false,
      amount:restoreAmount,
      sentAmount:-restoreAmount,
      response:null,
      error:'شماره سفرکارت ثبت نشده است.'
    }
  }

  if(cardNumber.includes('*')){
    return{
      attempted:true,
      success:false,
      amount:restoreAmount,
      sentAmount:-restoreAmount,
      response:null,
      error:'شماره کامل سفرکارت ثبت نشده است و بازگرداندن اعتبار امکان‌پذیر نیست.'
    }
  }

  try{
    const response=await $fetch(
      'https://api.ahuan.ir/api/SafarCard/update',
      {
        method:'PUT',
        body:{
          cardNumber,
          amount:-restoreAmount,
          description:
            `بازگشت اعتبار بابت کنسلی بلیت ${ticketNumber} - قرارداد ${contractId}`
        }
      }
    )

    const data=
      unwrapApiResponse(response)

    const success=
      response===true||
      data===true||
      response?.success===true||
      data?.success===true||
      response?.status===true||
      data?.status===true

    return{
      attempted:true,
      success,
      amount:restoreAmount,
      sentAmount:-restoreAmount,
      response,
      error:success
        ?''
        :data?.message||
         response?.message||
         'بازگرداندن اعتبار سفرکارت ناموفق بود.'
    }
  }catch(error){
    return{
      attempted:true,
      success:false,
      amount:restoreAmount,
      sentAmount:-restoreAmount,
      response:error?.data||null,
      error:getApiErrorMessage(
        error,
        'خطا در بازگرداندن اعتبار سفرکارت'
      )
    }
  }
}

function setTicketCancellationState({
  row,
  status,
  provider,
  providerResult=null,
  error=''
}){
  if(!row?.flight) return

  const documentValue=
    readFlightDocument(row.flight)

  upsertCancellation(
    documentValue,
    {
      ticketNumber:
        row.ticketNumber,
      passengerId:
        row.passenger?.id||null,
      passengerName:
        row.passengerName,
      provider:
        provider||
        normalizeFlightProvider(
          row.provider
        ),
      status,
      providerResult,
      error,
      updatedAt:
        new Date().toISOString()
    }
  )

  writeFlightDocument(
    row.flight,
    documentValue
  )
}

function applyProviderCancellationDocument({
  row,
  documentValue,
  providerCancellation,
  settlement,
  bankRefundResult,
  travelCardRefundResult,
  settlementPending
}){
  upsertCancellation(
    documentValue,
    {
      ticketNumber:
        row.ticketNumber,
      passengerId:
        row.passenger?.id||null,
      passengerName:
        row.passengerName,
      provider:
        providerCancellation.provider,
      status:settlementPending
        ?CANCELLATION_STATUS.MANUAL_REVIEW
        :CANCELLATION_STATUS.SUCCESS,
      providerStatus:
        providerCancellation.providerStatus,
      pnr:
        providerCancellation.pnr||
        row.pnr,
      newPnr:
        providerCancellation.newPnr||'',
      origin:row.origin,
      destination:row.destination,
      penaltyAmount:
        providerCancellation.penaltyAmount,
      providerRefundAmount:
        providerCancellation
          .providerRefundAmount,
      paymentType:settlement.type,
      customerRefundAmount:
        settlement.customerRefundAmount,
      bankRefundAmount:
        settlement.bankRefundAmount,
      travelCardRefundAmount:
        settlement.travelCardRefundAmount,
      agencyCreditAmount:
        settlement.agencyCreditAmount,
      unresolvedAmount:
        settlement.unresolvedAmount,
      settlementStatus:
        settlementPending
          ?'pending-manual'
          :'success',
      bankRefundResult,
      travelCardRefundResult,
      providerResponses:
        providerCancellation.responses||{},
      completedAt:
        new Date().toISOString(),
      updatedAt:
        new Date().toISOString()
    }
  )

  writeFlightDocument(
    row.flight,
    documentValue
  )
}

function isEveryContractTicketCancelled(
  contract
){
  const flights=Array.isArray(
    contract?.contractFlights
  )
    ?contract.contractFlights
    :[]

  const passengers=Array.isArray(
    contract?.contractPassengers
  )
    ?contract.contractPassengers
    :[]

  if(!flights.length||!passengers.length){
    return false
  }

  return flights.every(
    (flight,flightIndex)=>
      passengers.every(passenger=>{
        const status=String(
          flightIndex===0
            ?passenger?.goTicketStatus
            :passenger?.retTicketStatus
        )
          .trim()
          .toLowerCase()

        return isCancelledTicketStatus(status)
      })
  )
}

function applyCancelledTicketStatus(
  contract,
  row
){
  const passengers=Array.isArray(
    contract?.contractPassengers
  )
    ?contract.contractPassengers
    :[]

  const passenger=passengers.find(
    item=>
      String(item?.id)===
      String(row?.passenger?.id)
  )

  if(!passenger){
    throw new Error(
      'مسافر موردنظر داخل قرارداد پیدا نشد.'
    )
  }

  if(row.flightIndex===0){
    passenger.goTicketStatus='cancel'
  }else{
    passenger.retTicketStatus='cancel'
  }

  contract.reduceFlightLoad=1
  contract.reduceHotelLoad=0

  if(
    isEveryContractTicketCancelled(
      contract
    )
  ){
    contract.ticketStatus='cancel'
    contract.confirmStatus='cancel'
  }
}

async function updateCancelledContract(
  contract
){
  const response=await $fetch(
    'https://api.ahuan.ir/api/Contract/update',
    {
      method:'PUT',
      body:contract,
      headers:{
        'Content-Type':
          'application/json'
      }
    }
  )

  return(
    response?.data||
    response||
    contract
  )
}

async function openCancelTicket(row){
  if(!row?.canCancel) return

  cancellingTicketKey.value=row.key
  cancelError.value=''
  cancelResult.value=null

  try{
    const{
      provider,
      handler
    }=getCancellationProvider(row)

    const preview=
      await handler.getPreview(row)

    selectedCancelRow.value={
      ...row,
      provider
    }

    cancelPenalty.value=Math.max(
      Number(
        preview?.penaltyAmount||0
      ),
      0
    )

    cancelRefundAmount.value=Math.max(
      Number(
        preview?.providerRefundAmount||0
      ),
      0
    )

    cancelInitialPreview.value=
      preview

    cancelModalStep.value='confirm'
    cancelModalOpen.value=true
  }catch(error){
    selectedCancelRow.value=row

    cancelError.value=
      getApiErrorMessage(
        error,
        'دریافت جریمه کنسلی با خطا مواجه شد.'
      )

    cancelModalStep.value='error'
    cancelModalOpen.value=true
  }finally{
    cancellingTicketKey.value=''
  }
}

async function confirmCancelTicket(){
  if(normalizeFlightProvider(selectedCancelRow.value?.provider)==='AIRTOUR'){
    return confirmAirtourCancelTicket()
  }
  if(normalizeFlightProvider(selectedCancelRow.value?.provider)==='SEPEHRAN'){
    return confirmSepehranCancelTicket()
  }
  const row=
    selectedCancelRow.value

  const contract=
    selectedContract.value

  if(!row||!contract) return

  cancelSubmitting.value=true
  cancelError.value=''
  cancelResult.value=null

  let providerCancellation=null

  try{
    const{
      provider,
      handler
    }=getCancellationProvider(row)

    setTicketCancellationState({
      row,
      status:
        CANCELLATION_STATUS.PROCESSING,
      provider
    })

    providerCancellation=
      await handler.cancel(row)

    setTicketCancellationState({
      row,
      status:
        CANCELLATION_STATUS.PROVIDER_CANCELLED,
      provider,
      providerResult:
        providerCancellation
    })

    const{
      documentValue,
      payment
    }=getCancellationPayment(row)

    const settlement=
      calculateCancellationSettlement(
        payment,
        providerCancellation
          .providerRefundAmount
      )

    let bankRefundResult={
      attempted:false,
      success:true,
      amount:0,
      response:null,
      error:''
    }

    let travelCardRefundResult={
      attempted:false,
      success:true,
      amount:0,
      response:null,
      error:''
    }

    switch(settlement.type){
      case'agency':
        break

      case'gateway':
        bankRefundResult=
          await refundGatewayPayment(
            contract,
            settlement.bankRefundAmount
          )
        break

      case'travelcard':
        travelCardRefundResult=
          await restoreTravelCardCredit({
            payment,
            contractId:contract.id,
            ticketNumber:
              row.ticketNumber,
            amount:
              settlement
                .travelCardRefundAmount
          })
        break

      case'travelcard-gateway':
        if(
          settlement.bankRefundAmount>0
        ){
          bankRefundResult=
            await refundGatewayPayment(
              contract,
              settlement
                .bankRefundAmount
            )
        }

        if(
          settlement
            .travelCardRefundAmount>0
        ){
          travelCardRefundResult=
            await restoreTravelCardCredit({
              payment,
              contractId:contract.id,
              ticketNumber:
                row.ticketNumber,
              amount:
                settlement
                  .travelCardRefundAmount
            })
        }
        break
    }

    const settlementPending=
      (
        bankRefundResult?.attempted&&
        !bankRefundResult?.success
      )||
      (
        travelCardRefundResult
          ?.attempted&&
        !travelCardRefundResult
          ?.success
      )||
      settlement.unresolvedAmount>0

    applyProviderCancellationDocument({
      row,
      documentValue,
      providerCancellation,
      settlement,
      bankRefundResult,
      travelCardRefundResult,
      settlementPending
    })

    applyCancelledTicketStatus(
      contract,
      row
    )

    const updatedContract=
      await updateCancelledContract(
        contract
      )

    selectedContract.value=
      updatedContract

    const contractIndex=
      contracts.value.findIndex(
        item=>
          String(item?.id)===
          String(updatedContract?.id)
      )

    if(contractIndex>=0){
      contracts.value.splice(
        contractIndex,
        1,
        updatedContract
      )
    }

    cancelResult.value={
      provider,
      ...settlement,
      bankRefundResult,
      travelCardRefundResult,
      settlementPending
    }

    cancelModalStep.value='success'
  }catch(error){
    if(providerCancellation?.success){
      setTicketCancellationState({
        row,
        status:
          CANCELLATION_STATUS.MANUAL_REVIEW,
        provider:
          providerCancellation.provider,
        providerResult:
          providerCancellation,
        error:getApiErrorMessage(
          error,
          'تسویه یا ذخیره قرارداد ناموفق بود.'
        )
      })

      cancelError.value=
        'بلیت در تأمین‌کننده کنسل شد، اما تسویه مالی یا ذخیره اطلاعات کامل نشد. کنسلی را دوباره انجام ندهید و با پشتیبانی تماس بگیرید.'
    }else{
      setTicketCancellationState({
        row,
        status:
          CANCELLATION_STATUS.FAILED,
        error:getApiErrorMessage(
          error,
          'کنسلی تأمین‌کننده ناموفق بود.'
        )
      })

      cancelError.value=
        getApiErrorMessage(
          error,
          'عملیات کنسلی با خطا مواجه شد.'
        )
    }

    cancelModalStep.value='error'
  }finally{
    cancelSubmitting.value=false
  }
}

function closeCancelModal(){
  if(cancelSubmitting.value||cancelModalStep.value==='loading') return

  cancelModalOpen.value=false
  cancelModalStep.value='confirm'
  selectedCancelRow.value=null
  cancelError.value=''
  cancelPenalty.value=0
  cancelRefundAmount.value=0
  cancelInitialPreview.value=null
  cancelResult.value=null
}

const userLoading = ref(false)
const userError = ref('')

const user = ref({
  companyName:'',
  shebaNo:'',
  firstName:'',
  lastName:'',
  mobile:'',
  email:'',
  nationalCode:'',
  passport:'',
  passportIssueDate: null,
  birthDate:null,
  gender:null,
  credit:0,
  noLimit:false
})
const summary = computed(() => {
  return {
    tickets:contracts.value.filter(
      contract =>
        contract?.ticket === true ||
        (
          Array.isArray(
            contract?.contractFlights
          ) &&
          contract.contractFlights.length > 0
        )
    ).length,

    hotels:contracts.value.filter(
      contract =>
        contract?.hotel === true
    ).length,

    tours:contracts.value.filter(
      contract =>
        contract?.tour === true
    ).length,

    wallet:Number(
      user.value?.credit || 0
    )
  }
})
function getUserCookieData() {
  const userCookie = useCookie('user_data')
  let value = userCookie.value

  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      value = null
    }
  }

  return value && typeof value === 'object'
    ? value
    : null
}

function getUserMobileFromCookie() {
  const cookieUser = getUserCookieData()

  return String(
    cookieUser?.mobile ||
    cookieUser?.phoneNumber ||
    cookieUser?.phone ||
    ''
  )
    .trim()
}

function unwrapResponse(response) {
  if (
    response &&
    typeof response === 'object' &&
    response.data &&
    typeof response.data === 'object'
  ) {
    return response.data
  }

  return response
}

async function fetchUserProfile() {
  userLoading.value = true
  userError.value = ''

  try {
    const mobile = getUserMobileFromCookie()

    if (!mobile) {
      throw new Error(
        'شماره موبایل کاربر در کوکی پیدا نشد.'
      )
    }

    const response = await $fetch(
      `https://api.ahuan.ir/api/Auth/users/${encodeURIComponent(mobile)}`,
      {
        method: 'GET'
      }
    )

    const data = unwrapResponse(response)

    if (!data || typeof data !== 'object') {
      throw new Error(
        'اطلاعات کاربر از سرویس دریافت نشد.'
      )
    }

    user.value = {
      companyName:String(data?.companyName || '').trim(),
      shebaNo:String(data?.shebaNo || '').trim(),
          firstName:String(data?.firstName || '').trim(),
  lastName:String(data?.lastName || '').trim(),
  mobile:String(data?.phoneNumber || mobile).trim(),
  email:String(data?.email || '').trim(),
  nationalCode:String(data?.codeMelli || '').trim(),
  passport:String(data?.passportNo || '').trim(),
passportIssueDate: data?.passportIssueDate ?? null,
  birthDate:
    data?.birthDate || null,

  gender:
    typeof data?.gender === 'boolean'
      ? data.gender
      : null,

  credit:Number(data?.credit || 0),
  noLimit:data?.noLimit === true,
  firstName:String(
    data?.firstName || ''
  ).trim(),

  lastName:String(
    data?.lastName || ''
  ).trim(),

  mobile:String(
    data?.phoneNumber || mobile
  ).trim(),

  email:String(
    data?.email || ''
  ).trim(),

  nationalCode:String(
    data?.codeMelli || ''
  ).trim(),

  passport:String(
    data?.passportNo || ''
  ).trim(),

  credit:Number(
    data?.credit || 0
  ),

  noLimit:data?.noLimit === true
}
  } catch (error) {
    console.error(
      'Fetch user profile error:',
      error
    )

    userError.value =
      error?.data?.message ||
      error?.response?.data?.message ||
      error?.message ||
      'دریافت اطلاعات کاربر با خطا مواجه شد.'
  } finally {
    userLoading.value = false
  }
}
const route=useRoute()

const activeItem=ref(
  String(route.query.tab||'dashboard')
)
watch(
  ()=>route.query.tab,
  tab=>{
    activeItem.value=
      String(tab||'dashboard')
  }
)
const menuItems = [
  { key:'dashboard',label:'داشبورد',icon:'▦' },
  { key:'profile',label:'پروفایل',icon:'◯' },
  { key:'contracts',label:'قراردادها',icon:'▤' },
  { key:'transactions',label:'تراکنش‌ها',icon:'↔' },
  { key:'passengers',label:'مسافران',icon:'♟' },
  { key:'basket',label:'سبد خرید',icon:'🛒' },
  { key:'bankCard',label:'کارت بانکی',icon:'▱' },
  { key:'settings',label:'تنظیمات',icon:'⚙' },
  { key:'logout',label:'خروج',icon:'↪' }
]

const contractCategory = ref('all')
const contractSort = ref('newest')
const categoryMenuOpen = ref(false)
const sortMenuOpen = ref(false)

const contractCategories = [
  { key:'all',label:'همه' },
  { key:'ticket',label:'بلیط' },
  { key:'hotel',label:'هتل' },
  { key:'tour',label:'تور' }
]

const contractSortOptions = [
  { key:'newest',label:'جدیدترین' },
  { key:'oldest',label:'قدیمی‌ترین' }
]
const contractsLoading = ref(false)
const contractsError = ref('')
const contracts = ref([])
const showAllContracts = ref(false)
function isTicketContract(contract) {
  if (isBusContract(contract)) return true
  return Boolean(
    contract?.ticket === true ||
    (
      Array.isArray(contract?.contractFlights) &&
      contract.contractFlights.length > 0
    ) ||
    String(contract?.travelVehicle || '').trim() === 'هواپیما'
  )
}


function isHotelContract(contract) {
  return Boolean(
    contract?.hotel === true ||
    (
      Array.isArray(contract?.contractRoutes) &&
      contract.contractRoutes.some(route =>
        route?.hotelId || route?.hotelName
      )
    ) ||
    (
      Array.isArray(contract?.contractHotels) &&
      contract.contractHotels.some(hotel =>
        String(hotel?.source || '')
          .trim()
          .toUpperCase() === 'SNAPPTRIP'
      )
    )
  )
}


function isTourContract(contract) {
  return contract?.tour === true
}
const filteredContractOrders = computed(() => {
  let list = [...mappedOrders.value]

  if (contractCategory.value === 'ticket') {
    list = list.filter(
      item => isTicketContract(item.contract)
    )
  }

  if (contractCategory.value === 'hotel') {
    list = list.filter(
      item => isHotelContract(item.contract)
    )
  }

  if (contractCategory.value === 'tour') {
    list = list.filter(
      item => isTourContract(item.contract)
    )
  }



  return list
})
const selectedCategoryLabel = computed(() => {
  return contractCategories.find(
    item => item.key === contractCategory.value
  )?.label || 'همه'
})

const selectedSortLabel = computed(() => {
  return contractSortOptions.find(
    item => item.key === contractSort.value
  )?.label || 'جدیدترین'
})
function unwrapContractsResponse(response) {
  if (Array.isArray(response)) return response

  if (Array.isArray(response?.data)) {
    return response.data
  }

  if (Array.isArray(response?.items)) {
    return response.items
  }

  if (Array.isArray(response?.data?.items)) {
    return response.data.items
  }

  return []
}

function getContractTimestamp(contract) {
  const date = String(
    contract?.issueDate || ''
  ).trim()

  const time = String(
    contract?.issueTime || '00:00'
  ).trim()

  if (!date) return 0

  const parsed = new Date(
    `${date}T${time || '00:00'}`
  ).getTime()

  return Number.isNaN(parsed)
    ? 0
    : parsed
}

function getContractType(contract) {
  if (isBusContract(contract)) return 'بلیت اتوبوس'
  const types = []

  if (
    contract?.ticket === true ||
    Array.isArray(contract?.contractFlights) &&
    contract.contractFlights.length
  ) {
    types.push('بلیط هواپیما')
  }

  if (contract?.hotel === true) {
    types.push('هتل')
  }

  if (contract?.tour === true) {
    types.push('تور')
  }

  if (contract?.visa === true) {
    types.push('ویزا')
  }

  if (contract?.insurance === true) {
    types.push('بیمه')
  }

  if (contract?.cruise === true) {
    types.push('کشتی کروز')
  }

  if (contract?.other === true) {
    types.push('سایر خدمات')
  }

  return types.length
    ? types.join(' و ')
    : contract?.travelVehicle || '-'
}

function getContractAmount(contract) {
  const go = Number(contract?.totalPrice || 0)
  const ret = Number(contract?.totalPrice2 || 0)

  return go + ret
}

function formatContractDateTime(contract) {
  const dateValue = String(
    contract?.issueDate || ''
  ).trim()

  const timeValue = String(
    contract?.issueTime || ''
  ).trim()

  if (!dateValue) return '-'

  const date = new Date(
    `${dateValue}T${timeValue || '00:00'}`
  )

  if (Number.isNaN(date.getTime())) {
    return `${dateValue}${timeValue ? ` - ${timeValue}` : ''}`
  }

  const persianDate =
    date.toLocaleDateString(
      'fa-IR-u-ca-persian',
      {
        year:'numeric',
        month:'2-digit',
        day:'2-digit'
      }
    )

  const persianTime = timeValue
    ? toPersianDigits(
        timeValue.slice(0,5)
      )
    : ''

  return persianTime
    ? `${persianDate} - ${persianTime}`
    : persianDate
}

function getHotelDisplayInfo(contract) {
  const snappHotel = (
    Array.isArray(contract?.contractHotels)
      ? contract.contractHotels
      : []
  ).find(hotel =>
    String(hotel?.source || '').trim().toUpperCase() === 'SNAPPTRIP'
  )

  const ahuanHotel = (
    Array.isArray(contract?.contractRoutes)
      ? contract.contractRoutes
      : []
  ).find(route => route?.hotelName || route?.hotelId)

  const hotel = snappHotel || ahuanHotel

  if (!hotel) {
    return {
      hotelName: '',
      cityName: '',
      title: 'هتل'
    }
  }

  const hotelName = String(hotel.hotelName || '').trim()
  const cityName = String(
    hotel.cityNameFarsi || hotel.cityName || ''
  ).trim()

  return {
    hotelName,
    cityName,
    title: [hotelName, cityName].filter(Boolean).join(' - ') || 'هتل'
  }
}

function getOrderAirlineNames(contract) {
  const flights = Array.isArray(contract?.contractFlights)
    ? contract.contractFlights : []
  const names = flights.map(flight => {
    const code = String(flight?.airlineIataCode || flight?.airlineCode || '').trim().toUpperCase()
    const airline = code ? (flightStore.airlines || []).find(item =>
      String(item?.code || '').trim().toUpperCase() === code
    ) : null
    return String(flight?.airlineNameFarsi || airline?.nameFarsi ||
      flight?.airlineName || airline?.name || code || '').trim()
  }).filter(Boolean)
  return [...new Set(names)].join(' / ') || '-'
}

function getOrderServiceInfo(contract) {
  const names = values => [...new Set(values.map(value => String(value || '').trim()).filter(Boolean))].join(' / ') || '-'
  if (isBusContract(contract)) {
    return { type: 'بلیت اتوبوس', label: 'شرکت مسافربری', name: names((Array.isArray(contract?.contractBuses) ? contract.contractBuses : []).map(bus => bus?.companyName || bus?.busCompanyName)) }
  }
  if (isTourContract(contract)) {
    return { type: getContractType(contract), label: 'مقصد تور', name: contract?.destCity || '-' }
  }
  if (isHotelContract(contract) && !isFlightContract(contract)) {
    return { type: 'واچر هتل', label: 'نام هتل', name: names([
      ...((Array.isArray(contract?.contractHotels) ? contract.contractHotels : []).map(hotel => hotel?.hotelName)),
      ...((Array.isArray(contract?.contractRoutes) ? contract.contractRoutes : []).map(route => route?.hotelName || (route?.hotelId ? route?.name : '')))
    ]) }
  }
  if (isFlightContract(contract)) {
    const airline = getOrderAirlineNames(contract)
    if (isHotelContract(contract)) {
      const hotel = getHotelDisplayInfo(contract).hotelName
      return { type: getContractType(contract), label: 'ایرلاین / هتل', name: names([airline === '-' ? '' : airline, hotel]) }
    }
    return { type: 'بلیط هواپیما', label: 'نام ایرلاین', name: airline }
  }
  return { type: getContractType(contract), label: 'مقصد', name: contract?.destCity || '-' }
}

function mapContractToOrder(contract) {
  const service = getOrderServiceInfo(contract)
  return {
    id:Number(contract?.id || 0),
    firstPassengerName: getPassengerFullName(contract?.contractPassengers?.[0]),
    serviceLabel: service.label,
    serviceName: service.name,
    type: service.type,
    amount:getContractAmount(contract),
    dateTime:formatContractDateTime(contract),
    confirmStatus:String(
      contract?.confirmStatus || ''
    ),
    ticketStatus:String(
      contract?.ticketStatus || ''
    ),
    contract
  }
}

async function fetchUserContracts() {
  contractsLoading.value = true
  contractsError.value = ''

  try {
    const mobile =
      getUserMobileFromCookie()

    if (!mobile) {
      throw new Error(
        'شماره موبایل کاربر در کوکی پیدا نشد.'
      )
    }

    const response = await $fetch(
      `https://api.ahuan.ir/api/Contract/search-user/${encodeURIComponent(mobile)}`,
      {
        method:'GET',
        query:{
          pageIndex:1,
          pageSize:1000
        }
      }
    )

    contracts.value =
      unwrapContractsResponse(response)
        .filter(Boolean)
      
  } catch (error) {
    console.error(
      'Fetch user contracts error:',
      error
    )

    contracts.value = []

    contractsError.value =
      error?.data?.message ||
      error?.response?._data?.message ||
      error?.message ||
      'دریافت سفارش‌های کاربر با خطا مواجه شد.'
  } finally {
    contractsLoading.value = false
  }
}
const mappedOrders = computed(() => {
  return contracts.value.map(
    mapContractToOrder
  )
})

const visibleOrders = computed(() => {
  return showAllContracts.value
    ? mappedOrders.value
    : mappedOrders.value.slice(0,4)
})
const currentPersianDate = computed(() => {
  const now = new Date()

  const weekday = now.toLocaleDateString('fa-IR', {
    weekday: 'long'
  })

  const day = now.toLocaleDateString('fa-IR', {
    day: 'numeric'
  })

  const month = now.toLocaleDateString('fa-IR', {
    month: 'long'
  })

  const year = now.toLocaleDateString('fa-IR', {
    year: 'numeric'
  })

  return `${weekday}، ${day} ${month} ${year}`
})

// فقط برای نمایش نام شهر در مودال‌های کنسلی؛ کد اصلی مسیر و Payload تغییر نمی‌کند.
function cancelDisplayCity(value) {
  const code = String(value ?? '').trim()
  if (!code) return '-'
  const normalized = code.toUpperCase()
  const airports = [
    ...(Array.isArray(flightStore.iranAirports) ? flightStore.iranAirports : []),
    ...(Array.isArray(flightStore.popularCities) ? flightStore.popularCities : [])
  ]
  const cached = typeof flightStore.getAirportByCode === 'function'
    ? flightStore.getAirportByCode(normalized)
    : null
  const local = airports.find(item =>
    [item?.iataCode, item?.cityCode].some(itemCode =>
      String(itemCode ?? '').trim().toUpperCase() === normalized
    )
  )
  return cached?.cityNicName || local?.cityNicName || cached?.cityName || local?.cityName || code
}

function formatPrice(value) {
  return new Intl.NumberFormat('fa-IR').format(
    Number(value || 0)
  )
}

function toPersianDigits(value) {
  return String(value ?? '').replace(
    /\d/g,
    digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]
  )
}

function showOrderDetails(order) {
  // console.log('Selected order:',order)
}
onMounted(async () => {
  await Promise.all([
    fetchUserProfile(),
    fetchUserContracts()
  ])
})
const editProfileModalOpen = ref(false)

const editProfileForm = ref({
  firstName:'',
  lastName:'',
  nationalCode:'',
  passport:'',
  email:'',
  gender:null,
  birthDay:'',
  birthMonth:'',
  birthYear:''
})

function openEditProfileModal() {
  const birthParts =
    getPersianBirthDateParts(
      user.value.birthDate
    )

  editProfileForm.value = {
    firstName:
      user.value.firstName || '',

    lastName:
      user.value.lastName || '',

    nationalCode:
      user.value.nationalCode || '',

    passport:
      user.value.passport || '',

    email:
      user.value.email || '',

    gender:
      user.value.gender,

    birthDay:
      birthParts.day,

    birthMonth:
      birthParts.month,

    birthYear:
      birthParts.year
  }

  editProfileModalOpen.value = true

  if (typeof document !== 'undefined') {
    document.body.style.overflow = 'hidden'
  }
}

function closeEditProfileModal() {
  editProfileModalOpen.value = false

  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

function getGenderTitle(value) {
  if (value === true) {
    return 'آقا'
  }

  if (value === false) {
    return 'خانم'
  }

  return '-'
}

function formatUserBirthDate(value) {
  if (!value) return '-'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return date.toLocaleDateString(
    'fa-IR-u-ca-persian',
    {
      year:'numeric',
      month:'2-digit',
      day:'2-digit'
    }
  )
}

function getPersianBirthDateParts(value) {
  if (!value) {
    return {
      year:'',
      month:'',
      day:''
    }
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return {
      year:'',
      month:'',
      day:''
    }
  }

  const formatter =
    new Intl.DateTimeFormat(
      'en-US-u-ca-persian',
      {
        year:'numeric',
        month:'numeric',
        day:'numeric'
      }
    )

  const parts =
    formatter.formatToParts(date)

  const result = {}

  for (const part of parts) {
    if (
      part.type === 'year' ||
      part.type === 'month' ||
      part.type === 'day'
    ) {
      result[part.type] = part.value
    }
  }

  return {
    year:result.year || '',
    month:result.month || '',
    day:result.day || ''
  }
}





function parsePaymentInfo(value) {
  if (
    value === null ||
    value === undefined
  ) {
    return null
  }

  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.length
        ? value
        : null
    }

    return Object.keys(value).length
      ? value
      : null
  }

  if (typeof value === 'string') {
    const normalized = value.trim()

    if (
      !normalized ||
      normalized === 'null' ||
      normalized === 'undefined' ||
      normalized === '{}' ||
      normalized === '[]'
    ) {
      return null
    }

    try {
      const parsed = JSON.parse(normalized)

      if (
        parsed &&
        typeof parsed === 'object'
      ) {
        return parsed
      }
    } catch {
      /*
       * اگر paymentInfo رشته معمولی باشد،
       * باز هم مقدار دارد و پرداخت درگاهی است.
       */
      return {
        raw: normalized
      }
    }
  }

  return null
}

function hasPaymentInfo(contract) {
  return Boolean(
    parsePaymentInfo(
      contract?.paymentInfo
    )
  )
}

function getPaymentTypeTitle(contract) {
  return hasPaymentInfo(contract)
    ? 'درگاه بانکی'
    : 'شارژ بی‌نهایت'
}
function getTransactionAmount(contract) {
  const info = parsePaymentInfo(
    contract?.paymentInfo
  )

  const amount = Number(
    info?.payableAmount ??
    info?.amount ??
    info?.totalPrice ??
    contract?.totalPrice ??
    contract?.totalPrice2 ??
    contract?.prePayment ??
    0
  )

  return Number.isFinite(amount)
    ? amount
    : 0
}
function getTransactionStatusTitle(contract) {
  const status = String(
    contract?.financialStatus ||
    contract?.confirmStatus ||
    contract?.ticketStatus ||
    ''
  )
    .trim()
    .toLowerCase()

  if (
    status === 'confirm' ||
    status === 'confirmed' ||
    status === 'success' ||
    status === 'successful' ||
    status === 'paid'
  ) {
    return 'موفق'
  }

  if (
    status.includes('fail') ||
    status.includes('cancel') ||
    status.includes('error')
  ) {
    return 'ناموفق'
  }

  if (
    status.includes('temp') ||
    status.includes('pending')
  ) {
    return 'در انتظار'
  }

  return status || '-'
}
const transactions = computed(() => {
  return contracts.value.map(
    (contract) => ({
      id:
        Number(contract?.id || 0),

      orderNumber:
        Number(contract?.id || 0),

      orderType:
        getContractServiceType(
          contract
        ),

      amount:
        getTransactionAmount(
          contract
        ),

      date:
        String(
          contract?.issueDate || ''
        ),

      time:
        String(
          contract?.issueTime || ''
        ),

      paymentType:
        getPaymentTypeTitle(
          contract
        ),

      paymentInfo:
        parsePaymentInfo(
          contract?.paymentInfo
        ),

      status:
        getTransactionStatusTitle(
          contract
        ),

      contract
    })
  )
})
const transactionModalOpen = ref(false)
const selectedTransaction = ref(null)

function openTransactionDetails(
  transaction
) {
  selectedTransaction.value =
    transaction

  transactionModalOpen.value =
    true

  if (
    typeof document !== 'undefined'
  ) {
    document.body.style.overflow =
      'hidden'
  }
}

function closeTransactionDetails() {
  transactionModalOpen.value =
    false

  selectedTransaction.value =
    null

  if (
    typeof document !== 'undefined'
  ) {
    document.body.style.overflow =
      ''
  }
}
const customerId = ref(null)
const passengers = ref([])
const passengersLoading = ref(false)
const passengersError = ref('')
const passengerModalOpen = ref(false)
const passengerFormMode = ref('add')
const passengerSubmitting = ref(false)
const passengerFormError = ref('')
const deletingPassengerId = ref(null)
const deletePassengerModalOpen=ref(false)
const passengerToDelete=ref(null)
const createEmptyPassengerForm=()=>({
  id:0,
  fName:'',
  lName:'',
  codeMelli:'',
  passportNo:'',
  nationality:'ایرانی',
  gender:true,
  age:'-',

  birthDay:'',
  birthMonth:'',
  birthYear:'',

  passportIssueDay:'',
  passportIssueMonth:'',
  passportIssueYear:'',

  passportExpDay:'',
  passportExpMonth:'',
  passportExpYear:''
})

const passengerForm = ref(
  createEmptyPassengerForm()
)

async function fetchCustomerInfo() {
  const cookieData =
    getUserCookieData()

  const mobile = String(
  cookieData?.mobile ||
  cookieData?.phoneNumber ||
  cookieData?.phone ||
  ''
).trim()

  if (!mobile) {
    throw new Error(
      'شماره موبایل کاربر در کوکی یافت نشد.'
    )
  }

  const response = await $fetch(
    `https://api.ahuan.ir/api/Customer/mobile/${encodeURIComponent(mobile)}`,
    {
      method:'GET'
    }
  )

  const data =
    response?.data &&
    typeof response.data === 'object'
      ? response.data
      : response

  const id = Number(
    data?.id || 0
  )

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    throw new Error(
      'شناسه مشتری دریافت نشد.'
    )
  }

  customerId.value = id

  return id
}
async function fetchPassengers() {
  passengersLoading.value = true
  passengersError.value = ''

  try {
    const id =
      customerId.value ||
      await fetchCustomerInfo()

    const response = await $fetch(
      'https://api.ahuan.ir/api/Customer/passengers',
      {
        method:'GET',
        query:{
          customerId:id
        }
      }
    )

    const list =
      Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : []

    passengers.value = list
  } catch (error) {
    console.error(
      'Fetch passengers error:',
      error
    )

    passengers.value = []

    passengersError.value =
      error?.data?.message ||
      error?.response?._data?.message ||
      error?.message ||
      'دریافت لیست مسافران با خطا مواجه شد.'
  } finally {
    passengersLoading.value = false
  }
}
function openAddPassengerModal() {
  passengerFormMode.value = 'add'
  passengerFormError.value = ''
  passengerForm.value =
    createEmptyPassengerForm()

  passengerModalOpen.value = true

  if (typeof document !== 'undefined') {
    document.body.style.overflow =
      'hidden'
  }
}
function getGregorianDateParts(value){
  if(!value){
    return{
      year:'',
      month:'',
      day:''
    }
  }

  const date=new Date(value)

  if(Number.isNaN(date.getTime())){
    return{
      year:'',
      month:'',
      day:''
    }
  }

  return{
    year:String(date.getFullYear()),
    month:String(date.getMonth()+1),
    day:String(date.getDate())
  }
}
function getPersianDateParts(value){
  if(!value){
    return{
      year:'',
      month:'',
      day:''
    }
  }

  const date=new Date(value)

  if(Number.isNaN(date.getTime())){
    return{
      year:'',
      month:'',
      day:''
    }
  }

  const formatter=
    new Intl.DateTimeFormat(
      'en-US-u-ca-persian',
      {
        year:'numeric',
        month:'numeric',
        day:'numeric'
      }
    )

  const parts=
    formatter.formatToParts(date)

  const result={}

  parts.forEach(part=>{
    if(
      part.type==='year'||
      part.type==='month'||
      part.type==='day'
    ){
      result[part.type]=part.value
    }
  })

  return{
    year:result.year||'',
    month:result.month||'',
    day:result.day||''
  }
}
function openEditPassengerModal(passenger){
  const birthDate=
    getPersianDateParts(
      passenger?.birthDate
    )

  const passportIssueDate=
    getGregorianDateParts(
      passenger?.passportIssueDate
    )

  const passportExpDate=
    getGregorianDateParts(
      passenger?.passportExpDate
    )

  passengerFormMode.value='edit'
  passengerFormError.value=''

  passengerForm.value={
    id:Number(passenger?.id||0),
    fName:String(passenger?.fName||''),
    lName:String(passenger?.lName||''),
    codeMelli:String(passenger?.codeMelli||''),
    passportNo:String(passenger?.passportNo||''),

    nationality:String(
      passenger?.nationality||
      'ایرانی'
    ),

    gender:
      passenger?.gender===false
        ?false
        :true,

    age:String(
      passenger?.age||'-'
    ),

    birthDay:birthDate.day,
    birthMonth:birthDate.month,
    birthYear:birthDate.year,
    passportIssueDay:passportIssueDate.day,
passportIssueMonth:passportIssueDate.month,
passportIssueYear:passportIssueDate.year,

passportExpDay:passportExpDate.day,
passportExpMonth:passportExpDate.month,
passportExpYear:passportExpDate.year
    
  }

  passengerModalOpen.value=true

  if(typeof document!=='undefined'){
    document.body.style.overflow='hidden'
  }
}
function buildGregorianDate({
  year,
  month,
  day
}) {
  const jy = Number(year)
  const jm = Number(month)
  const jd = Number(day)

  if (!jy || !jm || !jd) {
    return null
  }

  try {
    const result =
      toGregorian(
        jy,
        jm,
        jd
      )

    return [
      String(result.gy).padStart(4,'0'),
      String(result.gm).padStart(2,'0'),
      String(result.gd).padStart(2,'0')
    ].join('-')
  } catch {
    return null
  }
}
function buildPassengerPayload(){
  const form=
    passengerForm.value

  /*
   * تاریخ تولد شمسی است و به میلادی
   * تبدیل می‌شود.
   */
  const birthDate=
    buildGregorianDate({
      year:form.birthYear,
      month:form.birthMonth,
      day:form.birthDay
    })

  /*
   * تاریخ صدور پاسپورت از ابتدا میلادی است.
   */
  const hasPassportIssueDate=
    form.passportIssueYear&&
    form.passportIssueMonth&&
    form.passportIssueDay

  const passportIssueDate=
    hasPassportIssueDate
      ?buildPassportDate({
          year:form.passportIssueYear,
          month:form.passportIssueMonth,
          day:form.passportIssueDay
        })
      :null

  /*
   * تاریخ انقضا هم میلادی است.
   */
  const hasPassportExpDate=
    form.passportExpYear&&
    form.passportExpMonth&&
    form.passportExpDay

  const passportExpDate=
    hasPassportExpDate
      ?buildPassportDate({
          year:form.passportExpYear,
          month:form.passportExpMonth,
          day:form.passportExpDay
        })
      :null

  return{
    id:
      passengerFormMode.value==='edit'
        ?Number(form.id)
        :0,

    customerId:
      Number(customerId.value),

    gender:
      form.gender===true,

    fName:
      String(
        form.fName||''
      ).trim(),

    lName:
      String(
        form.lName||''
      ).trim(),

    age:
      String(
        form.age||'-'
      ),

    codeMelli:
      String(
        form.codeMelli||''
      ).trim(),

    nationality:
      String(
        form.nationality||
        'ایرانی'
      ).trim(),

    birthDate,

    passportNo:
      String(
        form.passportNo||''
      ).trim()||null,

    passportIssueDate,
    passportExpDate
  }
}
function validatePassengerForm(payload) {
  if (!payload.fName) {
    return 'نام مسافر را وارد کنید.'
  }

  if (!payload.lName) {
    return 'نام خانوادگی مسافر را وارد کنید.'
  }

  if (!payload.birthDate) {
    return 'تاریخ تولد معتبر وارد کنید.'
  }

  if (
    payload.codeMelli &&
    payload.codeMelli.length !== 10
  ) {
    return 'کد ملی باید ۱۰ رقم باشد.'
  }

  return ''
}

async function submitPassenger(){
  if(passengerSubmitting.value)return

  passengerFormError.value=''

  try{
    passengerSubmitting.value=true

    if(!customerId.value){
      await fetchCustomerInfo()
    }

    const payload=buildPassengerPayload()

    const validationError=
      validatePassengerForm(payload)

    if(validationError){
      passengerFormError.value=
        validationError

      return
    }

    const isEdit=
      passengerFormMode.value==='edit'

    await $fetch(
      isEdit
        ?'https://api.ahuan.ir/api/Customer/update-passenger'
        :'https://api.ahuan.ir/api/Customer/add-passenger',
      {
        method:isEdit
          ?'PUT'
          :'POST',

        body:payload,

        headers:{
          'Content-Type':'application/json'
        }
      }
    )

    passengerSubmitting.value=false

    closePassengerModal()

    toast.success(
      isEdit
        ?'اطلاعات مسافر با موفقیت ویرایش شد.'
        :'مسافر با موفقیت اضافه شد.'
    )

    await fetchPassengers()
  }catch(error){
    console.error(
      'Submit passenger error:',
      error
    )

    const message=
      error?.data?.message||
      error?.response?._data?.message||
      error?.message||
      'ثبت اطلاعات مسافر با خطا مواجه شد.'

    passengerFormError.value=message

    toast.error(message)
  }finally{
    passengerSubmitting.value=false
  }
}
async function deletePassenger(passenger){
  const passengerId=Number(passenger?.id||0)

  if(!passengerId){
    return
  }

  try{
    deletingPassengerId.value=passengerId

    await $fetch(
      'https://api.ahuan.ir/api/Customer/delete-passenger',
      {
        method:'DELETE',
        query:{
          passengerId
        }
      }
    )

    deletePassengerModalOpen.value=false
    passengerToDelete.value=null

    if(import.meta.client){
      document.body.style.overflow=''
    }

    toast.success(
      'مسافر با موفقیت حذف شد.'
    )

    await fetchPassengers()
  }catch(error){
    console.error(
      'Delete passenger error:',
      error
    )

    toast.error(
      error?.data?.message||
      error?.response?._data?.message||
      error?.message||
      'حذف مسافر با خطا مواجه شد.'
    )
  }finally{
    deletingPassengerId.value=null
  }
}
function closePassengerModal() {
  if (passengerSubmitting.value) {
    return
  }

  passengerModalOpen.value = false
  passengerFormError.value = ''

  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}
watch(
  activeItem,
  async (value) => {
    if (
      value === 'passengers' &&
      !passengers.value.length &&
      !passengersLoading.value
    ) {
      await fetchPassengers()
    }
  }
)
</script>

<style scoped>
/* فاصله واقعی از کناره‌ها و max-width */
.profile-container {
  width: 100%;
  max-width: 1400px;
  margin-right: auto;
  margin-left: auto;
}

/*
  دسکتاپ:
  منوی راست | وسط | ستون چپ
*/
.profile-layout {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr) 290px;
  gap: 16px;
  align-items: start;
}

.profile-menu {
  grid-column: 1;
  overflow: hidden;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 15px rgb(0 0 0 / 7%);
}

.profile-menu-item {
  display: flex;
  width: 100%;
  min-height: 76px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border-bottom: 1px solid #f1f1f1;
  color: #777;
  transition: 0.2s;
}

.profile-menu-item-active {
  background: #14179e;
  color: #fff;
}

.profile-content {
  grid-column: 2;
  min-width: 0;
}

.profile-sidebar {
  grid-column: 3;
  min-width: 0;
}

/* دو div مستقل بالای ستون وسط */
.profile-top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 245px;
  gap: 16px;
}

.profile-user-info,
.profile-weather,
.account-card,
.advertising-card {
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 15px rgb(0 0 0 / 7%);
}

.profile-user-info {
  min-height: 155px;
  padding: 24px;
}

.profile-weather {
  display: flex;
  min-height: 155px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  text-align: center;
}

.user-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px 40px;
}

.user-info-item {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  font-size: 14px;
}

.user-info-label {
  width: 105px;
  flex-shrink: 0;
  font-weight: 700;
  color: #555;
}

/* چند div سفارش زیر هم */
.orders-section {
  margin-top: 32px;
}
.passengers-section{
    margin-top: 32px;
}
.orders-title {
  margin-bottom: 16px;
  padding-right: 12px;
  font-size: 18px;
  font-weight: 900;
  color: #555;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.order-card {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(100px, 1fr))
    130px;
  gap: 12px;
  align-items: center;
  min-height: 120px;
  padding: 20px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 12px rgb(0 0 0 / 5%);
}

.order-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  font-size: 13px;
  color: #777;
}

.order-label {
  font-weight: 700;
  color: #555;
}

.account-card {
  padding: 24px;
}

.advertising-card {
  display: flex;
  min-height: 350px;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  font-weight: 700;
  color: #333;
}

/* فقط در موبایل زیر هم قرار می‌گیرد */
@media (max-width: 767px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }

  .profile-menu,
  .profile-content,
  .profile-sidebar {
    grid-column: 1;
  }

  .profile-menu {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }

  .profile-menu-item {
    border-left: 1px solid #f1f1f1;
  }

  .profile-top {
    grid-template-columns: 1fr;
  }

  .user-info-grid {
    grid-template-columns: 1fr;
  }

  .order-card {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .order-card > :last-child {
    grid-column: 1 / -1;
  }
}
.profile-page{
  position:relative;
  width:100%;
  min-height:100vh;
  margin:0;
  padding:0;
  isolation:isolate;
}

.profile-background{
  position:fixed;
  inset:0;
  z-index:-1;
  background-image:url('/imgs/flight/background-profile.png');
  
}

.profile-page-content{
  width:100%;
  padding:32px 40px;
}

@media(max-width:767px){
  .profile-page-content{
    padding:24px 16px;
  }
}
.contract-modal-enter-active,
.contract-modal-leave-active{
  transition:opacity .2s ease;
}

.contract-modal-enter-active>div,
.contract-modal-leave-active>div{
  transition:transform .2s ease;
}

.contract-modal-enter-from,
.contract-modal-leave-to{
  opacity:0;
}

.contract-modal-enter-from>div,
.contract-modal-leave-to>div{
  transform:translateY(14px) scale(.98);
}
.profile-details-section{
  margin-top:32px;
}

.profile-details-header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:16px;
  margin-bottom:16px;
}

.profile-details-title{
  display:inline-block;
  padding:4px 8px;
  color:black;
  font-size:18px;
  font-weight:900;
}

.profile-details-card{
  min-height:215px;
  padding:24px 32px;
  border:1px solid #e5e7eb;
  border-radius:10px;
  background:#fff;
  box-shadow:0 2px 12px rgb(0 0 0 / 5%);
}

.profile-details-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:28px 80px;
}

.profile-detail-item{
  display:flex;
  align-items:center;
  gap:12px;
  min-width:0;
  font-size:15px;
  color:#555;
}

.profile-detail-label{
  font-weight:700;
}

.profile-detail-email{
  grid-column:1 / -1;
}

.profile-edit-field{
  position:relative;
  display:block;
}

.profile-edit-field>span{
  position:absolute;
  top:-8px;
  right:10px;
  z-index:1;
  padding:0 5px;
  background:#fff;
  font-size:11px;
  color:#555;
}

.profile-edit-field input,
.profile-edit-field select{
  width:100%;
  height:50px;
  padding:0 12px;
  border:1px solid #aaa;
  border-radius:4px;
  background:#fff;
  font-size:14px;
  outline:none;
}

.profile-edit-field input:focus,
.profile-edit-field select:focus{
  border-color:#14179e;
}

.profile-edit-modal-enter-active,
.profile-edit-modal-leave-active{
  transition:opacity .2s ease;
}

.profile-edit-modal-enter-from,
.profile-edit-modal-leave-to{
  opacity:0;
}

@media(max-width:767px){
  .profile-details-header{
    align-items:flex-start;
    flex-direction:column;
  }

  .profile-details-grid{
    grid-template-columns:1fr;
    gap:20px;
  }

  .profile-detail-email{
    grid-column:auto;
  }
}
@media(min-width:1024px){
  .profile-menu,.profile-sidebar{
    position:sticky;
    top:24px;
    align-self:start;
    height:max-content;
  }
}

/* Responsive order summaries; transaction cards retain their original layout. */
.orders-list {
  container-type: inline-size;
}
.order-card-summary {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.order-card-summary > :last-child {
  grid-column: 1 / -1;
}
.order-card-summary .order-column {
  min-width: 0;
  overflow-wrap: anywhere;
}
@container (min-width: 850px) {
  .order-card-summary {
    grid-template-columns: repeat(6, minmax(0, 1fr)) 115px;
  }
  .order-card-summary > :last-child {
    grid-column: auto;
  }
}
@container (max-width: 480px) {
  .order-card-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
<!--
|--------------------------------------------------------------------------
| FLOW کامل کنسل‌کردن بلیت در Profile
|--------------------------------------------------------------------------
|
| این Flow برای هر بلیت به‌صورت مستقل اجرا می‌شود.
| Provider هر پرواز از flightSupplier تشخیص داده می‌شود.
|
| Providerهای فعلی:
|
| NIRA
| MAHAN
| SEPEHRAN
| AIRTOUR
|
| منطق داخلی کنسلی هر Provider داخل Handler مخصوص خودش است،
| اما نتیجه نهایی همه Providerها باید به یک ساختار مشترک تبدیل شود.
|
|--------------------------------------------------------------------------
| مرحله 1: ساخت ردیف بلیت
|--------------------------------------------------------------------------
|
| برای هر پرواز و هر مسافر یک row ساخته می‌شود.
|
| شماره بلیت ابتدا از فیلدهای مستقیم مسافر خوانده می‌شود:
|
| goTicketNumber
| retTicketNumber
|
| اگر این فیلدها مقدار نداشته باشند، شماره بلیت از:
|
| flightJson.issue.ticketNumbers
|
| استخراج می‌شود.
|
| سپس براساس شماره بلیت، رکورد کنسلی داخل:
|
| flightJson.cancellations[]
|
| پیدا می‌شود.
|
|--------------------------------------------------------------------------
| مرحله 2: تشخیص امکان کنسلی
|--------------------------------------------------------------------------
|
| دکمه کنسلی فقط زمانی فعال است که:
|
| - Provider برای کنسلی Handler داشته باشد.
| - شماره بلیت موجود باشد.
| - زمان پرواز نگذشته باشد.
| - وضعیت بلیت cancel، cancelled یا canceled نباشد.
| - عملیات کنسلی قبلاً وارد وضعیت قفل‌شده نشده باشد.
|
| وضعیت‌های قفل‌شده:
|
| processing
| provider-cancelled
| settlement-pending
| success
| manual-review
|
| در این وضعیت‌ها عملیات Provider نباید دوباره اجرا شود.
|
|--------------------------------------------------------------------------
| مرحله 3: کلیک روی دکمه کنسلی
|--------------------------------------------------------------------------
|
| با اجرای openCancelTicket:
|
| 1- Provider تشخیص داده می‌شود.
|
| 2- Handler همان Provider دریافت می‌شود.
|
| 3- سرویس جریمه اولیه Provider فراخوانی می‌شود.
|
| برای نیرا:
|
| PenaltyNow
|
| این مرحله فقط برای نمایش مبلغ تقریبی به کاربر است.
|
| اطلاعات زیر در مودال نمایش داده می‌شود:
|
| - نام مسافر
| - مسیر
| - شماره بلیت
| - PNR
| - Provider
| - جریمه اولیه
| - مبلغ قابل استرداد اولیه
|
| در این مرحله هنوز:
|
| - Seat کنسل نشده است.
| - Provider Refund انجام نشده است.
| - بانک Refund نشده است.
| - سفرکارت افزایش پیدا نکرده است.
| - قرارداد Update نشده است.
|
|--------------------------------------------------------------------------
| مرحله 4: تأیید کاربر
|--------------------------------------------------------------------------
|
| پس از کلیک روی «بله، کنسل شود»، تابع:
|
| confirmCancelTicket
|
| اجرا می‌شود.
|
| ابتدا وضعیت همان شماره بلیت داخل flightJson برابر می‌شود با:
|
| processing
|
| سپس Handler مخصوص Provider اجرا می‌شود.
|
|--------------------------------------------------------------------------
| مرحله 5: Flow اختصاصی نیرا
|--------------------------------------------------------------------------
|
| ترتیب واقعی کنسلی نیرا:
|
| 1- ETR
| 2- CancelSeat
| 3- PenaltyNow مجدد
| 4- ETRefund
|
| توضیح:
|
| ETR
| برای دریافت Fare و Taxهای بلیت استفاده می‌شود.
|
| CancelSeat
| صندلی همان مسافر را آزاد می‌کند.
|
| اگر NewSplittedPNR برگردد، PNR جدید روی پرواز ذخیره می‌شود.
|
| PenaltyNow مجدد
| بعد از آزادسازی Seat اجرا می‌شود تا جریمه قطعی دریافت شود.
|
| ETRefund
| استرداد مالی را داخل نیرا ثبت می‌کند.
|
| خروجی استاندارد Handler نیرا شامل این موارد است:
|
| success
| provider
| providerStatus
| ticketNumber
| pnr
| newPnr
| penaltyAmount
| providerRefundAmount
| responses
|
|--------------------------------------------------------------------------
| مرحله 6: Provider کنسل شده است
|--------------------------------------------------------------------------
|
| وقتی Handler Provider موفق برگردد، یعنی بلیت در سیستم
| تأمین‌کننده کنسل شده است.
|
| وضعیت موقت داخل flightJson:
|
| provider-cancelled
|
| از این مرحله به بعد حتی اگر تسویه یا Update خطا بخورد،
| عملیات Provider نباید دوباره اجرا شود.
|
|--------------------------------------------------------------------------
| مرحله 7: دریافت اطلاعات پرداخت
|--------------------------------------------------------------------------
|
| اطلاعات پرداخت از:
|
| flightJson.payment
|
| خوانده می‌شود.
|
| نوع پرداخت نرمال می‌شود.
|
| مقدار اشتباه قدیمی:
|
| agancy
|
| به:
|
| agency
|
| تبدیل می‌شود.
|
| نوع‌های پشتیبانی‌شده:
|
| agency
| gateway
| travelcard
| travelcard-gateway
|
|--------------------------------------------------------------------------
| مرحله 8: محاسبه مبلغ قابل بازپرداخت
|--------------------------------------------------------------------------
|
| مبلغ پایه تصمیم‌گیری:
|
| providerRefundAmount
|
| یعنی مبلغی که Provider بعد از کسر جریمه اعلام کرده است.
|
| کاربر نباید بیشتر از مبلغ واقعی پرداخت‌شده خودش دریافت کند.
|
| برای پرداخت غیرآژانسی:
|
| customerRefundAmount
| حداکثر برابر مجموع:
|
| bankAmount + travelCardAmount
|
| است.
|
|--------------------------------------------------------------------------
| مرحله 9: تسویه پرداخت آژانسی
|--------------------------------------------------------------------------
|
| payment.type === 'agency'
|
| در این حالت:
|
| - Refund بانکی انجام نمی‌شود.
| - سفرکارت افزایش پیدا نمی‌کند.
| - مبلغ قابل استرداد به‌عنوان بستانکاری آژانس ثبت می‌شود.
|
| نتیجه:
|
| bankRefundAmount = 0
| travelCardRefundAmount = 0
| agencyCreditAmount = providerRefundAmount
|
| فعلاً این مبلغ داخل flightJson ثبت می‌شود.
|
|--------------------------------------------------------------------------
| مرحله 10: تسویه فقط درگاه
|--------------------------------------------------------------------------
|
| payment.type === 'gateway'
|
| مبلغ Refund بانک:
|
| min(providerRefundAmount, bankAmount)
|
| اطلاعات تراکنش بانکی از contract.paymentId خوانده می‌شود.
|
| سپس API Refund بانک فراخوانی می‌شود.
|
| مبلغ Refund هرگز نباید بیشتر از مبلغ پرداخت‌شده بانکی باشد.
|
|--------------------------------------------------------------------------
| مرحله 11: تسویه فقط سفرکارت
|--------------------------------------------------------------------------
|
| payment.type === 'travelcard'
|
| مبلغ قابل بازگشت:
|
| min(providerRefundAmount, travelCardAmount)
|
| برای بازگرداندن اعتبار سفرکارت این API فراخوانی می‌شود:
|
| PUT /api/SafarCard/update
|
| Payload:
|
| {
|   cardNumber,
|   amount:-restoreAmount,
|   description
| }
|
| نکته:
|
| برای افزایش اعتبار سفرکارت، amount باید منفی ارسال شود.
|
| مثال:
|
| مبلغ بازگشتی = 76000
|
| مقدار ارسالی:
|
| amount = -76000
|
|--------------------------------------------------------------------------
| مرحله 12: تسویه سفرکارت + درگاه
|--------------------------------------------------------------------------
|
| payment.type === 'travelcard-gateway'
|
| providerRefundAmount براساس نسبت پرداخت اولیه تقسیم می‌شود.
|
| مثال:
|
| bankAmount = 300000
| travelCardAmount = 122000
| totalPaid = 422000
|
| ابتدا نسبت بانک و سفرکارت محاسبه می‌شود.
|
| سپس:
|
| bankRefundAmount
| به بانک Refund می‌شود.
|
| travelCardRefundAmount
| با amount منفی به سفرکارت برگردانده می‌شود.
|
| هیچ‌کدام از این دو مبلغ نباید بیشتر از سهم اولیه همان
| منبع پرداخت باشد.
|
| اگر providerRefundAmount بیشتر از مجموع پرداخت کاربر باشد،
| مبلغ اضافه به کاربر پرداخت نمی‌شود و داخل:
|
| unresolvedAmount
|
| ثبت می‌شود.
|
|--------------------------------------------------------------------------
| مرحله 13: ذخیره نتیجه در flightJson
|--------------------------------------------------------------------------
|
| نتیجه کنسلی هر شماره بلیت داخل:
|
| flightJson.cancellations[]
|
| ذخیره می‌شود.
|
| چون یک پرواز ممکن است چند مسافر داشته باشد، برای هر
| ticketNumber یک رکورد مستقل نگهداری می‌شود.
|
| ساختار تقریبی:
|
| {
|   ticketNumber,
|   passengerId,
|   passengerName,
|   provider,
|   status,
|   providerStatus,
|   pnr,
|   newPnr,
|   origin,
|   destination,
|   penaltyAmount,
|   providerRefundAmount,
|   paymentType,
|   customerRefundAmount,
|   bankRefundAmount,
|   travelCardRefundAmount,
|   agencyCreditAmount,
|   unresolvedAmount,
|   settlementStatus,
|   bankRefundResult,
|   travelCardRefundResult,
|   providerResponses,
|   completedAt,
|   updatedAt
| }
|
| اگر قبلاً برای همان ticketNumber رکورد وجود داشته باشد،
| همان رکورد Update می‌شود و رکورد جدید تکراری ساخته نمی‌شود.
|
|--------------------------------------------------------------------------
| مرحله 14: وضعیت نهایی کنسلی
|--------------------------------------------------------------------------
|
| اگر Provider و تمام تسویه‌های موردنیاز موفق باشند:
|
| status = 'success'
| settlementStatus = 'success'
|
| اگر Provider کنسل شده ولی Refund بانک، برگشت سفرکارت
| یا ذخیره قرارداد مشکل داشته باشد:
|
| status = 'manual-review'
| settlementStatus = 'pending-manual'
|
| در این حالت کاربر نباید دوباره دکمه کنسلی را اجرا کند.
|
| اگر عملیات قبل از کنسل‌شدن Provider خطا بخورد:
|
| status = 'failed'
|
| در این حالت امکان تلاش مجدد وجود دارد.
|
|--------------------------------------------------------------------------
| مرحله 15: تغییر وضعیت مسافر
|--------------------------------------------------------------------------
|
| بعد از کنسلی Provider، وضعیت همان بلیت روی مسافر تغییر می‌کند.
|
| برای مسیر اول:
|
| goTicketStatus = 'cancel'
|
| برای مسیر دوم:
|
| retTicketStatus = 'cancel'
|
|--------------------------------------------------------------------------
| مرحله 16: تنظیم Load قرارداد
|--------------------------------------------------------------------------
|
| بعد از کنسلی:
|
| reduceFlightLoad = 1
| reduceHotelLoad = 0
|
|--------------------------------------------------------------------------
| مرحله 17: وضعیت کلی قرارداد
|--------------------------------------------------------------------------
|
| اگر فقط یک بلیت یا یک مسیر کنسل شده باشد:
|
| ticketStatus و confirmStatus قرارداد همچنان confirm می‌مانند.
|
| اگر تمام بلیت‌های تمام مسافران و تمام مسیرها کنسل شده باشند:
|
| ticketStatus = 'cancel'
| confirmStatus = 'cancel'
|
|--------------------------------------------------------------------------
| مرحله 18: Update قرارداد
|--------------------------------------------------------------------------
|
| کل قرارداد شامل این اطلاعات Update می‌شود:
|
| - flightJson جدید
| - cancellations[]
| - نتیجه Provider
| - نتیجه Refund بانک
| - نتیجه برگشت سفرکارت
| - goTicketStatus / retTicketStatus
| - reduceFlightLoad
| - reduceHotelLoad
| - وضعیت کلی قرارداد
|
| API:
|
| PUT /api/Contract/update
|
|--------------------------------------------------------------------------
| مرحله 19: نمایش وضعیت در Profile
|--------------------------------------------------------------------------
|
| وضعیت دکمه براساس flightJson.cancellations[] نمایش داده می‌شود.
|
| success:
| بلیت کنسل شده
|
| processing:
| در حال کنسلی
|
| provider-cancelled:
| کنسل شده؛ در انتظار تسویه
|
| settlement-pending:
| کنسل شده؛ در انتظار تسویه
|
| manual-review:
| کنسل شده؛ نیازمند پیگیری
|
| failed:
| تلاش مجدد برای کنسلی
|
|--------------------------------------------------------------------------
| قانون مهم جلوگیری از اجرای دوباره
|--------------------------------------------------------------------------
|
| بعد از موفقیت Provider، حتی اگر تسویه مالی یا Update قرارداد
| خطا بخورد، Provider Cancel و ETRefund نباید دوباره اجرا شوند.
|
| وضعیت‌های provider-cancelled و manual-review برای جلوگیری
| از همین تکرار داخل flightJson ذخیره می‌شوند.
|
|--------------------------------------------------------------------------
-->
