<script lang="ts">
  // O interruptor (toggle) no desenho do PrimeVue 4 (ToggleSwitch, tema Aura): trilho de 2,5 x 1,5 rem e miolo de 1 rem com 0,25 rem de folga, que desliza 1 rem ao ligar.
  // É um <input type="checkbox" role="switch"> de verdade; o nome acessível vem do <label> que o envolve. As transições estão em movimento.css.
  let { ligado, desabilitado = false, descritoPor, aoMudar }: { ligado: boolean; desabilitado?: boolean; descritoPor?: string; aoMudar?: (ligado: boolean) => void } = $props();
</script>

<span class="alternar">
  <input class="radio-oculto" type="checkbox" role="switch" checked={ligado} disabled={desabilitado} aria-describedby={descritoPor} onchange={(e) => aoMudar?.(e.currentTarget.checked)} />
  <span class="interruptor-trilho" aria-hidden="true"><span class="interruptor-miolo"></span></span>
</span>

<style>
  .alternar { position: relative; flex: none; width: 2.5rem; height: 1.5rem; }
  .interruptor-trilho { position: absolute; inset: 0; border-radius: 1.875rem; background: var(--borda-controle); }
  .interruptor-miolo { position: absolute; top: 50%; left: 0.25rem; width: 1rem; height: 1rem; margin-top: -0.5rem; border-radius: 50%; background: var(--interruptor-miolo); }
  .alternar input:checked + .interruptor-trilho { background: var(--acento); }
  .alternar input:checked + .interruptor-trilho .interruptor-miolo { left: 1.25rem; background: var(--acento-texto); }
  .alternar input:focus-visible + .interruptor-trilho { outline: var(--anel-foco); outline-offset: var(--anel-foco-recuo); }
  .alternar input:disabled + .interruptor-trilho { opacity: 0.5; }
</style>
