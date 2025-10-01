<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">보고서 설정</h2>
      <p class="text-gray-600">생성할 보고서의 세부 사항을 설정하세요</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Report Type -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-gray-900">
          보고서 유형 <span class="text-red-500">*</span>
        </label>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            v-for="type in reportTypes"
            :key="type.value"
            @click="config.report_type = type.value"
            :class="[
              'p-4 border-2 rounded-lg text-left transition-all',
              config.report_type === type.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            ]"
          >
            <div class="font-semibold text-gray-900">{{ type.label }}</div>
            <div class="text-sm text-gray-600 mt-1">{{ type.description }}</div>
          </button>
        </div>
      </div>

      <!-- Language -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-gray-900">
          보고서 언어 <span class="text-red-500">*</span>
        </label>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            v-for="lang in languages"
            :key="lang.value"
            @click="config.language = lang.value"
            :class="[
              'p-4 border-2 rounded-lg text-left transition-all',
              config.language === lang.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            ]"
          >
            <div class="font-semibold text-gray-900">{{ lang.label }}</div>
            <div class="text-sm text-gray-600 mt-1">{{ lang.description }}</div>
          </button>
        </div>
      </div>

      <!-- Target Audience -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-gray-900">
          대상 독자 <span class="text-red-500">*</span>
        </label>
        <select
          v-model="config.target_audience"
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">선택하세요</option>
          <option v-for="audience in audiences" :key="audience.value" :value="audience.value">
            {{ audience.label }}
          </option>
        </select>
      </div>

      <!-- Additional Notes (Optional) -->
      <div class="space-y-3">
        <label class="block text-sm font-semibold text-gray-900">
          추가 요구사항 (선택사항)
        </label>
        <textarea
          v-model="config.additional_notes"
          rows="4"
          placeholder="보고서에 포함하고 싶은 특별한 요구사항이나 중점사항을 입력하세요..."
          class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        ></textarea>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p class="text-red-800 font-medium">{{ error }}</p>
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-between pt-6">
        <button
          type="button"
          @click="handleBack"
          class="px-6 py-3 font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          이전
        </button>
        <button
          type="submit"
          :disabled="!isFormValid"
          :class="[
            'px-8 py-3 font-semibold rounded-lg transition-colors',
            isFormValid
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          ]"
        >
          보고서 생성
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  submit: [config: any]
  back: []
}>()

const config = ref({
  report_type: '',
  language: '',
  target_audience: '',
  additional_notes: '',
})

const error = ref('')

const reportTypes = [
  {
    value: 'executive',
    label: '경영진 보고서',
    description: '의사결정을 위한 핵심 요약'
  },
  {
    value: 'detailed',
    label: '상세 분석 보고서',
    description: '깊이 있는 분석과 인사이트'
  },
  {
    value: 'presentation',
    label: '프레젠테이션',
    description: '발표용 시각화 자료'
  }
]

const languages = [
  {
    value: 'ko',
    label: '한국어',
    description: '한국어로 보고서 작성'
  },
  {
    value: 'en',
    label: 'English',
    description: 'Report in English'
  }
]

const audiences = [
  { value: 'executive', label: '경영진' },
  { value: 'marketing', label: '마케팅 팀' },
  { value: 'sales', label: '영업 팀' },
  { value: 'technical', label: '기술 팀' },
  { value: 'general', label: '일반' }
]

const isFormValid = computed(() => {
  return config.value.report_type &&
         config.value.language &&
         config.value.target_audience
})

const handleSubmit = () => {
  if (!isFormValid.value) {
    error.value = '모든 필수 항목을 입력해주세요.'
    return
  }

  error.value = ''
  emit('submit', config.value)
}

const handleBack = () => {
  emit('back')
}
</script>
