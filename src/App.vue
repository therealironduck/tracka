<template>
  <main>
    <img src="/logo.svg" alt="" width="96" height="96" />
    <h1>Tracka</h1>
    <p>A simple calorie tracker.</p>
  </main>
</template>

<style scoped>
main {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: max(1.5rem, env(safe-area-inset-top)) 1.5rem max(1.5rem, env(safe-area-inset-bottom));
  text-align: center;
}

h1 {
  margin: 1.25rem 0 0.25rem;
}

p {
  margin: 0;
  color: var(--muted);
}
</style>
