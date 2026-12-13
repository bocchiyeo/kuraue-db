// Coordinates the router's scroll behaviour with the layout's page transition.
// With an out-in transition, scrolling as soon as navigation resolves makes the
// outgoing page jump to the top while it fades. Instead, the router waits until
// the incoming page has been inserted, then scrolls.

let resolvePending = null

// The timeout is only a safety net (e.g. navigating to a route outside the
// layout, where no swap ever happens); normally the swap lands in ~200ms.
export function waitForPageSwap(timeout = 1500) {
  resolvePending?.()

  return new Promise((resolve) => {
    const timer = setTimeout(done, timeout)

    function done() {
      clearTimeout(timer)
      if (resolvePending === done) resolvePending = null
      resolve()
    }

    resolvePending = done
  })
}

export function notifyPageSwapped() {
  resolvePending?.()
}
