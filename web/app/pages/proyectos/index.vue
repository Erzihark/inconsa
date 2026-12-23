<script setup lang="ts">
import type { Project, ProjectStatus } from '~/types/content'
import { PROJECTS_QUERY } from '~/utils/queries'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { data: projects } = useSanityData<Project[]>('projects-all', PROJECTS_QUERY)

type FilterValue = 'all' | ProjectStatus
const filter = ref<FilterValue>('all')

// The filter lives in the URL so Back from a project restores it. It is read
// after mount because the cached HTML is the same for every query string.
onMounted(() => {
  const q = route.query.estado
  if (q === 'in-progress' || q === 'completed') filter.value = q
})
function select(value: FilterValue) {
  filter.value = value
  router.replace({ query: value === 'all' ? {} : { estado: value } })
}

const countOf = (s: ProjectStatus) => (projects.value ?? []).filter((p) => p.status === s).length
const filters = computed(() => [
  { value: 'all' as FilterValue, label: t('projects.filterAll'), count: projects.value?.length ?? 0 },
  { value: 'in-progress' as FilterValue, label: t('projects.filterInProgress'), count: countOf('in-progress') },
  { value: 'completed' as FilterValue, label: t('projects.filterCompleted'), count: countOf('completed') },
])

const filtered = computed(() => {
  const list = projects.value ?? []
  return filter.value === 'all' ? list : list.filter((p) => p.status === filter.value)
})

useSeoMeta({ title: () => t('meta.projectsTitle'), description: () => t('meta.projectsDescription') })
</script>

<template>
  <div>
    <PageHeader :title="t('projects.title')" :lead="t('projects.lead')" />

    <section class="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:pb-28">
      <div role="group" :aria-label="t('projects.filterLabel')" class="mb-10 flex flex-wrap gap-2">
        <button
          v-for="opt in filters"
          :key="opt.value"
          type="button"
          :aria-pressed="filter === opt.value"
          class="inline-flex min-h-11 cursor-pointer items-center gap-2 px-4 font-subtitle font-bold transition-colors"
          :class="filter === opt.value ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/20 hover:ring-ink'"
          @click="select(opt.value)"
        >
          {{ opt.label }}
          <span class="tabular font-normal" :class="filter === opt.value ? 'text-accent' : 'text-ink/70'">
            {{ opt.count }}
          </span>
        </button>
      </div>

      <TransitionGroup
        v-if="filtered.length"
        tag="div"
        name="grid"
        class="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-6"
      >
        <ProjectCard
          v-for="(p, i) in filtered"
          :key="p._id"
          :project="p"
          level="h2"
          :wide="!gridSpan(i, filtered.length).endsWith('lg:col-span-2')"
          :class="gridSpan(i, filtered.length)"
        />
      </TransitionGroup>
      <p v-else class="py-16 text-center font-subtitle text-lg text-ink/75">{{ t('projects.empty') }}</p>
    </section>

    <CtaBand topic="projects" />
  </div>
</template>

<style scoped>
.grid-move,
.grid-enter-active {
  transition:
    transform 0.3s ease,
    opacity 0.3s ease;
}
.grid-enter-from {
  opacity: 0;
  transform: translateY(16px);
}
/* Leaving cards go at once; fading them would need absolute positioning, which
 * drops them to full container width. */
.grid-leave-active {
  display: none;
}
@media (prefers-reduced-motion: reduce) {
  .grid-move,
  .grid-enter-active {
    transition: none;
  }
}
</style>
