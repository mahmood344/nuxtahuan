<template>
  <div
    v-if="isHtml"
    class="html-content"
    v-html="displayValue"
  ></div>

  <span v-else>
    {{ displayValue }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: {
    type: [String, Number],
    default: ''
  },

  translateSepehran: {
    type: Boolean,
    default: false
  }
})

function translateSepehranRule(value) {
  if (typeof value !== 'string') {
    return value
  }

  const text = value
    .trim()
    .replace(/\s+/g, ' ')

  const normalized = text.toLowerCase()

  const formatNumber = number =>
    Number(number).toLocaleString('fa-IR')

  /*
   * up to 72 Hours prior to departure
   */
  const hoursMatch = normalized.match(
    /^up to (\d+) hours? prior to departure$/
  )

  if (hoursMatch) {
    return `تا ${formatNumber(hoursMatch[1])} ساعت پیش از پرواز`
  }

  /*
   * From 12 Hours befor departure until departure
   */
  const fromHoursMatch = normalized.match(
    /^from (\d+) hours? befor(?:e)? departure until departure$/
  )

  if (fromHoursMatch) {
    return `از ${formatNumber(fromHoursMatch[1])} ساعت مانده تا زمان پرواز`
  }

  if (normalized === 'noshow') {
    return 'عدم حضور مسافر'
  }

  if (normalized === 'nogo') {
    return 'عدم انجام سفر (NoGo)'
  }

  return value
}

const displayValue = computed(() => {
  if (!props.translateSepehran) {
    return props.value
  }

  return translateSepehranRule(props.value)
})

const isHtml = computed(() => {
  if (typeof displayValue.value !== 'string') {
    return false
  }

  return /<\/?[a-z][\s\S]*>/i.test(
    displayValue.value
  )
})
</script>

<style scoped>
.html-content {
  direction: rtl;
}

.html-content :deep(p) {
  margin: 0 0 10px;
  line-height: 2.15;
}

.html-content :deep(p:last-child) {
  margin-bottom: 0;
}

.html-content :deep(strong) {
  font-weight: 800;
}

.html-content :deep(br) {
  line-height: 2;
}

.html-content :deep(ul) {
  list-style: disc;
  padding-right: 20px;
}

.html-content :deep(ol) {
  list-style: decimal;
  padding-right: 20px;
}
</style>