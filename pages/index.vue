<template>
  <div class="min-h-screen bg-light">
    <!-- Header -->
    <header class="bg-white border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-dark">삼성전자 AI 보고서 생성기</h1>
          <button
            v-if="currentStep !== 'upload'"
            @click="resetFlow"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            새 보고서 작성
          </button>
        </div>
      </div>
    </header>

    <!-- Progress Indicator -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="flex items-center justify-center space-x-8">
        <StepIndicator :number="1" label="파일 업로드" :active="currentStep === 'upload'" :completed="currentStep !== 'upload'" />
        <div class="w-16 h-0.5 bg-gray-300"></div>
        <StepIndicator :number="2" label="설정" :active="currentStep === 'config'" :completed="['generate', 'preview'].includes(currentStep)" />
        <div class="w-16 h-0.5 bg-gray-300"></div>
        <StepIndicator :number="3" label="생성" :active="currentStep === 'generate'" :completed="currentStep === 'preview'" />
        <div class="w-16 h-0.5 bg-gray-300"></div>
        <StepIndicator :number="4" label="미리보기" :active="currentStep === 'preview'" :completed="false" />
      </div>
    </div>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white rounded-2xl shadow-sm p-8">
        <UploadStep v-if="currentStep === 'upload'" @files-uploaded="handleFilesUploaded" />
        <ConfigStep v-if="currentStep === 'config'" @submit="handleConfigSubmit" @back="handleConfigBack" />
        <GenerationStep v-if="currentStep === 'generate'" :config="config" @complete="handleGenerationComplete" />
        <PreviewStep v-if="currentStep === 'preview'" :report-data="reportData" @reset="resetFlow" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const currentStep = ref<'upload' | 'config' | 'generate' | 'preview'>('upload')
const uploadedFiles = ref<any[]>([])
const config = ref<any>(null)
const reportData = ref<any>(null)

const handleFilesUploaded = (files: any[]) => {
  uploadedFiles.value = files
  currentStep.value = 'config'
}

const handleConfigSubmit = (reportConfig: any) => {
  config.value = reportConfig
  currentStep.value = 'generate'
}

const handleConfigBack = () => {
  currentStep.value = 'upload'
}

const handleGenerationComplete = (taskId: string, result: any) => {
  reportData.value = result
  currentStep.value = 'preview'
}

const resetFlow = () => {
  currentStep.value = 'upload'
  uploadedFiles.value = []
  config.value = null
  reportData.value = null
}
</script>

<style scoped>
.bg-light {
  background-color: #fcfbf8;
}

.text-dark {
  color: #1c1c1c;
}
</style>
