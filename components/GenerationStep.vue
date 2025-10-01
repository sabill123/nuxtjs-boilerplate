<template>
  <div class="space-y-8">
    <div class="text-center mb-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">보고서 생성 중</h2>
      <p class="text-gray-600">AI가 보고서를 생성하고 있습니다. 잠시만 기다려주세요.</p>
    </div>

    <!-- Progress Animation -->
    <div class="flex flex-col items-center space-y-6 py-12">
      <div class="relative w-32 h-32">
        <div class="absolute inset-0 border-8 border-gray-200 rounded-full"></div>
        <div
          class="absolute inset-0 border-8 border-blue-600 rounded-full animate-spin"
          style="border-right-color: transparent; border-top-color: transparent;"
        ></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-2xl font-bold text-blue-600">{{ progress }}%</span>
        </div>
      </div>

      <div class="text-center">
        <p class="text-lg font-semibold text-gray-900">{{ currentStatus }}</p>
        <p class="text-sm text-gray-500 mt-1">예상 소요 시간: 2-3분</p>
      </div>
    </div>

    <!-- Progress Steps -->
    <div class="space-y-3">
      <div
        v-for="step in progressSteps"
        :key="step.key"
        :class="[
          'flex items-center p-4 rounded-lg transition-all',
          step.status === 'completed'
            ? 'bg-green-50 border border-green-200'
            : step.status === 'in_progress'
            ? 'bg-blue-50 border border-blue-200'
            : 'bg-gray-50 border border-gray-200'
        ]"
      >
        <div class="flex-shrink-0 mr-4">
          <div
            v-if="step.status === 'completed'"
            class="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center"
          >
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div
            v-else-if="step.status === 'in_progress'"
            class="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center"
          >
            <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          </div>
          <div
            v-else
            class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center"
          >
            <span class="text-sm text-gray-600">{{ step.number }}</span>
          </div>
        </div>
        <div class="flex-grow">
          <p
            :class="[
              'font-medium',
              step.status === 'completed'
                ? 'text-green-900'
                : step.status === 'in_progress'
                ? 'text-blue-900'
                : 'text-gray-600'
            ]"
          >
            {{ step.label }}
          </p>
          <p class="text-sm text-gray-500 mt-1">{{ step.description }}</p>
        </div>
      </div>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-lg">
      <div class="flex items-start">
        <svg class="w-6 h-6 text-red-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p class="text-red-800 font-medium">{{ error }}</p>
          <button
            @click="retryGeneration"
            class="mt-2 text-sm text-red-600 hover:text-red-800 underline"
          >
            다시 시도
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  config: any
}>()

const emit = defineEmits<{
  complete: [taskId: string, result: any]
}>()

const { generateReport, checkStatus } = useApi()

const progress = ref(0)
const currentStatus = ref('초기화 중...')
const error = ref('')
const taskId = ref('')

const progressSteps = ref([
  {
    key: 'analyzing',
    number: 1,
    label: '문서 분석',
    description: '업로드된 PDF 문서를 분석하고 있습니다',
    status: 'pending'
  },
  {
    key: 'extracting',
    number: 2,
    label: '데이터 추출',
    description: '핵심 정보와 인사이트를 추출하고 있습니다',
    status: 'pending'
  },
  {
    key: 'generating',
    number: 3,
    label: 'AI 보고서 생성',
    description: 'AI가 보고서를 작성하고 있습니다',
    status: 'pending'
  },
  {
    key: 'finalizing',
    number: 4,
    label: '최종 검토',
    description: '보고서를 최적화하고 완성하고 있습니다',
    status: 'pending'
  }
])

const updateProgress = (value: number, status: string, stepKey?: string) => {
  progress.value = value
  currentStatus.value = status

  if (stepKey) {
    const stepIndex = progressSteps.value.findIndex(s => s.key === stepKey)
    if (stepIndex !== -1) {
      // Mark previous steps as completed
      for (let i = 0; i < stepIndex; i++) {
        progressSteps.value[i].status = 'completed'
      }
      // Mark current step as in progress
      progressSteps.value[stepIndex].status = 'in_progress'
    }
  }
}

const startGeneration = async () => {
  try {
    error.value = ''
    updateProgress(10, '보고서 생성 요청 중...', 'analyzing')

    // Start generation
    const response = await generateReport({
      file_paths: [], // This should be passed from UploadStep
      report_type: props.config.report_type,
      language: props.config.language,
      target_audience: props.config.target_audience
    })

    taskId.value = response.task_id
    updateProgress(20, '문서 분석 중...', 'analyzing')

    // Poll for status
    pollStatus()
  } catch (err) {
    error.value = '보고서 생성을 시작하지 못했습니다. 다시 시도해주세요.'
    console.error('Generation error:', err)
  }
}

const pollStatus = async () => {
  if (!taskId.value) return

  const interval = setInterval(async () => {
    try {
      const status = await checkStatus(taskId.value)

      if (status.status === 'completed') {
        clearInterval(interval)
        updateProgress(100, '완료!')
        progressSteps.value.forEach(step => {
          step.status = 'completed'
        })
        setTimeout(() => {
          emit('complete', taskId.value, status.result)
        }, 500)
      } else if (status.status === 'failed') {
        clearInterval(interval)
        error.value = status.error || '보고서 생성에 실패했습니다.'
      } else if (status.status === 'processing') {
        // Update progress based on status
        const progressValue = status.progress || 50
        updateProgress(progressValue, status.message || '처리 중...', getStepKey(progressValue))
      }
    } catch (err) {
      clearInterval(interval)
      error.value = '상태 확인에 실패했습니다.'
      console.error('Status check error:', err)
    }
  }, 2000) // Poll every 2 seconds
}

const getStepKey = (progress: number): string => {
  if (progress < 25) return 'analyzing'
  if (progress < 50) return 'extracting'
  if (progress < 75) return 'generating'
  return 'finalizing'
}

const retryGeneration = () => {
  error.value = ''
  progress.value = 0
  progressSteps.value.forEach(step => {
    step.status = 'pending'
  })
  startGeneration()
}

onMounted(() => {
  startGeneration()
})
</script>
