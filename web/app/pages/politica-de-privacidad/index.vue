<script setup lang="ts">
const { t } = useI18n()
const { data: settings } = useSiteSettings()
useSeoMeta({ title: () => t('meta.privacyTitle'), description: () => t('meta.privacyDescription') })
</script>

<template>
  <ProsePage :title="t('footer.privacy')" :lead="t('about.privacyLead')" :content="settings?.privacyPolicy" />
</template>
