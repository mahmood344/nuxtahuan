
<script setup>
import { ref } from 'vue'

definePageMeta({ layout: false })

const cookieOptions = {
  path: '/',
  sameSite: 'lax',
  maxAge: 60 * 60 * 24,
  secure: !import.meta.dev
}

const roleCookie = useCookie('role', cookieOptions)

const tokenCookie = useCookie(
  'mehmansara_token',
  cookieOptions
)

const username = ref('')
const password = ref('')
const error = ref('')
const showPassword = ref(false)
const submitting = ref(false)

const logo = '/imgs/hotel/Menu/logo.png'

// بررسی تاریخ انقضای توکن
const isTokenValid = (token) => {
  if (!token || typeof token !== 'string') {
    return false
  }

  try {
    const parts = token.split('.')

    if (parts.length !== 3) {
      return false
    }

    const base64 = parts[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const padded = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      '='
    )

    const payload = JSON.parse(atob(padded))

    return (
      typeof payload.exp === 'number' &&
      payload.exp * 1000 > Date.now()
    )
  } catch {
    return false
  }
}

// بررسی ورود قبلی کاربر
const alreadyLoggedIn =
  Boolean(roleCookie.value) &&
  isTokenValid(tokenCookie.value)

if (alreadyLoggedIn) {
  await navigateTo('/mehmansara', {
    replace: true
  })
} else {
  roleCookie.value = null
  tokenCookie.value = null
}

// ورود به سامانه
const login = async () => {
  if (submitting.value) return

  error.value = ''

  if (!username.value.trim() || !password.value) {
    error.value = 'نام کاربری و رمز عبور را وارد کنید.'
    return
  }

  submitting.value = true

  try {
    const response = await $fetch(
      'https://mehmansara.ahuan.ir/api/users',
      {
        method: 'GET',
        query: {
          user_name: username.value.trim(),
          password: password.value
        },
        cache: 'no-store',
        retry: 0,
        timeout: 15000
      }
    )

    if (
      response?.message !== 'success' ||
      typeof response?.data?.role !== 'string' ||
      !response.data.role.trim()
    ) {
      error.value = 'نام کاربری یا رمز عبور اشتباه است.'
      return
    }

    if (!isTokenValid(response?.token)) {
      error.value = 'توکن دریافتی نامعتبر یا منقضی شده است.'
      return
    }

    // ذخیره رول و توکن دریافتی از وب سرویس
    roleCookie.value = response.data.role
    tokenCookie.value = response.token

    password.value = ''
    showPassword.value = false

    await navigateTo('/mehmansara', {
      replace: true
    })

  } catch (err) {
    const status =
      err?.statusCode ||
      err?.response?.status

    if ([400, 401, 403].includes(status)) {
      error.value = 'نام کاربری یا رمز عبور اشتباه است.'
    } else if (status === 404) {
      error.value = 'نام کاربری یافت نشد'
    } else {
      error.value = 'خطا در ارتباط با سرور.'
    }

  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main
    dir="rtl"
    class="fixed inset-0 z-50 flex w-full flex-col overflow-y-auto bg-[#F8F8FA] px-4 py-10"
  >
    <form
      v-if="!alreadyLoggedIn"
      class="m-auto w-full max-w-[400px] shrink-0 space-y-5 rounded-[24px] bg-white p-7 shadow-sm"
      @submit.prevent="login"
    >
      <!-- لوگو و عنوان -->
      <div class="flex flex-col items-center text-center">
        <div
          class="mb-5 h-[120px] w-[120px] overflow-hidden rounded-full shadow-md"
        >
          <img
            :src="logo"
            alt="لوگوی شرکت آهوان"
            class="h-full w-full object-cover"
          />
        </div>

        <h1 class="text-xl font-extrabold text-gray-800">
          مهمانسراهای بانک تجارت
        </h1>

        <p class="mt-2 text-sm text-gray-500">
          شرکت خدمات مسافرتی آهوان
        </p>
      </div>

      <!-- نام کاربری -->
      <div>
        <label
          for="mehmansara-username"
          class="mb-2 block text-sm font-bold text-gray-700"
        >
          نام کاربری
        </label>

        <input
          id="mehmansara-username"
          v-model="username"
          type="text"
          autocomplete="username"
          autocapitalize="none"
          spellcheck="false"
          :disabled="submitting"
          class="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition-colors focus:border-primary disabled:opacity-60"
          placeholder="نام کاربری"
          @input="error = ''"
        />
      </div>

      <!-- رمز عبور -->
      <div>
        <label
          for="mehmansara-password"
          class="mb-2 block text-sm font-bold text-gray-700"
        >
          رمز عبور
        </label>

        <div class="relative">
          <input
            id="mehmansara-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            :disabled="submitting"
            class="w-full rounded-xl border border-gray-300 px-4 py-3 pl-12 outline-none transition-colors focus:border-primary disabled:opacity-60"
            placeholder="رمز عبور"
            @input="error = ''"
          />

          <button
            type="button"
            :disabled="submitting"
            class="absolute inset-y-0 left-3 flex items-center text-lg text-gray-500"
            :aria-label="
              showPassword
                ? 'مخفی کردن رمز'
                : 'نمایش رمز'
            "
            @click="showPassword = !showPassword"
          >
            <i
              :class="
                showPassword
                  ? 'bi bi-eye-slash'
                  : 'bi bi-eye'
              "
            ></i>
          </button>
        </div>
      </div>

      <!-- خطا -->
      <p
        v-if="error"
        role="alert"
        class="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
      >
        {{ error }}
      </p>

      <!-- دکمه ورود -->
      <button
        type="submit"
        :disabled="submitting"
        class="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <i
          v-if="submitting"
          class="bi bi-arrow-repeat animate-spin"
        ></i>

        <span>
          {{
            submitting
              ? 'در حال ورود...'
              : 'ورود به پنل مدیریت'
          }}
        </span>
      </button>
    </form>
  </main>
</template>
