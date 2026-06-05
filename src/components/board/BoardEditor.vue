<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
  initialTitle: {
    type: String,
    default: "",
  },
  initialContent: {
    type: String,
    default: "",
  },
  initialBoardType: {
    type: String,
    default: "POST",
  },
  initialUserId: {
    type: [String, Number],
    default: "",
  },
  showUserId: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(["submit", "cancel"]);

const title = ref(props.initialTitle);
const userId = ref(props.initialUserId);
const boardType = ref(props.initialBoardType || "POST");
const editorRef = ref(null);
const imageInputRef = ref(null);
const images = ref([]);
const objectUrls = ref([]);

const isAdmin = computed(() => {
  const role = localStorage.getItem("userRole") || localStorage.getItem("role");
  return role === "ADMIN";
});

const boardTypeOptions = computed(() => {
  if (isAdmin.value) {
    return [
      { value: "NOTICE", label: "NOTICE" },
      { value: "POST", label: "POST" },
    ];
  }

  return [{ value: "POST", label: "POST" }];
});

const syncAllowedBoardType = () => {
  const allowedValues = boardTypeOptions.value.map((option) => option.value);

  if (!allowedValues.includes(boardType.value)) {
    boardType.value = "POST";
  }
};

const runCommand = (command, value = null) => {
  editorRef.value?.focus();
  document.execCommand(command, false, value);
};

const openImagePicker = () => {
  imageInputRef.value?.click();
};

const insertImageHtml = (src, index) => {
  editorRef.value?.focus();
  document.execCommand(
    "insertHTML",
    false,
    `<img src="${src}" data-local-image-index="${index}" alt="" />`,
  );
};

const addImages = (event) => {
  const files = Array.from(event.target.files || []);

  files.forEach((file) => {
    if (!file.type.startsWith("image/")) {
      return;
    }

    const imageIndex = images.value.length;
    const objectUrl = URL.createObjectURL(file);

    images.value.push(file);
    objectUrls.value.push(objectUrl);
    insertImageHtml(objectUrl, imageIndex);
  });

  event.target.value = "";
};

const submit = () => {
  const contentElement = editorRef.value?.cloneNode(true);

  contentElement
    ?.querySelectorAll("img[data-local-image-index]")
    .forEach((image) => {
      const imageIndex = image.dataset.localImageIndex;
      image.setAttribute("src", `__IMAGE_${imageIndex}__`);
    });

  emit("submit", {
    title: title.value,
    content: contentElement?.innerHTML || "",
    boardType: boardType.value,
    contentType: boardType.value,
    userId: props.showUserId ? userId.value : undefined,
    images: images.value,
  });
};

watch(
  () => props.initialTitle,
  (value) => {
    title.value = value;
  },
);

watch(
  () => props.initialUserId,
  (value) => {
    userId.value = value;
  },
);

watch(
  () => props.initialBoardType,
  (value) => {
    boardType.value = value || "POST";
    syncAllowedBoardType();
  },
);

watch(
  () => props.initialContent,
  async (value) => {
    await nextTick();

    if (editorRef.value) {
      editorRef.value.innerHTML = value || "";
    }
  },
);

onMounted(() => {
  syncAllowedBoardType();

  if (editorRef.value) {
    editorRef.value.innerHTML = props.initialContent || "";
  }
});

onBeforeUnmount(() => {
  objectUrls.value.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
});
</script>

<template>
  <form class="board-editor" @submit.prevent="submit">
    <div class="form-grid">
      <label v-if="showUserId" class="field">
        <span>User ID</span>
        <input v-model="userId" type="number" min="1" required placeholder="userId" />
      </label>

      <label class="field">
        <span>Content Type</span>
        <select v-model="boardType" required>
          <option
            v-for="option in boardTypeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>

      <label class="field field-title">
        <span>Title</span>
        <input v-model="title" type="text" required placeholder="Title" />
      </label>
    </div>

    <section class="editor-shell">
      <div class="toolbar">
        <button type="button" class="tool-button" @click="runCommand('bold')">
          B
        </button>
        <button type="button" class="tool-button italic" @click="runCommand('italic')">
          I
        </button>
        <button type="button" class="tool-button" @click="runCommand('formatBlock', 'p')">
          P
        </button>
        <button type="button" class="image-button" @click="openImagePicker">
          Add image
        </button>
        <span class="image-count">Images {{ images.length }}</span>
        <input
          ref="imageInputRef"
          type="file"
          accept="image/*"
          multiple
          hidden
          @change="addImages"
        />
      </div>

      <div
        ref="editorRef"
        class="editor-area"
        contenteditable="true"
        data-placeholder="Write content here"
      ></div>
    </section>

    <div class="actions">
      <button type="button" class="secondary-button" @click="$emit('cancel')">
        Cancel
      </button>
      <button type="submit" class="primary-button">Save</button>
    </div>
  </form>
</template>

<style scoped>
.board-editor {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.form-grid {
  display: grid;
  grid-template-columns: minmax(120px, 160px) minmax(140px, 180px) 1fr;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #344054;
  font-size: 14px;
  font-weight: 700;
}

.field select,
.field input {
  width: 100%;
  height: 44px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 12px;
  color: #101828;
  font: inherit;
  font-weight: 500;
  background: #ffffff;
}

.field select:focus,
.field input:focus,
.editor-area:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
  outline: none;
}

.editor-shell {
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  border-bottom: 1px solid #eaecf0;
  padding: 8px 10px;
  background: #f9fafb;
}

.tool-button,
.image-button {
  height: 34px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  color: #344054;
  font-weight: 700;
  background: #ffffff;
  cursor: pointer;
}

.tool-button {
  width: 34px;
}

.italic {
  font-style: italic;
}

.image-button {
  padding: 0 12px;
}

.tool-button:hover,
.image-button:hover {
  border-color: #98a2b3;
  background: #f2f4f7;
}

.image-count {
  margin-left: auto;
  color: #667085;
  font-size: 13px;
}

.editor-area {
  min-height: 320px;
  padding: 18px;
  color: #101828;
  line-height: 1.75;
}

.editor-area:empty::before {
  content: attr(data-placeholder);
  color: #98a2b3;
}

.editor-area :deep(img) {
  display: block;
  max-width: 100%;
  max-height: 420px;
  margin: 16px 0;
  border-radius: 8px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.primary-button,
.secondary-button {
  height: 42px;
  border-radius: 8px;
  padding: 0 18px;
  font-weight: 800;
  cursor: pointer;
}

.primary-button {
  border: 1px solid #2563eb;
  color: #ffffff;
  background: #2563eb;
}

.secondary-button {
  border: 1px solid #d0d5dd;
  color: #344054;
  background: #ffffff;
}

@media (max-width: 720px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .toolbar {
    flex-wrap: wrap;
  }

  .image-count {
    width: 100%;
    margin-left: 0;
  }
}
</style>
