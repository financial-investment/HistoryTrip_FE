import { defineStore } from "pinia";
import {
  createBoard,
  createBoardComment,
  deleteBoard,
  deleteBoardComment,
  getBoard,
  getBoardComments,
  getBoardImages,
  getBoards,
  updateBoardComment,
  updateBoard,
} from "@/api/boardApi";

export const useBoardStore = defineStore("board", {
  state: () => ({
    boards: [],
    board: null,
    comments: [],
    images: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchBoards(params = {}) {
      this.loading = true;
      this.error = null;

      try {
        this.boards = await getBoards({
          limit: 20,
          offset: 0,
          ...params,
        });
      } catch (error) {
        this.error = error;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchBoardDetail(boardId) {
      this.loading = true;
      this.error = null;

      try {
        const [board, comments, images] = await Promise.all([
          getBoard(boardId),
          getBoardComments(boardId),
          getBoardImages(boardId),
        ]);

        this.board = board;
        this.comments = comments;
        this.images = images;
      } catch (error) {
        this.error = error;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async fetchBoard(boardId) {
      this.loading = true;
      this.error = null;

      try {
        const board = await getBoard(boardId);
        this.board = board;
        return board;
      } catch (error) {
        this.error = error;
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async addBoard(board) {
      return createBoard(board);
    },

    async editBoard(boardId, board) {
      return updateBoard(boardId, board);
    },

    async removeBoard(boardId) {
      return deleteBoard(boardId);
    },

    async addComment(boardId, comment) {
      const result = await createBoardComment(boardId, comment);
      this.comments = await getBoardComments(boardId);
      return result;
    },

    async editComment(boardId, commentId, comment) {
      const result = await updateBoardComment(boardId, commentId, comment);
      this.comments = await getBoardComments(boardId);
      return result;
    },

    async removeComment(boardId, commentId) {
      const result = await deleteBoardComment(boardId, commentId);
      this.comments = await getBoardComments(boardId);
      return result;
    },

    clearBoardDetail() {
      this.board = null;
      this.comments = [];
      this.images = [];
      this.error = null;
    },
  },
});
