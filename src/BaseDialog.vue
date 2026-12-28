<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from "vue";

/** `busy` keeps the dialog open, so that it can still show whether saving worked. */
const props = defineProps<{ title: string; busy?: boolean }>();
const emit = defineEmits<{ close: [] }>();

const dialog = useTemplateRef<HTMLDialogElement>("dialog");

onMounted(() => dialog.value?.showModal());
// Only close() gives the focus back to the button that opened the dialog.
onBeforeUnmount(() => dialog.value?.close());

// For browsers without support for `closedby`.
function preventCancel(event: Event) {
  if (props.busy) event.preventDefault();
}
</script>

<template>
  <!-- Render it with v-if. It opens itself, and the parent removes it on "close".
       Fills the screen on phones.
       Preventing "cancel" is not enough, because browsers let a repeated Escape through. -->
  <dialog
    ref="dialog"
    :closedby="busy ? 'none' : 'closerequest'"
    aria-labelledby="dialog-title"
    class="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-stone-50 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-stone-900 backdrop:bg-black/50 md:m-auto md:h-auto md:max-h-[85dvh] md:max-w-lg md:rounded-2xl md:px-6 dark:bg-stone-950 dark:text-stone-100"
    @cancel="preventCancel"
    @close="emit('close')"
  >
    <header
      class="sticky top-0 z-10 flex items-center justify-between gap-4 bg-stone-50 pt-[max(1rem,env(safe-area-inset-top))] pb-4 dark:bg-stone-950"
    >
      <h2 id="dialog-title" class="text-xl font-bold">{{ title }}</h2>
      <button
        type="button"
        aria-label="Close"
        :disabled="busy"
        class="-mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-stone-600 focus-visible:outline-2 focus-visible:outline-amber-600 enabled:hover:text-stone-900 disabled:cursor-default disabled:opacity-60 dark:text-stone-400 dark:enabled:hover:text-stone-100"
        @click="dialog?.close()"
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </header>
    <slot />
  </dialog>
</template>
