<template>
  <div class="user-profile-image">
    <img
      v-if="props.hasProfileImage"
      :src="props.imageUrl"
    />
    <i
      v-if="!props.hasProfileImage"
      class="fa-solid fa-user"
    />
  </div>
</template>

<script setup lang="ts">
  import { ProfileImageController } from "~/scripts/components/users/ProfileImageController"

  const props = defineProps({
    hasProfileImage: {
      type: Boolean,
      required: true,
    },
    imageUrl: {
      type: String,
      default: null,
    },
  })

  const controller = new ProfileImageController()
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/ProfileImage" as *;
</style>
