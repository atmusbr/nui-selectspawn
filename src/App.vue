<script setup>
import { computed, onMounted, ref } from "vue";
import IconInfo from "@components/IconInfo.vue";
import IconMap from "@components/IconMap.vue";
import IconMouse from "@components/IconMouse.vue";
import MapViewer from "@components/MapViewer.vue";
import { useNuiEvent } from "@composables/useNuiEvent";
import registerTheme from "@utils/registerTheme";
import fetchNui from "@utils/fetchNui";

const show = ref(false);
const locations = ref([]);
const loading = ref(false);
const selectedIndex = ref(null);
const listRef = ref(null);
const mapViewerRef = ref(null);

const selectedLocation = computed(() => {
  if (selectedIndex.value === null) return null;
  return locations.value[selectedIndex.value] || null;
});

function selectLocation(index, source) {
  selectedIndex.value = index;

  if (source === "map" && mapViewerRef.value && locations.value[index]) {
    mapViewerRef.value.focusOnLocation(locations.value[index].Coords);
    return;
  }

  if (source === "list" && listRef.value) {
    const item = listRef.value.children[index];
    item?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

async function play(lastLocation = false) {
  if (loading.value) return;
  if (!lastLocation && !selectedLocation.value) return;

  loading.value = true;

  try {
    const response = await fetchNui(
      "Play",
      lastLocation ? undefined : { Index: selectedIndex.value },
    );

    if (response) show.value = false;
  } finally {
    loading.value = false;
  }
}

useNuiEvent("Open", (payload) => {
  locations.value = Array.isArray(payload) ? payload : [];
  selectedIndex.value = null;
  show.value = true;
});

useNuiEvent("Close", () => {
  show.value = false;
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="show"
        class="absolute z-0 top-0 left-0 size-full bg-neutral-900 pointer-events-none"
      />
    </Transition>

    <Transition name="fade-left">
      <div
        v-if="show"
        class="absolute top-0 left-16 py-16 h-full flex flex-col gap-6"
      >
        <div>
          <img src="/images/logo.png" class="h-16 min-h-16" />
        </div>

        <div class="flex-1 overflow-hidden w-[30rem] flex flex-col justify-center gap-6">
          <div class="flex items-center gap-4">
            <IconMap class="size-6 min-w-6 text-main" />
            <p class="font-black text-2xl">SELECIONE O SPAWN</p>
          </div>

          <div class="border-t-2 border-white/20" />

          <div
            ref="listRef"
            class="overflow-hidden overflow-y-auto scrollbar-custom pr-2 space-y-4"
          >
            <div
              v-for="(location, index) in locations"
              :key="`location-${index}`"
              class="w-full aspect-[2/0.75] ring-1 ring-white/20 rounded-xl p-1"
            >
              <div
                class="relative overflow-hidden size-full rounded-lg bg-white/5 ring-1 ring-white/5 flex items-end p-5"
              >
                <img
                  :src="`/images/spawn/${location.Image}`"
                  class="absolute top-0 left-0 size-full object-cover object-center [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)0%,rgba(0,0,0,0)80%)]"
                />

                <div class="flex-1 overflow-hidden">
                  <p class="text-sm text-white/50">Localização</p>
                  <p class="font-extrabold truncate">{{ location.Name }}</p>
                </div>

                <button
                  :class="[
                    'ring-1 rounded-md p-1 group transition',
                    index === selectedIndex
                      ? 'ring-main'
                      : 'ring-neutral-700 hover:ring-mainHover',
                  ]"
                  @click="selectLocation(index, 'map')"
                >
                  <div
                    :class="[
                      'size-full rounded font-black text-xs py-1 px-4 transition',
                      index === selectedIndex
                        ? 'bg-main text-mainText'
                        : 'bg-neutral-700 group-hover:bg-main group-hover:text-mainText',
                    ]"
                  >
                    SELECIONAR
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <button
              :class="[
                'w-full ring-1 rounded-md p-1 group transition',
                selectedLocation
                  ? 'ring-main hover:ring-mainHover'
                  : 'ring-neutral-700',
              ]"
              :disabled="!selectedLocation"
              @click="play(false)"
            >
              <div
                :class="[
                  'size-full rounded font-black py-1 px-4 transition',
                  selectedLocation
                    ? 'bg-main text-mainText group-hover:bg-mainHover'
                    : 'bg-neutral-700',
                ]"
              >
                JOGAR
              </div>
            </button>

            <button
              class="w-full ring-1 rounded-md p-1 group transition ring-main hover:ring-mainHover"
              @click="play(true)"
            >
              <div
                class="size-full rounded font-black py-1 px-4 transition bg-main text-mainText group-hover:bg-mainHover"
              >
                ÚLTIMA LOCALIZAÇÃO
              </div>
            </button>
          </div>
        </div>

        <div class="flex items-center gap-4 w-[35rem]">
          <IconInfo class="size-8 min-w-8 text-main" />
          <p>
            Selecione o local onde seu personagem irá aparecer ao entrar na cidade.
            Sua escolha define o início da sua experiência.
          </p>
        </div>
      </div>
    </Transition>

    <Transition name="fade-right">
      <div
        v-if="show"
        class="absolute top-0 right-0 w-[calc(100%-34rem)] h-full [mask-image:linear-gradient(to_left,rgba(0,0,0,1)80%,rgba(0,0,0,0)100%)]"
      >
        <MapViewer
          ref="mapViewerRef"
          :locations="locations"
          :selected="selectedIndex"
          @select="selectLocation"
        />

        <div
          class="absolute overflow-hidden bottom-16 left-1/2 -translate-x-1/2 flex items-center justify-center gap-4 pointer-events-none ring-1 ring-main py-2 px-4 rounded-lg bg-black/80"
        >
          <div class="absolute top-0 left-0 size-full bg-gradient-to-r from-main/20" />
          <IconMouse class="relative z-10 size-5 min-w-5 text-main" />
          <p class="relative z-10 font-semibold">Use o scroll do mouse para ver mais</p>
        </div>
      </div>
    </Transition>
  </div>
</template>
