import type { UserMessage } from "@opencode-ai/sdk/v2"
import { createEffect, For, Show } from "solid-js"
import { createStore } from "solid-js/store"

export type MessageNavigationMarker = {
  message: UserMessage
  preview: string
}

export function MessageNavigationRail(props: {
  markers: MessageNavigationMarker[]
  label: string
  activeMessageID?: string
  onSelect: (message: UserMessage) => void
}) {
  let root: HTMLDivElement | undefined
  let scroll: HTMLDivElement | undefined
  const buttons = new Map<string, HTMLButtonElement>()
  const [state, setState] = createStore({ expanded: false })

  createEffect(() => {
    const id = props.activeMessageID
    const button = id ? buttons.get(id) : undefined
    if (!scroll || !button) return
    scroll.scrollTo({
      top: button.offsetTop - (scroll.clientHeight - button.offsetHeight) / 2,
      behavior: "smooth",
    })
  })

  return (
    <Show when={props.markers.length > 1}>
      <div
        ref={root}
        data-slot="message-navigation-rail"
        class="pointer-events-auto absolute right-3 top-1/2 z-[70] hidden max-h-[250px] -translate-y-1/2 overflow-hidden rounded-2xl backdrop-blur-[5px] transition-[width,background-color,box-shadow] duration-200 md:block"
        classList={{
          "w-[34px] bg-[color-mix(in_srgb,var(--v2-background-bg-layer-01)_72%,transparent)] shadow-none":
            !state.expanded,
          "w-60 bg-v2-background-bg-layer-01 shadow-[var(--v2-elevation-floating)]": state.expanded,
        }}
        aria-label={props.label}
        onPointerEnter={() => setState("expanded", true)}
        onPointerLeave={() => setState("expanded", false)}
        onFocusIn={() => setState("expanded", true)}
        onFocusOut={() => requestAnimationFrame(() => setState("expanded", !!root?.contains(document.activeElement)))}
      >
        <div
          ref={scroll}
          data-slot="message-navigation-directory"
          class="max-h-[250px] w-full overflow-y-auto py-2 no-scrollbar"
        >
          <For each={props.markers}>
            {(marker) => (
              <button
                ref={(element) => buttons.set(marker.message.id, element)}
                type="button"
                data-slot="message-navigation-marker"
                data-message-id={marker.message.id}
                aria-label={`${props.label}: ${marker.preview}`}
                class="flex h-[30px] w-full items-center border-0 bg-transparent p-0 text-left text-[13px] font-[440] leading-5 text-v2-text-text-muted transition-colors hover:text-v2-text-text-base focus-visible:bg-v2-overlay-simple-overlay-hover focus-visible:text-v2-text-text-base focus-visible:outline-none"
                classList={{ "text-v2-text-text-base": props.activeMessageID === marker.message.id }}
                onClick={() => props.onSelect(marker.message)}
              >
                <Show when={state.expanded}>
                  <span class="min-w-0 flex-1 truncate pl-3 pr-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-100">
                    {marker.preview}
                  </span>
                </Show>
                <span class="flex h-5 w-[34px] shrink-0 items-center justify-center">
                  <span
                    class="h-0.5 rounded-full transition-[width,background-color,transform] duration-150"
                    classList={{
                      "w-2 bg-v2-border-border-muted": props.activeMessageID !== marker.message.id,
                      "w-2 scale-150 bg-v2-text-text-accent": props.activeMessageID === marker.message.id,
                    }}
                  />
                </span>
              </button>
            )}
          </For>
        </div>
      </div>
    </Show>
  )
}
