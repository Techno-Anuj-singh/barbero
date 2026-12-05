
export function scissorAction(action) {
  window.dispatchEvent(
    new CustomEvent('barbero-scissor', {
      detail: {
        type: 'BARBERO_SCISSOR',
        action,
      },
    })
  )
}
