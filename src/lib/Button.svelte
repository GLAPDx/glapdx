<script lang="ts">
    let {
        children,
        disabled = false,
        variant = 'primary' as 'primary' | 'secondary',
        size = 'md' as 'md' | 'sm',
        class: extraClass = '',
        ...rest
    } = $props();
</script>

<button
    {disabled}
    class="rounded font-medium transition-colors duration-150
           {size === 'sm' ? 'px-2 py-0.5 text-xs' : 'min-w-20 px-4 py-1.5 text-sm'}
           {disabled
        ? 'cursor-not-allowed bg-slate-100 text-slate-400'
        : variant === 'secondary'
          ? 'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
          : 'bg-blue-600 text-white hover:bg-blue-700'}
           {extraClass}"
    {...rest}
>
    {@render children()}
</button>
