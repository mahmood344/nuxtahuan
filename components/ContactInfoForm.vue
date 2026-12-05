<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useCookie } from '#app'
import { useFlightStore } from '~/stores/flights'
const route = useRoute()
const flightStore = useFlightStore()
const isHotelBooking = computed(() => route.path.startsWith('/hotels'))
const emit = defineEmits(['submit'])
const props = defineProps({ loading: { type: Boolean, default: false } })
const contactDescription = computed(() => isHotelBooking.value
  ? 'لطفا توجه داشته باشید که لینک دانلود واچر به این اطلاعات تماس ارسال خواهد شد.'
  : 'لطفا توجه داشته باشید که لینک دانلود بلیط به این اطلاعات تماس ارسال خواهد شد.')
const phone = ref(''), email = ref(''), buyForOther = ref(false), otherPhone = ref('')
const errors = ref({ phone: '', email: '', otherPhone: '', company: '' })
const userCookie = useCookie('user_data', { default: () => null })
const user = computed(() => { try { const raw = userCookie.value; const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw; return parsed?.data ?? parsed } catch { return null } })
const isCompanyAccount = computed(() => Number(user.value?.companyId) === 1)
const accountKey = computed(() => isCompanyAccount.value && user.value?.mobile ? `${user.value.mobile}:1` : '')
const buyingForCompany = computed(() => isCompanyAccount.value && buyForOther.value)
function toEnglishDigits(value) { return String(value ?? '').replace(/[۰-۹]/g, d => String(d.charCodeAt(0)-1776)).replace(/[٠-٩]/g, d => String(d.charCodeAt(0)-1632)) }
function isValidPhone(value) { return /^09\d{9}$/.test(toEnglishDigits(value).trim().replace(/\s+/g,'')) }
function isValidEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value ?? '').trim()) }
function extractValue(value) { return value?.target?.value ?? value?.value ?? value ?? '' }
watch(user, value => { phone.value = toEnglishDigits(value?.mobile).trim().replace(/\s+/g,''); errors.value.phone = '' }, { immediate: true })
watch(accountKey, key => { flightStore.setContractCompanyAccount(key); buyForOther.value = false; otherPhone.value = ''; flightStore.selectedContractCompany = null }, { immediate: true })
function loadCompanies() { if (!accountKey.value) return; flightStore.setContractCompanyAccount(accountKey.value); return flightStore.loadContractCompanies(accountKey.value) }
watch(buyForOther, enabled => { errors.value.company = ''; errors.value.otherPhone = ''; if (enabled && isCompanyAccount.value) loadCompanies(); else flightStore.selectedContractCompany = null })
function onCompanyChange(value) { const code = String(value?.code ?? extractValue(value)); flightStore.selectedContractCompany = flightStore.contractCompanies.find(item => item.code === code) ?? null; errors.value.company = '' }
const displayedPhone = computed(() => buyForOther.value ? otherPhone.value : phone.value)
function onDisplayedPhoneChange(value) { if (!buyForOther.value) return; otherPhone.value = toEnglishDigits(extractValue(value)).replace(/\D/g,'').slice(0,11); errors.value.otherPhone = '' }
function onEmailChange(value) { email.value = String(extractValue(value)); errors.value.email = '' }
function validateAll() {
  const next = { phone: '', email: '', otherPhone: '', company: '' }
  if (!isValidPhone(phone.value)) next.phone = 'شماره موبایل حساب کاربری معتبر نیست'
  if (buyForOther.value && !isValidPhone(otherPhone.value)) next.otherPhone = 'شماره موبایل شخص دیگر معتبر نیست'
  if (!email.value.trim()) next.email = 'ایمیل الزامی است'; else if (!isValidEmail(email.value)) next.email = 'ایمیل معتبر نیست'
  errors.value = next
  return Object.values(next).every(error => !error)
}
function getData() {
  const other = buyForOther.value
  const company = buyingForCompany.value ? flightStore.selectedContractCompany : null
  return { phone: phone.value, email: email.value.trim(), buyForOther: other, recipientPhone: other ? otherPhone.value : phone.value, buyForCompany: !!company, companyName: company?.company ?? '', accountCode: company?.code ?? null }
}
function onSubmit() { emit('submit') }
defineExpose({ validateAll, getData })
</script>
<template>
  <section
    dir="rtl"
    class="rounded-[24px] border border-gray-100 bg-white p-6 shadow-sm"
  >
    <!-- عنوان و توضیحات -->
    <div class="mb-6">
      <h2 class="text-lg font-bold text-gray-800">
        اطلاعات تماس
      </h2>

      <div class="mt-3 flex items-start gap-2 text-sm text-gray-600">
        <i class="bi bi-info-circle mt-0.5 text-lg text-gray-800"></i>

        <p>{{ contactDescription }}</p>
      </div>

      <div class="mt-4">
        <UiBaseCheckbox
          v-model="buyForOther"
          :label="
            isCompanyAccount
              ? (
                  isHotelBooking
                    ? 'رزرو هتل برای شخص یا شرکت دیگر'
                    : 'خرید بلیط برای شخص یا شرکت دیگر'
                )
              : (
                  isHotelBooking
                    ? 'دریافت واچر برای شخص دیگر'
                    : 'گرفتن بلیط برای شخص دیگر'
                )
          "
        />
      </div>
    </div>

    <!-- فرم اطلاعات تماس -->
    <div
      class="grid grid-cols-1 items-start gap-4"
      :class="
        buyingForCompany
          ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto]'
          : 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'
      "
    >
      <!-- شماره موبایل -->
      <div class="min-w-0">
        <UiBaseInput
          :model-value="displayedPhone"
          :label="
            buyForOther
              ? 'شماره موبایل شخص دیگر'
              : 'شماره موبایل'
          "
          placeholder="09xxxxxxxxx"
          :rtl="true"
          :disabled="!buyForOther"
          :error="
            buyForOther
              ? errors.otherPhone
              : errors.phone
          "
          @update:model-value="onDisplayedPhoneChange"
        />
      </div>

      <!-- ایمیل -->
      <div class="min-w-0">
        <UiBaseInput
          :model-value="email"
          label="ایمیل"
          placeholder="ایمیل"
          :rtl="true"
          :error="errors.email"
          @update:model-value="onEmailChange"
        />
      </div>

      <!-- انتخاب شرکت -->
      <div
        v-if="buyingForCompany"
        class="min-w-0"
      >
        <UiBaseAutocomplete
          :model-value="
            flightStore.selectedContractCompany?.code ?? ''
          "
          :items="flightStore.contractCompanies"
          item-text="company"
          item-value="code"
          label="شرکت (اختیاری)"
          placeholder="نام یا کد شرکت"
          :rtl="true"
          clearable
          :loading="flightStore.contractCompaniesLoading"
          @update:model-value="onCompanyChange"
        />

        <p
          v-if="errors.company"
          class="mt-1 text-xs text-red-500"
        >
          {{ errors.company }}
        </p>

        <p
          v-if="flightStore.contractCompaniesError"
          class="mt-1 text-xs text-red-500"
        >
          {{ flightStore.contractCompaniesError }}

          <button
            type="button"
            class="underline"
            @click="loadCompanies"
          >
            تلاش مجدد
          </button>
        </p>
      </div>

      <!-- دکمه ادامه فرایند خرید -->
      <div class="w-full lg:w-auto lg:pt-[3px]">
        <UiBaseButton
          :label="
            props.loading
              ? 'در حال دریافت قیمت نهایی...'
              : 'ادامه فرایند خرید'
          "
          variant="solid"
          color="primary"
          :disabled="props.loading"
          class="
            h-12
            w-full
            whitespace-nowrap
            !rounded-3xl
            px-6
            text-sm
            font-bold
            lg:w-auto
          "
          @click="onSubmit"
        />
      </div>
    </div>
  </section>
</template>
