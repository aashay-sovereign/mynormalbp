<script>
  export let faqs = [];
  let openIndex = null;

  function toggle(index) {
    openIndex = openIndex === index ? null : index;
  }
</script>

<section class="py-24 bg-white">
  <div class="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
    <div class="max-w-3xl mx-auto">
      <h2 class="text-3xl font-bold tracking-tight text-ink mb-12">Frequently Asked Questions</h2>
      
      <div class="divide-y divide-hairline border-t border-hairline">
        {#each faqs as faq, i}
          <div class="py-6">
            <button
              class="flex w-full items-start justify-between text-left focus:outline-none group"
              on:click={() => toggle(i)}
              aria-expanded={openIndex === i}
              aria-controls={`faq-answer-${i}`}
            >
              <span id={`faq-question-${i}`} class="text-lg font-medium text-ink group-hover:text-primary transition-colors">
                {faq.question}
              </span>
              <span class="ml-6 flex-shrink-0 text-mute">
                {#if openIndex === i}
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
                  </svg>
                {:else}
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v12M6 12h12" />
                  </svg>
                {/if}
              </span>
            </button>
            {#if openIndex === i}
              <div class="mt-4 pr-12" id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-question-${i}`}>
                <p class="text-body leading-relaxed">
                  {@html faq.answer}
                </p>
              </div>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  </div>
</section>
