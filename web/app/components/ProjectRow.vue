<script setup lang="ts">
import type { Project } from '~/types/content'
/** One to three project cards that always fill their row. */
defineProps<{ projects: Project[] }>()
</script>

<template>
  <div class="grid gap-6 sm:grid-cols-2" :class="projects.length === 3 ? 'lg:grid-cols-3' : ''">
    <ProjectCard
      v-for="(p, i) in projects"
      :key="p._id"
      :project="p"
      :class="projects.length === 3 && i === 2 ? 'max-lg:sm:hidden' : ''"
    />
  </div>
</template>
