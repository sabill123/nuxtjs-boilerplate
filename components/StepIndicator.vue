<template>
  <div class="flex flex-col items-center">
    <div
      :class="[
        'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold',
        active
          ? 'bg-accent text-white'
          : completed
          ? 'bg-green-500 text-white'
          : 'bg-gray-200 text-gray-600'
      ]"
    >
      {{ completed ? '✓' : number }}
    </div>
    <span
      :class="['mt-2 text-xs', active ? 'text-accent font-semibold' : 'text-gray-600']"
    >
      {{ label }}
    </span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  number: number
  label: string
  active: boolean
  completed: boolean
}>()
</script>

<style scoped>
.bg-accent {
  background-color: #2563eb;
}

.text-accent {
  color: #2563eb;
}
</style>
