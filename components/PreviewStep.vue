<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">보고서 미리보기</h2>
      <p class="text-gray-600">생성된 보고서를 확인하고 피드백을 남겨주세요</p>
    </div>

    <!-- Report Preview -->
    <div class="bg-gray-50 rounded-xl p-8 border border-gray-200">
      <div class="bg-white rounded-lg shadow-sm p-8 max-h-96 overflow-y-auto">
        <div v-if="reportData && reportData.content" class="prose max-w-none">
          <div v-html="formatContent(reportData.content)"></div>
        </div>
        <div v-else class="text-center text-gray-500">
          <p>보고서 내용을 불러올 수 없습니다.</p>
        </div>
      </div>
    </div>

    <!-- Report Metadata -->
    <div v-if="reportData" class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <p class="text-sm text-blue-600 font-medium">보고서 유형</p>
        <p class="text-lg font-semibold text-blue-900 mt-1">{{ getReportTypeLabel(reportData.report_type) }}</p>
      </div>
      <div class="bg-green-50 rounded-lg p-4 border border-green-200">
        <p class="text-sm text-green-600 font-medium">언어</p>
        <p class="text-lg font-semibold text-green-900 mt-1">{{ getLanguageLabel(reportData.language) }}</p>
      </div>
      <div class="bg-purple-50 rounded-lg p-4 border border-purple-200">
        <p class="text-sm text-purple-600 font-medium">생성 일시</p>
        <p class="text-lg font-semibold text-purple-900 mt-1">{{ formatDate(reportData.created_at) }}</p>
      </div>
    </div>

    <!-- Feedback Section -->
    <div class="border-t border-gray-200 pt-8">
      <h3 class="text-xl font-bold text-gray-900 mb-4">보고서 평가</h3>

      <div class="space-y-6">
        <!-- Rating -->
        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-3">
            만족도를 평가해주세요
          </label>
          <div class="flex items-center space-x-2">
            <button
              v-for="star in 5"
              :key="star"
              @click="feedback.rating = star"
              type="button"
              class="transition-transform hover:scale-110"
            >
              <svg
                :class="[
                  'w-10 h-10',
                  star <= feedback.rating ? 'text-yellow-400' : 'text-gray-300'
                ]"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
            <span v-if="feedback.rating > 0" class="ml-4 text-gray-600 font-medium">
              {{ getRatingText(feedback.rating) }}
            </span>
          </div>
        </div>

        <!-- Comments -->
        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-2">
            의견 (선택사항)
          </label>
          <textarea
            v-model="feedback.comments"
            rows="4"
            placeholder="보고서에 대한 의견이나 개선 사항을 자유롭게 작성해주세요..."
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          ></textarea>
        </div>

        <button
          @click="submitFeedbackHandler"
          :disabled="feedback.rating === 0 || submittingFeedback"
          :class="[
            'w-full py-3 font-semibold rounded-lg transition-colors',
            feedback.rating === 0 || submittingFeedback
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-green-600 text-white hover:bg-green-700'
          ]"
        >
          {{ submittingFeedback ? '제출 중...' : '피드백 제출' }}
        </button>

        <div v-if="feedbackSubmitted" class="p-4 bg-green-50 border border-green-200 rounded-lg">
          <p class="text-green-800 font-medium text-center">피드백이 성공적으로 제출되었습니다!</p>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
      <button
        @click="downloadReportHandler"
        :disabled="downloading"
        class="flex-1 py-3 px-6 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        {{ downloading ? '다운로드 중...' : 'PDF 다운로드' }}
      </button>
      <button
        @click="emit('reset')"
        class="flex-1 py-3 px-6 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
      >
        새 보고서 작성
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  reportData: any
}>()

const emit = defineEmits<{
  reset: []
}>()

const { submitFeedback, downloadReport } = useApi()

const feedback = ref({
  rating: 0,
  comments: ''
})

const submittingFeedback = ref(false)
const feedbackSubmitted = ref(false)
const downloading = ref(false)

const formatContent = (content: string): string => {
  // Convert markdown-style content to HTML
  return content
    .replace(/\n/g, '<br>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^# (.*?)$/gm, '<h1 class="text-2xl font-bold mb-4">$1</h1>')
    .replace(/^## (.*?)$/gm, '<h2 class="text-xl font-bold mb-3">$1</h2>')
    .replace(/^### (.*?)$/gm, '<h3 class="text-lg font-bold mb-2">$1</h3>')
}

const getReportTypeLabel = (type: string): string => {
  const types: Record<string, string> = {
    executive: '경영진 보고서',
    detailed: '상세 분석 보고서',
    presentation: '프레젠테이션'
  }
  return types[type] || type
}

const getLanguageLabel = (lang: string): string => {
  const languages: Record<string, string> = {
    ko: '한국어',
    en: 'English'
  }
  return languages[lang] || lang
}

const formatDate = (date: string | Date): string => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getRatingText = (rating: number): string => {
  const texts = ['', '매우 불만족', '불만족', '보통', '만족', '매우 만족']
  return texts[rating] || ''
}

const submitFeedbackHandler = async () => {
  if (feedback.value.rating === 0) return

  submittingFeedback.value = true

  try {
    await submitFeedback(props.reportData.task_id, {
      rating: feedback.value.rating,
      comments: feedback.value.comments || undefined
    })

    feedbackSubmitted.value = true
    setTimeout(() => {
      feedbackSubmitted.value = false
    }, 3000)
  } catch (err) {
    console.error('Feedback submission error:', err)
    alert('피드백 제출에 실패했습니다. 다시 시도해주세요.')
  } finally {
    submittingFeedback.value = false
  }
}

const downloadReportHandler = async () => {
  downloading.value = true

  try {
    await downloadReport(props.reportData.task_id)
  } catch (err) {
    console.error('Download error:', err)
    alert('다운로드에 실패했습니다. 다시 시도해주세요.')
  } finally {
    downloading.value = false
  }
}
</script>

<style scoped>
.prose {
  @apply text-gray-800;
}

.prose h1,
.prose h2,
.prose h3 {
  @apply text-gray-900;
}
</style>
