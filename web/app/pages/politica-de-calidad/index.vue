<script setup lang="ts">
const { t } = useI18n()
const { data: settings } = useSiteSettings()
useSeoMeta({ title: () => t('meta.qualityTitle'), description: () => t('meta.qualityDescription') })
</script>

<template>
  <ProsePage :title="t('footer.quality')" :lead="t('about.qualityLead')" :content="settings?.qualityPolicy" />
</template>
