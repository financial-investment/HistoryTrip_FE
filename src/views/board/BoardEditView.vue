<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useBoardStore } from "@/stores/boardStore";
import BoardEditor from "@/components/board/BoardEditor.vue";

const route = useRoute();
const router = useRouter();
const boardStore = useBoardStore();

const boardId = route.params.boardId;
const loaded = ref(false);
const form = reactive({
  title: "",
  content: "",
  boardType: "POST",
});

const submitBoard = async (editorForm) => {
  await boardStore.editBoard(boardId, editorForm);
  router.push({ name: "BoardDetail", params: { boardId } });
};

const cancel = () => {
  router.push({ name: "BoardDetail", params: { boardId } });
};

onMounted(async () => {
  const board = await boardStore.fetchBoard(boardId);

  form.title = board.title || "";
  form.content = board.content || "";
  form.boardType = board.boardType || board.contentType || "POST";
  loaded.value = true;
});
</script>

<template>
  <main class="editor-page">
    <header class="page-header">
      <p>게시글 편집</p>
      <h1>게시글 수정</h1>
    </header>

    <p v-if="!loaded" class="state-text">불러오는 중...</p>
    <BoardEditor
      v-else
      :initial-title="form.title"
      :initial-content="form.content"
      :initial-board-type="form.boardType"
      :show-user-id="false"
      @submit="submitBoard"
      @cancel="cancel"
    />
  </main>
</template>

<style scoped>
.editor-page {
  width: min(900px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0;
}

.page-header {
  margin-bottom: 22px;
}

.page-header p {
  margin: 0 0 4px;
  color: #2563eb;
  font-size: 13px;
  font-weight: 800;
}

.page-header h1 {
  margin: 0;
  color: #101828;
  font-size: 30px;
}

.state-text {
  color: #667085;
}
</style>
