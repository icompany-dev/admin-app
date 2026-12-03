<template>
  <div id="user-portfolio">
    <div
      class="portfolio-list"
      v-if="!controller.isNoPortfolioVisible()"
    >
      <div v-if="controller.isDirectorshipVisible()">
        <div class="label">
          <span class="first-label">
            {{ controller.directorFirstLabel() }}
          </span>
          &nbsp;
          <span class="second-label">{{ controller.directorSecondLabel() }}:</span>
        </div>

        <div class="company-list-grid">
          <div
            v-for="company in controller.directorCompanyList.value"
            class="company-wrapper"
          >
            <div
              class="company-box"
              v-keyboard-click
              @click="controller.onCompanyClicked(company.id)"
            >
              <img
                :class="{ placeholder: !controller.hasCompanyImage(company) }"
                :src="controller.getCompanyUrl(company)"
              />
            </div>
            <div class="company-name">
              {{ company.getFullName() }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="controller.isShareholdingVisible()">
        <div class="label">
          <span class="first-label">
            {{ controller.shareholderFirstLabel() }}
          </span>
          &nbsp;
          <span class="second-label">{{ controller.shareholderSecondLabel() }}:</span>
        </div>

        <div class="company-list-grid">
          <div
            v-for="company in controller.shareholderCompanyList.value"
            class="company-wrapper"
          >
            <div
              class="company-box"
              v-keyboard-click
              @click="controller.onCompanyClicked(company.id)"
            >
              <img
                :class="{ placeholder: !controller.hasCompanyImage(company) }"
                :src="controller.getCompanyUrl(company)"
              />
            </div>
            <div class="company-name">
              {{ company.getFullName() }}
            </div>
          </div>
        </div>
      </div>

      <div v-if="controller.isCorporateRepVisibie()">
        <div class="label">
          <span class="first-label">
            {{ controller.corporateRepFirstLabel() }}
          </span>
          &nbsp;
          <span class="second-label">{{ controller.corporateRepSecondeLabel() }}:</span>
        </div>

        <div class="company-list-grid">
          <div
            v-for="company in controller.representativeCompanyList.value"
            class="company-wrapper"
          >
            <div
              class="company-box"
              v-keyboard-click
              @click="controller.onCompanyClicked(company.id)"
            >
              <img
                :class="{ placeholder: !controller.hasCompanyImage(company) }"
                :src="controller.getCompanyUrl(company)"
              />
            </div>
            <div class="company-name">
              {{ company.getFullName() }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div
      class="empty-portfolio-container"
      v-if="controller.isNoPortfolioVisible()"
    >
      <div
        class="empty-portfolio-label"
        v-html="controller.emptyPortfolioLabel()"
      />
      <div
        class="empty-portfolio-sublabel"
        v-html="controller.emptyPortfolioSublabel()"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { UserPortfolioController } from "~/scripts/components/users/UserPortfolioController"
  const controller = new UserPortfolioController()
</script>

<style lang="scss">
  @use "~/assets/scss/components/Users/UserPortfolio" as *;
</style>
