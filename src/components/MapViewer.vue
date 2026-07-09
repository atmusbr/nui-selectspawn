<script setup>
import { ref } from "vue";
import IconPin from "@components/IconPin.vue";

const props = defineProps({
  locations: {
    type: Array,
    default: () => [],
  },
  selected: {
    type: Number,
    default: null,
  },
});

const emit = defineEmits(["select"]);

const panX = ref(0);
const panY = ref(0);
const dragging = ref(false);
const dragStart = ref({ x: 0, y: 0 });
const panStart = ref({ x: 0, y: 0 });
const containerRef = ref(null);
const imageRef = ref(null);
const imageSize = ref({ width: 0, height: 0 });
const zoom = ref(2);
const focusing = ref(false);

function onImageLoad() {
  if (!imageRef.value) return;

  imageSize.value = {
    width: imageRef.value.naturalWidth,
    height: imageRef.value.naturalHeight,
  };
}

function getMaxPan() {
  if (!containerRef.value || !imageSize.value.width || !imageSize.value.height) {
    return { maxPanX: 0, maxPanY: 0 };
  }

  const rect = containerRef.value.getBoundingClientRect();
  const imageRatio = imageSize.value.width / imageSize.value.height;
  let renderedWidth;
  let renderedHeight;

  if (imageRatio > rect.width / rect.height) {
    renderedWidth = rect.width;
    renderedHeight = rect.width / imageRatio;
  } else {
    renderedHeight = rect.height;
    renderedWidth = rect.height * imageRatio;
  }

  return {
    maxPanX: Math.max(0, (renderedWidth * zoom.value - rect.width) / 2),
    maxPanY: Math.max(0, (renderedHeight * zoom.value - rect.height) / 2),
  };
}

function worldToImage(coords) {
  const x = Number(coords?.x ?? 0);
  const y = Number(coords?.y ?? 0);

  let imageX;
  let imageY;

  if (x >= 0) imageX = 1363 + x * (949 / 2800);
  else imageX = 1363 - Math.abs(x) * 0.346;

  if (y >= 0) imageY = 2811 + y * (-2377 / 7000);
  else imageY = 2811 + Math.abs(y) * (934 / 2750);

  return {
    x: imageX / 3000,
    y: imageY / 4221,
  };
}

function getMarkerStyle(coords) {
  const position = worldToImage(coords);

  if (!containerRef.value) {
    return {
      left: `${position.x * 100}%`,
      top: `${position.y * 100}%`,
    };
  }

  const rect = containerRef.value.getBoundingClientRect();
  const imageRatio = 3000 / 4221;
  const containerRatio = rect.width / rect.height;

  let offsetX = 0;
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;

  if (imageRatio > containerRatio) {
    scaleY = containerRatio / imageRatio;
    offsetY = (1 - scaleY) / 2;
  } else {
    scaleX = imageRatio / containerRatio;
    offsetX = (1 - scaleX) / 2;
  }

  return {
    left: `${100 * (offsetX + position.x * scaleX)}%`,
    top: `${100 * (offsetY + position.y * scaleY)}%`,
  };
}

function handleWheel(event) {
  if (!containerRef.value) return;

  const direction = -Math.sign(event.deltaY);
  const nextZoom = Math.max(2, Math.min(4, zoom.value + 0.1 * direction));

  if (nextZoom === zoom.value) return;

  const rect = containerRef.value.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const mouseY = event.clientY - rect.top;

  const beforeX = (mouseX - rect.width / 2 - panX.value) / zoom.value;
  const beforeY = (mouseY - rect.height / 2 - panY.value) / zoom.value;

  zoom.value = nextZoom;

  const nextPanX = mouseX - rect.width / 2 - beforeX * zoom.value;
  const nextPanY = mouseY - rect.height / 2 - beforeY * zoom.value;
  const { maxPanX, maxPanY } = getMaxPan();

  panX.value = Math.max(-maxPanX, Math.min(maxPanX, nextPanX));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, nextPanY));
}

function startDrag(event) {
  if (event.target.closest(".marker-clickable")) return;

  dragging.value = true;
  dragStart.value = { x: event.clientX, y: event.clientY };
  panStart.value = { x: panX.value, y: panY.value };
}

function moveDrag(event) {
  if (!dragging.value || !containerRef.value) return;

  const nextPanX = panStart.value.x + event.clientX - dragStart.value.x;
  const nextPanY = panStart.value.y + event.clientY - dragStart.value.y;
  const { maxPanX, maxPanY } = getMaxPan();

  panX.value = Math.max(-maxPanX, Math.min(maxPanX, nextPanX));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, nextPanY));
}

function stopDrag() {
  dragging.value = false;
}

function focusOnLocation(coords) {
  if (!containerRef.value || !imageSize.value.width || !imageSize.value.height) return;

  focusing.value = true;

  const position = worldToImage(coords);
  const rect = containerRef.value.getBoundingClientRect();
  const imageRatio = 3000 / 4221;

  let renderedWidth;
  let renderedHeight;

  if (imageRatio > rect.width / rect.height) {
    renderedWidth = rect.width;
    renderedHeight = rect.width / imageRatio;
  } else {
    renderedHeight = rect.height;
    renderedWidth = rect.height * imageRatio;
  }

  const offsetX = (rect.width - renderedWidth) / 2;
  const offsetY = (rect.height - renderedHeight) / 2;

  const targetX = offsetX + position.x * renderedWidth - rect.width / 2;
  const targetY = offsetY + position.y * renderedHeight - rect.height / 2;

  zoom.value = 3.5;
  panX.value = -3.5 * targetX;
  panY.value = -3.5 * targetY;

  const { maxPanX, maxPanY } = getMaxPan();
  panX.value = Math.max(-maxPanX, Math.min(maxPanX, panX.value));
  panY.value = Math.max(-maxPanY, Math.min(maxPanY, panY.value));

  setTimeout(() => {
    focusing.value = false;
  }, 500);
}

defineExpose({ focusOnLocation });
</script>

<template>
  <div
    ref="containerRef"
    :class="[
      'relative size-full overflow-hidden',
      dragging ? 'cursor-grabbing' : 'cursor-grab',
    ]"
    @wheel.prevent="handleWheel"
    @mousedown="startDrag"
    @mousemove="moveDrag"
    @mouseup="stopDrag"
    @mouseleave="stopDrag"
  >
    <div
      :class="[
        'relative origin-center ease-out',
        !dragging ? 'transition-transform duration-200' : '',
        focusing ? 'transition-transform duration-500 ease-out' : '',
      ]"
      :style="{
        transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
        width: '100%',
        height: '100%',
      }"
    >
      <img
        ref="imageRef"
        src="/images/map.png"
        alt="Mapa"
        draggable="false"
        class="size-full object-contain pointer-events-none select-none"
        @load="onImageLoad"
      />

      <div
        v-for="(location, index) in props.locations"
        :key="`marker-${index}`"
        class="marker-clickable absolute z-10 -translate-y-1/2 -translate-x-1/2 cursor-pointer group"
        :style="getMarkerStyle(location.Coords)"
        @click.stop="emit('select', index, 'list')"
      >
        <IconPin
          :class="[
            'size-3 drop-shadow-light transition',
            index === props.selected
              ? 'text-main'
              : 'text-white/50 group-hover:text-white/70',
          ]"
        />
        <p
          :class="[
            'absolute top-1/2 left-full ml-1 -translate-y-1/2 whitespace-nowrap text-2xs font-semibold drop-shadow-light transition',
            index !== props.selected ? 'text-white/75 group-hover:text-white' : '',
          ]"
        >
          {{ location.Name }}
        </p>
      </div>
    </div>
  </div>
</template>
