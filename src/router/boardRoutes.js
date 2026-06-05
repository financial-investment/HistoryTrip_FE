export default [
  {
    path: "/boards",
    name: "BoardList",
    component: () => import("@/views/board/BoardListView.vue"),
  },
  {
    path: "/boards/write",
    name: "BoardWrite",
    component: () => import("@/views/board/BoardWriteView.vue"),
  },
  {
    path: "/boards/:boardId",
    name: "BoardDetail",
    component: () => import("@/views/board/BoardDetailView.vue"),
    props: true,
  },
  {
    path: "/boards/:boardId/edit",
    name: "BoardEdit",
    component: () => import("@/views/board/BoardEditView.vue"),
    props: true,
  },
];
