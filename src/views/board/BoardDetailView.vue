<script setup>
import { computed, onBeforeUnmount, onMounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useBoardStore } from "@/stores/boardStore";

const route = useRoute();
const router = useRouter();
const boardStore = useBoardStore();

const commentForm = reactive({
  userId: "",
  content: "",
});

const boardId = computed(() => route.params.boardId);
const board = computed(() => boardStore.board);
const comments = computed(() => boardStore.comments);
const loading = computed(() => boardStore.loading);

const goList = () => {
  router.push({ name: "BoardList" });
};

const goEdit = () => {
  router.push({ name: "BoardEdit", params: { boardId: boardId.value } });
};

const removeBoard = async () => {
  if (!confirm("게시글을 삭제할까요?")) {
    return;
  }

  await boardStore.removeBoard(boardId.value);
  router.push({ name: "BoardList" });
};

const addComment = async () => {
  const content = commentForm.content.trim();

  if (!commentForm.userId || !content) {
    return;
  }

  await boardStore.addComment(boardId.value, {
    userId: commentForm.userId,
    content,
  });
  commentForm.content = "";
};

const removeComment = async (commentId) => {
  if (!commentId || !confirm("댓글을 삭제할까요?")) {
    return;
  }

  await boardStore.removeComment(boardId.value, commentId);
};

const getBoardType = (item) => {
  return item?.contentType || item?.boardType || "POST";
};

const getCommentId = (comment) => {
  return comment.commentId || comment.boardCommentId || comment.id;
};

onMounted(() => {
  boardStore.fetchBoardDetail(boardId.value);
});

onBeforeUnmount(() => {
  boardStore.clearBoardDetail();
});
</script>

<template>
  <main class="detail-page">
    <p v-if="loading" class="state-text">불러오는 중...</p>

    <article v-else-if="board" class="post">
      <button type="button" class="back-button" @click="goList">목록</button>

      <header class="post-header">
        <span class="badge">{{ getBoardType(board) }}</span>
        <h1>{{ board.title }}</h1>
        <p class="meta">
          {{ board.writerName || board.userId || "작성자 없음" }}
          ·
          {{ board.createdAt || board.createdDate || "작성일 없음" }}
        </p>
      </header>

      <section class="content" v-html="board.content"></section>

      <div class="actions">
        <button type="button" class="secondary-button" @click="goEdit">수정</button>
        <button type="button" class="danger-button" @click="removeBoard">삭제</button>
      </div>

      <section class="comments">
        <h2>댓글</h2>

        <form class="comment-form" @submit.prevent="addComment">
          <input
            v-model="commentForm.userId"
            type="number"
            min="1"
            required
            placeholder="userId"
          />
          <input
            v-model="commentForm.content"
            type="text"
            required
            placeholder="댓글을 입력하세요"
          />
          <button type="submit" class="primary-button">등록</button>
        </form>

        <ul v-if="comments.length > 0">
          <li v-for="comment in comments" :key="getCommentId(comment)">
            <div>
              <strong>{{ comment.writerName || comment.userId || "작성자 없음" }}</strong>
              <p>{{ comment.content }}</p>
            </div>
            <button
              type="button"
              class="text-danger-button"
              @click="removeComment(getCommentId(comment))"
            >
              삭제
            </button>
          </li>
        </ul>
        <p v-else class="empty-comment">댓글이 없습니다.</p>
      </section>
    </article>

    <p v-else class="state-text">게시글을 찾을 수 없습니다.</p>
  </main>
</template>

<style scoped>
.detail-page {
  width: min(900px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0;
}

.post {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.back-button {
  align-self: flex-start;
  height: 38px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 14px;
  color: #344054;
  font-weight: 800;
  background: #ffffff;
  cursor: pointer;
}

.post-header {
  border-bottom: 1px solid #eaecf0;
  padding-bottom: 20px;
}

.badge {
  display: inline-flex;
  border-radius: 999px;
  padding: 4px 10px;
  color: #175cd3;
  font-size: 12px;
  font-weight: 800;
  background: #eff8ff;
}

h1 {
  margin: 12px 0 8px;
  color: #101828;
  font-size: 32px;
}

.meta {
  margin: 0;
  color: #667085;
  font-size: 14px;
}

.content {
  min-height: 220px;
  color: #101828;
  line-height: 1.8;
  word-break: break-word;
}

.content :deep(img) {
  display: block;
  max-width: 100%;
  max-height: 520px;
  margin: 18px 0;
  border-radius: 8px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #eaecf0;
  padding-top: 18px;
}

.primary-button,
.secondary-button,
.danger-button {
  height: 40px;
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

.danger-button {
  border: 1px solid #d92d20;
  color: #ffffff;
  background: #d92d20;
}

.comments {
  border-top: 1px solid #eaecf0;
  padding-top: 18px;
}

.comments h2 {
  margin: 0 0 12px;
  color: #101828;
  font-size: 20px;
}

.comment-form {
  display: grid;
  grid-template-columns: 110px 1fr 72px;
  gap: 8px;
  margin-bottom: 14px;
}

.comment-form input {
  height: 40px;
  border: 1px solid #d0d5dd;
  border-radius: 8px;
  padding: 0 12px;
  font: inherit;
}

.comments ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.comments li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border: 1px solid #eaecf0;
  border-radius: 8px;
  padding: 14px;
}

.comments li + li {
  margin-top: 10px;
}

.comments p {
  margin: 6px 0 0;
}

.text-danger-button {
  border: 0;
  color: #d92d20;
  font-weight: 800;
  background: transparent;
  cursor: pointer;
}

.empty-comment,
.state-text {
  color: #667085;
}

@media (max-width: 720px) {
  .comment-form {
    grid-template-columns: 1fr;
  }
}
</style>
