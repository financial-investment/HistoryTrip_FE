<script setup>
import { useRouter } from "vue-router";
import { useBoardStore } from "@/stores/boardStore";
import BoardEditor from "@/components/board/BoardEditor.vue";

const router = useRouter();
const boardStore = useBoardStore();

const submitBoard = async (form) => {
  await boardStore.addBoard(form);
  router.push({ name: "BoardList" });
};

const cancel = () => {
  router.push({ name: "BoardList" });
};
</script>

<template>
  <main class="editor-page">
    <header class="page-header">
      <p>새 게시글</p>
      <h1>게시글 작성</h1>
    </header>

    <BoardEditor @submit="submitBoard" @cancel="cancel" />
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
</style>
