<template>
  <div class="space-y-6">
    <div class="text-center mb-8">
      <h2 class="text-3xl font-bold text-gray-900 mb-2">PDF 파일 업로드</h2>
      <p class="text-gray-600">분석할 마케팅 자료를 업로드하세요 (최대 5개)</p>
    </div>

    <div
      @drop.prevent="handleDrop"
      @dragover.prevent="isDragging = true"
      @dragleave.prevent="isDragging = false"
      :class="[
        'border-2 border-dashed rounded-xl p-12 text-center transition-all',
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-blue-400 bg-gray-50'
      ]"
    >
      <div class="flex flex-col items-center space-y-4">
        <svg
          class="w-16 h-16 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <div>
          <p class="text-lg font-medium text-gray-900">
            파일을 드래그하거나 클릭하여 선택하세요
          </p>
          <p class="text-sm text-gray-500 mt-1">PDF 파일만 업로드 가능합니다</p>
        </div>
        <input
          ref="fileInput"
          type="file"
          accept=".pdf"
          multiple
          @change="handleFileSelect"
          class="hidden"
        />
        <button
          @click="() => fileInput?.click()"
          class="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          파일 선택
        </button>
      </div>
    </div>

    <div v-if="files.length > 0" class="space-y-3">
      <h3 class="text-lg font-semibold text-gray-900">업로드된 파일 ({{ files.length }}/5)</h3>
      <div class="space-y-2">
        <div
          v-for="(file, index) in files"
          :key="index"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
        >
          <div class="flex items-center space-x-3">
            <svg
              class="w-8 h-8 text-red-500"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fill-rule="evenodd"
                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z"
                clip-rule="evenodd"
              />
            </svg>
            <div>
              <p class="font-medium text-gray-900">{{ file.name }}</p>
              <p class="text-sm text-gray-500">{{ formatFileSize(file.size) }}</p>
            </div>
          </div>
          <button
            @click="removeFile(index)"
            class="text-red-500 hover:text-red-700 transition-colors"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="uploading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-600">파일 업로드 중...</p>
    </div>

    <div v-if="error" class="p-4 bg-red-50 border border-red-200 rounded-lg">
      <p class="text-red-800 font-medium">{{ error }}</p>
    </div>

    <div class="flex justify-end pt-6">
      <button
        @click="uploadFiles"
        :disabled="files.length === 0 || uploading"
        :class="[
          'px-8 py-3 font-semibold rounded-lg transition-colors',
          files.length === 0 || uploading
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        ]"
      >
        다음 단계
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
  filesUploaded: [files: any[]]
}>()

const { uploadFile } = useApi()

const fileInput = ref<HTMLInputElement>()
const files = ref<File[]>([])
const isDragging = ref(false)
const uploading = ref(false)
const error = ref('')

const handleDrop = (e: DragEvent) => {
  isDragging.value = false
  const droppedFiles = Array.from(e.dataTransfer?.files || [])
  addFiles(droppedFiles)
}

const handleFileSelect = (e: Event) => {
  const target = e.target as HTMLInputElement
  const selectedFiles = Array.from(target.files || [])
  addFiles(selectedFiles)
}

const addFiles = (newFiles: File[]) => {
  error.value = ''
  const pdfFiles = newFiles.filter(file => file.type === 'application/pdf')

  if (pdfFiles.length !== newFiles.length) {
    error.value = 'PDF 파일만 업로드할 수 있습니다.'
  }

  const remainingSlots = 5 - files.value.length
  const filesToAdd = pdfFiles.slice(0, remainingSlots)

  if (pdfFiles.length > remainingSlots) {
    error.value = `최대 5개의 파일만 업로드할 수 있습니다. ${remainingSlots}개만 추가됩니다.`
  }

  files.value = [...files.value, ...filesToAdd]
}

const removeFile = (index: number) => {
  files.value.splice(index, 1)
  error.value = ''
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const uploadFiles = async () => {
  if (files.value.length === 0) return

  uploading.value = true
  error.value = ''

  try {
    const uploadPromises = files.value.map(file => uploadFile(file))
    const results = await Promise.all(uploadPromises)
    emit('filesUploaded', results)
  } catch (err) {
    error.value = '파일 업로드에 실패했습니다. 다시 시도해주세요.'
    console.error('Upload error:', err)
  } finally {
    uploading.value = false
  }
}
</script>
