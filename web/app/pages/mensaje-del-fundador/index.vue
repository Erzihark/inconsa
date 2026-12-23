<script setup lang="ts">
const { t } = useI18n()
const { data: settings } = useSiteSettings()
useSeoMeta({ title: () => t('meta.founderTitle'), description: () => t('meta.founderDescription') })
</script>

<template>
  <ProsePage :title="t('footer.founder')" :lead="t('about.founderLead')" :content="settings?.founderMessage" />
</template>
