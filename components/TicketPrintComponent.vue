<template>
  <section class="ticket-list">
    <div
      v-for="ticket in tickets"
      :key="ticket.key"
      class="ticket-sheet"
    ><div
  v-if="ticket.isCancelled"
  class="cancel-stamp"
>
  کنسل شد
</div>
    <article
    class="ticket-page overflow-hidden rounded-3xl border border-blue-900 bg-white shadow-lg"
    >
      <!-- Header -->
      <header
  class="ticket-header flight-ticket-header flex flex-col gap-5 bg-blue-900 px-6 py-4 text-white md:flex-row md:items-center md:justify-between"
>
        <div>
          <p class="text-sm font-bold text-blue-100">
            بلیت الکترونیکی پرواز
          </p>

          <h2 class="mt-1 text-2xl font-black text-white">
            {{ ticket.originName }}
            به
            {{ ticket.destinationName }}
          </h2>
        </div>

        <div
          class="grid min-w-0 grid-cols-2 gap-x-5 gap-y-3"
        >
          <div>
            <span class="block text-right text-base font-semibold text-blue-200">
              شماره قرارداد
            </span>

            <p class="mt-1 text-right text-xl font-black text-white" dir="ltr">
              {{ ticket.contractId }}
            </p>
          </div>

          <div>
            <span class="text-base font-semibold text-blue-200">
              شماره بلیت
            </span>

            <p
              dir="ltr"
              class="mt-1 break-all font-mono text-xl font-black text-white"
            >
              {{ ticket.ticketNo }}
            </p>
          </div>

        </div>

        <div
         class="ticket-company rounded-2xl bg-white px-4 py-3 text-center text-blue-900"
        >
          <p class="text-xs">
            شرکت خدمات مسافرتی
          </p>

          <p class="mt-1 text-lg font-black">
            آهوان
          </p>
        </div>
      </header>

      <!-- Main information -->
      <div
        class="grid grid-cols-1 lg:grid-cols-12"
      >
        <!-- Airline and booking -->
        <section
          class="border-b border-blue-100 p-6 lg:col-span-3 lg:border-b-0 lg:border-l"
        >
          <h3
            class="mb-4 text-lg font-black text-blue-900"
          >
            اطلاعات پرواز
          </h3>

          <dl class="space-y-3 text-base">
            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                ایرلاین
              </dt>

              <dd
                class="font-bold text-blue-900"
              >
                {{ ticket.airlineName }}
              </dd>
            </div>

            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                کد ایرلاین
              </dt>

              <dd
                dir="ltr"
                class="font-mono font-bold"
              >
                {{ ticket.airlineCode }}
              </dd>
            </div>

            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                شماره پرواز
              </dt>

              <dd
                dir="ltr"
                class="font-bold"
              >
                {{ ticket.flightNo }}
              </dd>
            </div>

            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                کلاس نرخی
              </dt>

              <dd
                dir="ltr"
                class="font-bold"
              >
                {{ ticket.flightClass || '-' }}
              </dd>
            </div>

            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                کد رزرو
              </dt>

              <dd
                dir="ltr"
                class="font-mono text-lg font-black text-blue-900"
              >
                {{ ticket.pnr }}
              </dd>
            </div>

            <div
              class="flex items-center justify-between gap-4"
            >
              <dt class="text-slate-500">
                وضعیت
              </dt>

              <dd
                class="text-base font-bold text-emerald-700"
              >
                {{ getStatusTitle(ticket.status) }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-4">
              <dt class="text-slate-500">تاریخ رزرو</dt>
              <dd dir="ltr" class="font-bold text-slate-900">
                {{ formatBookingDate(issueDate) }}
              </dd>
            </div>

            <div class="flex items-center justify-between gap-4">
              <dt class="text-slate-500">ساعت رزرو</dt>
              <dd dir="ltr" class="font-bold text-slate-900">
                {{ issueTime || '-' }}
              </dd>
            </div>
          </dl>
        </section>

        <!-- Route -->
        <section
          class="border-b border-blue-100 p-6 lg:col-span-6 lg:border-b-0 lg:border-l"
        >
          <div
            class="flex items-start justify-between gap-4"
          >
            <div class="text-center">
  <p
    class="text-3xl font-black text-blue-900"
  >
    {{ ticket.origin }}
  </p>

  <p
    class="mt-2 text-lg font-semibold text-slate-700"
  >
    {{ ticket.originName }}
  </p>

  <p
    v-if="ticket.originAirportName"
    class="mt-1 max-w-[180px] text-sm leading-5 text-slate-500"
  >
    {{ ticket.originAirportName }}
  </p>
</div>

            <div
              class="mt-4 flex flex-1 items-center px-2"
            >
              <span
                class="h-3 w-3 rounded-full bg-blue-900"
              ></span>

              <span
                class="mx-2 flex-1 border-t-2 border-dashed border-blue-300"
              ></span>

              <span
  class="inline-block text-2xl text-blue-900"
  style="transform: scaleX(-1);"
>
  ✈
</span>

              <span
                class="mx-2 flex-1 border-t-2 border-dashed border-blue-300"
              ></span>

              <span
                class="h-3 w-3 rounded-full bg-blue-900"
              ></span>
            </div>

           <div class="text-center">
  <p
    class="text-3xl font-black text-blue-900"
  >
    {{ ticket.destination }}
  </p>

  <p
    class="mt-2 text-lg font-semibold text-slate-700"
  >
    {{ ticket.destinationName }}
  </p>

  <p
    v-if="ticket.destinationAirportName"
    class="mt-1 max-w-[180px] text-sm leading-5 text-slate-500"
  >
    {{ ticket.destinationAirportName }}
  </p>
</div>
          </div>

          <div
            class="mt-8 grid grid-cols-1 gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-3"
          >
            <div class="text-center">
              <p class="text-sm text-slate-500">
                تاریخ پرواز
              </p>

              <p
                class="mt-2 text-lg font-bold text-slate-900"
              >
                {{ ticket.departurePersianDate }}
              </p>
            </div>

            <div class="text-center">
              <p class="text-sm text-slate-500">
                روز پرواز
              </p>

              <p class="mt-2 text-lg font-bold text-slate-900">
                {{ getFlightWeekday(ticket.departureDate, ticket.flight?.depDate) }}
              </p>
            </div>

            <div class="text-center">
              <p class="text-sm text-slate-500">
                ساعت حرکت
              </p>

              <p
                dir="ltr"
                class="mt-2 text-lg font-bold text-slate-900"
              >
                {{ ticket.departureTime }}
              </p>
            </div>

            <div class="text-center">
              <p class="text-sm text-slate-500">
                ساعت ورود
              </p>

              <p
                dir="ltr"
                class="mt-2 text-lg font-bold text-slate-900"
              >
                {{ String(ticket.flight?.arrTime ?? '').trim().slice(0, 5) || '-' }}
              </p>
              <p v-if="ticket.flight?.flightSupplier === 'AIRTOUR' && ticket.flight?.arrDate && String(ticket.flight.arrDate).slice(0,10) !== String(ticket.departureDate).slice(0,10)" class="text-xs text-slate-600">
                {{ formatBookingDate(String(ticket.flight.arrDate)) }}
              </p>
            </div>

            <div class="text-center">
              <p class="text-sm text-slate-500">
                نوع سفر
              </p>

              <p
                class="mt-2 text-lg font-bold text-slate-900"
              >
                {{
                  ticket.journeyType ===
                  'Domestic'
                    ? 'داخلی'
                    : 'خارجی'
                }}
              </p>
            </div>

            <div class="text-center">
              <p class="text-sm text-slate-500">
                تایپ هواپیما
              </p>

              <p
                dir="ltr"
                class="mt-2 text-lg font-bold text-slate-900"
              >
                {{ String(ticket.flight?.airplaneType ?? '').trim() || '-' }}
              </p>
            </div>
          </div>

          <!-- <div
            class="mt-5 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          >
            <span>
              بار مجاز
            </span>

            <strong>
              ۲۰ کیلوگرم
            </strong>
          </div> -->
        </section>

        <!-- Passenger -->
        <section
          class="bg-[#d5af81] p-6 lg:col-span-3"
        >
          <h3
            class="mb-5 text-sm font-bold text-blue-950"
          >
            اطلاعات مسافر
          </h3>

          <dl class="space-y-5 text-sm">
            <div>
              <dt
                class="text-xs text-blue-950/70"
              >
                نام و نام خانوادگی
              </dt>

              <dd
                dir="ltr"
                class="mt-1 break-words text-left font-bold text-blue-950"
              >
                {{ ticket.passengerFullName }}
              </dd>
            </div>

           <div v-if="ticket.nationalCode && ticket.nationalCode !== '-'">
  <dt class="text-sm font-semibold text-blue-950/70">
    کد ملی
  </dt>
  <dd dir="ltr" class="mt-1 text-left font-mono text-xl font-black text-blue-950">
    {{ ticket.nationalCode }}
  </dd>
</div>

<div v-if="ticket.passportNumber && ticket.passportNumber !== '-'">
  <dt class="text-xs text-blue-950/70">
    شماره پاسپورت
  </dt>
  <dd dir="ltr" class="mt-1 text-left font-bold text-blue-950">
    {{ ticket.passportNumber }}
  </dd>
</div>
<div>
  <dt class="text-xs text-blue-950/70">
    ملیت
  </dt>

  <dd class="mt-1 font-bold text-blue-950">
    {{ ticket.nationality || '-' }}
  </dd>
</div>
<div>
  <dt class="text-xs text-blue-950/70">
    جنسیت
  </dt>

  <dd class="mt-1 font-bold text-blue-950">
    {{ticket.genderTitle || '-'}}
  </dd>
</div>
            <div>
              <dt
                class="text-xs text-blue-950/70"
              >
                رده سنی
              </dt>

              <dd
                class="mt-1 font-bold text-blue-950"
              >
                {{ ticket.passengerTypeTitle }}
              </dd>
            </div>

            <div>
              <dt
                class="text-xs text-blue-950/70"
              >
                مبلغ کل
              </dt>

              <dd
                class="mt-1 text-lg font-black text-blue-950"
              >
                {{ formatTicketAmount(ticket, ticket.totalPrice, 'totalPrice') }}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <!-- Price details -->
      <section
        class="border-t border-blue-100 px-6 py-5"
      >
        <div
          class="grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          <div
            class="rounded-xl bg-slate-50 p-3"
          >
            <p class="text-xs text-slate-500">
              مبلغ پایه
            </p>

            <p class="mt-1 font-bold">
              {{ formatTicketAmount(ticket, ticket.fare, 'fare') }}
            </p>
          </div>

          <div
            class="rounded-xl bg-slate-50 p-3"
          >
            <p class="text-xs text-slate-500">
              مالیات
            </p>

            <p class="mt-1 font-bold">
              {{ formatTicketAmount(ticket, getTaxesTotal(ticket.taxes), 'tax') }}
            </p>
          </div>

          <div class="rounded-xl bg-slate-50 p-3">
  <p class="text-xs text-slate-500">
    بار مجاز
  </p>

  <p class="mt-1 font-bold">
    {{ ticket.baggageAllowance || '-' }}
  </p>
</div>

          <div
            class="rounded-xl bg-blue-900 p-3 text-white"
          >
            <p class="text-xs text-blue-200">
              مبلغ نهایی
            </p>

            <p class="mt-1 font-black">
              {{ formatTicketAmount(ticket, ticket.totalPrice, 'totalPrice') }}
            </p>
          </div>
        </div>
        <p v-if="ticket.priceScope" class="mt-2 text-xs text-slate-500">
          مبالغ درج‌شده مجموع دو مسیر رفت و برگشت است.
        </p>
      </section>

      <!-- Rules -->
      <footer
        class="px-6 py-4"
      >
        <h3
          class="font-bold text-blue-900"
        >
          قوانین و مقررات
        </h3>

        <!-- قوانین همان مسیر؛ در صفحه و PDF به‌صورت باز نمایش داده می‌شوند. -->
        <div class="refund-section mt-3" dir="rtl">
          <template v-if="ticket.refundRules?.length">
            <ul
              class="refund-grid"
              :style="{ '--refund-columns': Math.min(4, Math.max(1, Math.ceil(ticket.refundRules.length / 2))) }"
            >
              <li
                v-for="(rule, index) in ticket.refundRules"
                :key="index"
                class="refund-rule"
                :class="{ 'refund-rule-full': !!rule.detail }"
              >
                <span class="refund-index">{{ formatPrice(index + 1) }}.</span>
                <div class="refund-rule-body">
                  <div class="refund-rule-heading">
                    <span>{{ rule.title }}</span>
                    <span
                      v-if="rule.penaltyPercent != null || rule.penaltyAmount != null"
                      class="refund-penalty"
                    >{{ formatRefundPenalty(rule) }}</span>
                  </div>
                  <p v-if="rule.detail" class="refund-detail">{{ rule.detail }}</p>
                </div>
              </li>
            </ul>
            <!-- <p
              v-if="ticket.refundRulesSource === 'saved'"
              class="mt-2 text-xs leading-5 text-slate-500"
            >قوانین ثبت‌شده هنگام خرید.</p> -->
          </template>
          <p v-else class="mt-2 text-xs leading-5 text-slate-600">
            جزئیات قوانین کنسلی برای این پرواز در دسترس نیست؛ مبلغ جریمه مطابق قوانین تأمین‌کننده تعیین می‌شود.
          </p>
        </div>

        <div
          class="mt-4 flex flex-col gap-2 text-xs text-slate-500 md:flex-row md:items-center md:justify-between"
        >
          <p>
            پشتیبانی آهوان:
            <strong dir="ltr">
              02141889
            </strong>
          </p>

          <p>
            تهران، ضلع شمال غربی میدان آرژانتین، ساختمان بانک تجارت، پلاک ۱۸
          </p>
        </div>
      </footer>
    </article>
    </div>
    
  </section>
</template>

<script setup lang="ts">
type EtrTax = {
  TaxAmount: number | string
  TaxCode: string
}

type PrintableRefundRule = {
  title: string
  detail?: string
  penaltyPercent?: number
  penaltyAmount?: number
  currency?: string
}

type PrintableTicket = {
  priceScope?: 'round-trip' | 'included-in-outbound'
  originAirportName?: string
  destinationAirportName?: string
  isCancelled?: boolean
  passportNumber?: string
  nationality?: string
  genderTitle?: string
  refundRules?: PrintableRefundRule[]
  refundRulesSource?: 'live' | 'saved' 
  baggageAllowance?: string
  key: string
  contractId: number
  airlineCode: string
  airlineName: string
  passengerFullName: string
  passengerFirstName: string
  passengerLastName: string
  passengerType: string
  passengerTypeTitle: string
  nationalCode: string
  ticketNo: string
  pnr: string
  flightNo: string
  flightClass: string
  journeyType: string
  origin: string
  originName: string
  destination: string
  destinationName: string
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
  etr: any
}

defineProps<{
  tickets: PrintableTicket[]
  issueDate?: string | null
  issueTime?: string | null
}>()

// تاریخ رزرو از قرارداد خوانده می‌شود، نه از تاریخ حرکت یا پاسخ ETR.
const formatBookingDate = (value?: string | null): string => {
  const dateOnly = String(value || '').trim().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return '-'
  const date = new Date(`${dateOnly}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateOnly) return '-'
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'UTC'
  }).format(date)
}

// روز هفته از تاریخ حرکت همان پرواز، بدون جابه‌جایی منطقه زمانی.
const getFlightWeekday = (departureDate: unknown, fallbackDate: unknown): string => {
  for (const value of [departureDate, fallbackDate]) {
    const dateOnly = String(value ?? '').trim().slice(0, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) continue
    const date = new Date(`${dateOnly}T00:00:00Z`)
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== dateOnly) continue
    return new Intl.DateTimeFormat('fa-IR', { weekday: 'long', timeZone: 'UTC' }).format(date)
  }
  return '-'
}

const formatPrice = (
  value: number | string
): string => {
  return new Intl.NumberFormat(
    'fa-IR'
  ).format(
    Number(value || 0)
  )
}

// در برگشت ایرتور، مبالغ اصلی مسافر از ticket-info برای نمایش خوانده می‌شوند.
// مقادیر محاسباتی قرارداد و کارت (که مانع جمع دوباره‌اند) تغییر نمی‌کنند.
const formatTicketAmount = (
  ticket: PrintableTicket,
  value: number | string,
  field: 'totalPrice' | 'fare' | 'tax'
): string => {
  const displayValue = ticket.priceScope === 'included-in-outbound'
    ? ticket.etr?.[field]
    : value
  if (displayValue == null || String(displayValue).trim() === '' ||
      !Number.isFinite(Number(displayValue)) || Number(displayValue) < 0) return '-'
  return formatPrice(displayValue) + ' ریال'
}

const formatRefundPenalty = (rule: PrintableRefundRule): string => {
  const values: string[] = []
  if (rule.penaltyPercent != null) values.push(`${formatPrice(rule.penaltyPercent)}٪ جریمه`)
  if (rule.penaltyAmount != null) {
    const currency = String(rule.currency || '').trim()
    values.push(`جریمه ${formatPrice(rule.penaltyAmount)}${currency ? ' ' + (currency.toUpperCase() === 'IRR' ? 'ریال' : currency) : ' (واحد اعلام نشده)'}`)
  }
  return values.join(' / ')
}

const getTaxesTotal = (
  taxes: EtrTax[]
): number => {
  if (!Array.isArray(taxes)) {
    return 0
  }

  return taxes.reduce(
    (total, tax) =>
      total +
      Number(
        tax?.TaxAmount || 0
      ),
    0
  )
}

const getStatusTitle = (
  status: unknown
): string => {
  const value =
    String(status || '')
      .trim()
      .toUpperCase()

  if (value === 'CANCELLED') return 'کنسل شده'

  if (
    value === 'OPEN FOR USE' ||
    value === 'O'
  ) {
    return 'صادر شده'
  }

  if (
    value === 'REFUNDED' ||
    value === 'R'
  ) {
    return 'استرداد شده'
  }

  if (
    value === 'USED' ||
    value === 'F'
  ) {
    return 'استفاده شده'
  }

  return (
    String(status || '').trim() ||
    'صادر شده'
  )
}
</script>

<style scoped>
.refund-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 18px;
  padding: 0;
  list-style: none;
  color: #334155;
  font-size: 12px;
  line-height: 1.65;
}
.refund-rule {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 5px;
  min-width: 0;
  padding: 0;
  overflow-wrap: anywhere;
}
.refund-index {
  font-weight: 700;
  color: #334155;
  white-space: nowrap;
}
.refund-rule-body {
  min-width: 0;
}
/* بلیت دسکتاپ/PDF: قوانین کوتاه (تا ۸ مورد) در دو ردیف.
   متن‌های طولانی و موبایل بدون حذف محتوا به ردیف بعد می‌روند. */
@media (min-width: 900px) {
  .refund-grid {
    grid-template-columns: repeat(var(--refund-columns, 2), minmax(0, 1fr));
  }
}
@media (max-width: 479px) {
  .refund-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
.refund-rule-full { grid-column: 1 / -1; }
.refund-rule-heading {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  column-gap: 6px;
  row-gap: 0;
}
.refund-penalty {
  flex-shrink: 0;
  font-weight: 700;
  color: #1e3a8a;
}
.refund-detail {
  margin-top: 3px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.ticket-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.ticket-sheet {
  width: 100%;
}

.ticket-page {
  width: 100%;
  break-inside: avoid;
  page-break-inside: avoid;
}
.ticket-sheet{
  position:relative;
  width:100%;
}

.cancel-stamp{
  position:absolute;
  top:50%;
  left:50%;
  transform:translate(-50%,-50%) rotate(-20deg);
  z-index:999;
  padding:12px 40px;
  border:4px solid #dc2626;
  border-radius:14px;
  color:#dc2626;
  font-size:34px;
  font-weight:900;
  opacity:.7;
  pointer-events:none;
  white-space:nowrap;
}
</style>