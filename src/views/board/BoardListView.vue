<script setup>
import { computed, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import { useBoardStore } from "@/stores/boardStore";

const router = useRouter();
const boardStore = useBoardStore();

const searchForm = reactive({
  keyword: "",
  contentType: "",
});

const boards = computed(() => {
  const data = boardStore.boards;
  return Array.isArray(data) ? data : data?.content || data?.items || [];
});
const loading = computed(() => boardStore.loading);

const fetchBoards = () => {
  boardStore.fetchBoards({
    limit: 20,
    offset: 0,
    keyword: searchForm.keyword || undefined,
    contentType: searchForm.contentType || undefined,
  });
};

const goDetail = (boardId) => {
  router.push({ name: "BoardDetail", params: { boardId } });
};

const goWrite = () => {
  router.push({ name: "BoardWrite" });
};

const getContentType = (board) => {
  return board.contentType || board.boardType || "POST";
};

onMounted(() => {
  fetchBoards();
});
</script>

<template>
  <main class="board-page">
    <header class="page-header">
      <div>
        <p class="eyebrow">Community</p>
        <h1>게시판</h1>
      </div>
      <button type="button" class="primary-button" @click="goWrite">글쓰기</button>
    </header>

    <form class="search-bar" @submit.prevent="fetchBoards">
      <input v-model="searchForm.keyword" type="search" placeholder="검색어" />

      <select v-model="searchForm.contentType">
        <option value="">전체</option>
        <option value="NOTICE">공지</option>
        <option value="POST">게시글</option>
      </select>

      <button type="submit" class="secondary-button">검색</button>
    </form>

    <section class="list-panel">
      <p v-if="loading" class="state-text">불러오는 중...</p>

      <ul v-else-if="boards.length > 0" class="board-list">
        <li v-for="board in boards" :key="board.boardId" class="board-item">
          <button type="button" class="board-link" @click="goDetail(board.boardId)">
            <span class="badge">{{ getContentType(board) }}</span>
            <strong>{{ board.title }}</strong>
            <span class="meta">
              {{ board.writerName || board.userId || "작성자 없음" }}
              ·
              {{ board.createdAt || board.createdDate || "작성일 없음" }}
            </span>
          </button>
        </li>
      </ul>

      <div v-else class="empty-state">
        <strong>게시글이 없습니다.</strong>
        <span>첫 게시글을 작성해보세요.</span>
      </div>
    </section>
  </main>
</template>

<style scoped>
.board-page {
  width: min(1040px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 4px;
  color: #2563eb;
  font-size: 13px;
  font-weight: 800;
}

h1 {
  margin: 0;
  color: #101828;
  font-size: 32px;
}

.search-bar {
  display: grid;
  grid-template-columns: 1fr 150px 88px;
  gap: 10px;
  margin-bottom: 18px;
}

.search-bar input,
.search-bar select {
  height: 42px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 12px;
  font: inherit;
}

.list-panel {
  border: 1px solid #eaecf0;
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.board-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.board-item + .board-item {
  border-top: 1px solid #eaecf0;
}

.board-link {
  display: grid;
  grid-template-columns: 92px 1fr;
  gap: 6px 14px;
  width: 100%;
  border: 0;
  padding: 18px;
  text-align: left;
  background: #ffffff;
  cursor: pointer;
}

.board-link:hover {
  background: #f9fafb;
}

.badge {
  align-self: start;
  width: fit-content;
  border-radius: 999px;
  padding: 4px 10px;
  color: #175cd3;
  font-size: 12px;
  font-weight: 800;
  background: #eff8ff;
}

.board-link strong {
  min-width: 0;
  color: #101828;
  font-size: 17px;
}

.meta {
  grid-column: 2;
  color: #667085;
  font-size: 13px;
}

.primary-button,
.secondary-button {
  height: 42px;
  border-radius: 8px;
  padding: 0 16px;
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

.state-text,
.empty-state {
  margin: 0;
  padding: 42px 20px;
  text-align: center;
}

.empty-state {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: #667085;
}

.empty-state strong {
  color: #101828;
}

@media (max-width: 720px) {
  .page-header {
    align-items: stretch;
    flex-direction: column;
  }

  .search-bar {
    grid-template-columns: 1fr;
  }

  .board-link {
    grid-template-columns: 1fr;
  }

  .meta {
    grid-column: auto;
  }
}
</style>
