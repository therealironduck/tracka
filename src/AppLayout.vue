<script setup lang="ts">
import { useDay } from "./composables/useDay";

const { goToToday } = useDay();

const links = [
  {
    to: "/",
    label: "Today",
    icon: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    // The selected day is not part of the route, so the link alone would keep showing it.
    onClick: goToToday,
  },
  {
    to: "/settings",
    label: "Settings",
    icon: "M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  },
];
</script>

<template>
  <div class="flex min-h-dvh flex-col md:flex-row">
    <!-- Tab bar at the bottom on phones, sidebar on larger screens. -->
    <nav
      aria-label="Main"
      class="sticky bottom-0 order-last flex border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:top-0 md:order-first md:h-dvh md:w-56 md:shrink-0 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-4 dark:border-stone-800 dark:bg-stone-900"
    >
      <div class="mb-4 hidden items-center gap-3 px-2 text-lg font-bold md:flex">
        <img src="/logo.svg" alt="" width="32" height="32" />
        Tracka
      </div>
      <RouterLink
        v-for="link in links"
        :key="link.to"
        :to="link.to"
        class="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-medium text-stone-600 hover:text-stone-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-600 aria-[current=page]:text-amber-700 md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:text-base md:aria-[current=page]:bg-amber-50 dark:text-stone-400 dark:hover:text-stone-100 dark:aria-[current=page]:text-amber-400 dark:md:aria-[current=page]:bg-amber-950"
        @click="link.onClick?.()"
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path :d="link.icon" />
        </svg>
        {{ link.label }}
      </RouterLink>
    </nav>

    <main
      class="mx-auto w-full max-w-2xl min-w-0 flex-1 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 md:px-8"
    >
      <RouterView />
    </main>
  </div>
</template>
