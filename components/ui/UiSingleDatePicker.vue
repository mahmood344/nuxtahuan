<script setup>
import {
  computed,
  ref,
  watch,
  onMounted,
  onBeforeUnmount
} from 'vue'

import { useRoute } from 'vue-router'
import jalaali from 'jalaali-js'

const {
  toGregorian,
  toJalaali,
  isValidJalaaliDate
} = jalaali

const route = useRoute()

const isHomePage = computed(() =>
  route.path === '/' || route.path === '/home'
)

const isMobileCalendar = ref(false)

let mobileMediaQuery = null

// ==========================================
// Responsive Calendar
// ==========================================

function syncCalendarMode(event) {
  if (typeof window === 'undefined') return

  isMobileCalendar.value =
    event?.matches ?? window.innerWidth < 768
}

onMounted(() => {
  mobileMediaQuery = window.matchMedia(
    '(max-width: 767px)'
  )

  syncCalendarMode(mobileMediaQuery)

  if (mobileMediaQuery.addEventListener) {
    mobileMediaQuery.addEventListener(
      'change',
      syncCalendarMode
    )
  } else {
    mobileMediaQuery.addListener?.(
      syncCalendarMode
    )
  }
})

onBeforeUnmount(() => {
  if (!mobileMediaQuery) return

  if (mobileMediaQuery.removeEventListener) {
    mobileMediaQuery.removeEventListener(
      'change',
      syncCalendarMode
    )
  } else {
    mobileMediaQuery.removeListener?.(
      syncCalendarMode
    )
  }
})

// ==========================================
// Props / Emits
// ==========================================

const props = defineProps({
  modelValue: {
    type: [String, Array],
    default: ''
  },

  label: {
    type: String,
    default: 'تاریخ'
  },

  placeholder: {
    type: String,
    default: 'انتخاب تاریخ'
  },

  minDate: {
    type: String,
    default: ''
  },

  single: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'change'
])

const showPicker = ref(false)

const styles = {
  'primary-color': 'var(--color-primary)',
  'secondary-color': 'var(--color-primary)',
  'in-range-background': 'var(--color-primary-light)'
}

// ==========================================
// Normalize Digits
// ==========================================

function latinDigits(value) {
  return String(value ?? '')
    .replace(
      /[۰-۹]/g,
      d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    )
    .replace(
      /[٠-٩]/g,
      d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    )
}

const toPersianDigits = value =>
  String(value ?? '').replace(
    /\d/g,
    d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]
  )

// ==========================================
// Normalize Date
// ==========================================

function normalizeOneDate(value) {
  const raw = latinDigits(value).trim()

  if (!raw) return ''

  const match =
    raw.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/) ||
    raw.match(/^(\d{4})(\d{2})(\d{2})$/)

  if (!match) return ''

  let year = Number(match[1])
  let month = Number(match[2])
  let day = Number(match[3])

  try {
    // تبدیل تاریخ شمسی به میلادی
    if (year >= 1300 && year < 1500) {
      if (!isValidJalaaliDate(year, month, day)) {
        return ''
      }

      const g = toGregorian(year, month, day)

      year = g.gy
      month = g.gm
      day = g.gd
    }

    if (year < 1700) return ''

    // اعتبارسنجی تاریخ میلادی
    const check = new Date(
      Date.UTC(year, month - 1, day)
    )

    if (
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day
    ) {
      return ''
    }

    // بررسی قابلیت تبدیل به تقویم شمسی
    toJalaali(year, month, day)

    return (
      `${year}/` +
      `${String(month).padStart(2, '0')}/` +
      `${String(day).padStart(2, '0')}`
    )
  } catch {
    return ''
  }
}

// ==========================================
// Get Dates
// ==========================================

function getDates(value) {
  const list = Array.isArray(value)
    ? value
    : String(value ?? '').split(',')

  return list
    .map(normalizeOneDate)
    .filter(Boolean)
}

// ==========================================
// Normalize Parent Value
// ==========================================

function normalizeValue(value) {
  const dates = getDates(value)

  if (props.single) {
    return dates[0] || ''
  }

  return dates.slice(0, 2).join(',')
}

const date = ref(
  normalizeValue(props.modelValue)
)

// ==========================================
// PersianDatePicker Internal Model
// ==========================================
//
// Single:
// "2026/12/06"
//
// Range:
// ["2026/12/06", "2026/12/09"]
//
// Empty:
// ""
//
// مقدار ارسالی به Parent همچنان رشته است.
// ==========================================

const pickerModel = computed({
  get() {
    const dates = getDates(date.value)

    if (props.single) {
      return dates[0] || ''
    }

    // جلوگیری از ارسال بازه ناقص به DatePicker
    if (dates.length < 2) {
      return ''
    }

    return dates.slice(0, 2)
  },

  set(value) {
    if (!showPicker.value) return

    const dates = getDates(value)

    // انتخاب تاریخ تکی
    if (props.single) {
      if (!dates[0]) return
    } else {
      // تا انتخاب هر دو تاریخ صبر می‌کنیم
      if (dates.length < 2) return
    }

    const normalized = normalizeValue(value)

    if (!normalized) return

    date.value = normalized

    // پس از تکمیل انتخاب، تقویم بسته شود
    showPicker.value = false

    if (
      normalized !== normalizeValue(props.modelValue)
    ) {
      emit('update:modelValue', normalized)
      emit('change', normalized)
    }
  }
})

// ==========================================
// Display Jalali Date
// ==========================================

function displayJalali(value) {
  const normalized = normalizeOneDate(value)

  if (!normalized) return ''

  const parts = normalized.match(
    /^(\d{4})\/(\d{2})\/(\d{2})$/
  )

  if (!parts) return ''

  const year = Number(parts[1])
  const month = Number(parts[2])
  const day = Number(parts[3])

  try {
    const j = toJalaali(year, month, day)

    return toPersianDigits(
      `${j.jy}/` +
      `${String(j.jm).padStart(2, '0')}/` +
      `${String(j.jd).padStart(2, '0')}`
    )
  } catch {
    return ''
  }
}

// ==========================================
// Display Input Value
// ==========================================

const displayValue = computed(() => {
  const [from, to] = getDates(props.modelValue)

  if (props.single) {
    return from ? displayJalali(from) : ''
  }

  if (from && to) {
    return `از ${displayJalali(from)} تا ${displayJalali(to)}`
  }

  return from
    ? `از ${displayJalali(from)}`
    : ''
})

// ==========================================
// Disable Past Dates
// ==========================================

function disablePastDates(value) {
  const normalized = normalizeOneDate(value)

  const match = normalized.match(
    /^(\d{4})\/(\d{2})\/(\d{2})$/
  )

  if (!match) return false

  const selected = Date.UTC(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  )

  const today = new Date()

  const midnight = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  )

  return selected < midnight
}

const normalizedMinDate = computed(() => {
  return normalizeOneDate(props.minDate) || undefined
})

// ==========================================
// Open / Close / Clear
// ==========================================

function openPicker() {
  date.value = normalizeValue(props.modelValue)

  showPicker.value = true
}

function closePicker() {
  showPicker.value = false
}

function clearDate(event) {
  event?.stopPropagation()

  showPicker.value = false
  date.value = ''

  emit('update:modelValue', '')
  emit('change', '')
}

// ==========================================
// Sync Parent / URL
// ==========================================

watch(
  () => props.modelValue,
  value => {
    const normalized = normalizeValue(value)

    if (date.value !== normalized) {
      date.value = normalized
    }
  },
  {
    deep: true,
    flush: 'sync'
  }
)

// ==========================================
// Mode Change
// ==========================================

watch(
  () => props.single,
  () => {
    showPicker.value = false

    date.value = normalizeValue(props.modelValue)
  }
)

defineExpose({
  openPicker
})
</script>

<template>
  <div
    dir="rtl"
    class="flex w-full justify-center"
  >
    <div
      class="relative w-full"
      :class="isHomePage ? '' : 'max-w-[280px]'"
    >
      <!-- Date Input -->

      <div
        class="relative cursor-pointer"
        @click="openPicker"
      >
        <UiBaseInput
          :model-value="displayValue"
          :label="label"
          :placeholder="placeholder"
          readonly
          icon='<i class="bi bi-calendar3"></i>'
          icon-position="right"
          input-class="cursor-pointer"
          class="!mb-0 w-full"
          :class="{
            'compact-date-input': !isHomePage
          }"
        />

        <!-- Clear Date -->

        <button
          v-if="normalizeValue(props.modelValue)"
          type="button"
          class="
            absolute
            top-1/2
            z-30
            -translate-y-1/2
            text-[var(--color-gray-400)]
            transition-colors
            hover:text-[var(--color-red-500)]
          "
          :class="
            isHomePage
              ? 'left-10'
              : 'left-8 text-[12px]'
          "
          @click.stop="clearDate"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Persian DatePicker -->

      <PersianDatePicker
        :key="single ? 'single' : 'range'"
        v-model="pickerModel"
        :mode="single ? 'single' : 'range'"
        class="hidden"
        :styles="styles"
        :show="showPicker"
        :modal="isMobileCalendar"
        :auto-submit="true"
        format="YYYY/MM/DD"
        :disable="disablePastDates"
        locale="fa,en"
        :min="normalizedMinDate"
        @close="closePicker"
      >
        <template #icon></template>

        <template #footer>
          {{ label }}
        </template>
      </PersianDatePicker>
    </div>
  </div>
</template>

<style scoped>
:deep(.compact-date-input input) {
  height: 44px !important;
  min-height: 44px !important;
  font-size: 11px !important;
  font-weight: bold;
}

:deep(.compact-date-input > div) {
  min-height: 44px !important;
}

:deep(.compact-date-input label) {
  font-size: 10px !important;
}
</style>