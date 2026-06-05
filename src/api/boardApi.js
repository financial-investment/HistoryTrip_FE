const BASE_URL = "/api/boards";

const parseResponse = async (response) => {
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
};

const createQueryString = (params) => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, value);
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
};

const createJsonOptions = (method, body) => ({
  method,
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(body),
});

const getCreatedBoardId = (result) => {
  if (typeof result === "number" && result > 1) {
    return result;
  }

  return result?.boardId ?? result?.id ?? result?.data?.boardId ?? result?.data?.id;
};

const replaceImagePlaceholders = (content, imageUrls) => {
  return imageUrls.reduce((nextContent, imageUrl, index) => {
    if (!imageUrl) {
      return nextContent;
    }

    return nextContent.replaceAll(`__IMAGE_${index}__`, imageUrl);
  }, content);
};

const createBoardPayload = ({
  title,
  content,
  contentType,
  boardType,
  tripPlanId,
  userId,
}) => ({
  title,
  content,
  contentType: boardType || contentType || "POST",
  tripPlanId: tripPlanId || undefined,
  userId: userId || undefined,
});

const normalizeBoardList = (boards) => {
  return Array.isArray(boards) ? boards : boards?.content || boards?.items || [];
};

const findCreatedBoardId = async ({ title, contentType }) => {
  const boards = normalizeBoardList(
    await getBoards({
      limit: 20,
      offset: 0,
      keyword: title,
      contentType,
    }),
  );

  const sameTitleBoards = boards.filter((board) => board.title === title);
  const sameTypeBoards = sameTitleBoards.filter((board) => {
    return !contentType || board.contentType === contentType;
  });
  const candidates = sameTypeBoards.length > 0 ? sameTypeBoards : sameTitleBoards;
  const createdBoard = candidates[0];

  return createdBoard?.boardId;
};

const getImageUrl = (image) => {
  const rawUrl =
    image?.imageUrl ??
    image?.url ??
    image?.fileUrl ??
    image?.src ??
    image?.imagePath ??
    image?.path ??
    image?.storedPath ??
    image?.savePath ??
    image?.filePath ??
    image?.uploadPath ??
    image?.thumbnailUrl ??
    image?.fileName ??
    image?.storedName ??
    image?.savedName;

  if (!rawUrl) {
    return null;
  }

  const url = String(rawUrl).replaceAll("\\", "/");

  if (url.includes("/uploads/")) {
    return url.slice(url.indexOf("/uploads/"));
  }

  if (!url.includes("/") && !url.startsWith("http")) {
    return `/uploads/${url}`;
  }

  if (url.startsWith("http") || url.startsWith("/")) {
    return url;
  }

  return `/${url}`;
};

export const getBoards = (params = {}) => {
  return fetch(`${BASE_URL}${createQueryString(params)}`).then(parseResponse);
};

export const getBoard = (boardId) => {
  return fetch(`${BASE_URL}/${boardId}`).then(parseResponse);
};

export const getBoardComments = (boardId) => {
  return fetch(`${BASE_URL}/${boardId}/comments`).then(parseResponse);
};

export const getBoardImages = (boardId) => {
  return fetch(`${BASE_URL}/${boardId}/images`).then(parseResponse);
};

export const uploadBoardImages = (boardId, images) => {
  const formData = new FormData();

  images.forEach((image) => {
    formData.append("image", image);
  });

  return fetch(`${BASE_URL}/${boardId}/images`, {
    method: "POST",
    body: formData,
  }).then(parseResponse);
};

export const createBoard = async (board) => {
  const payload = createBoardPayload(board);
  const result = await fetch(BASE_URL, createJsonOptions("POST", payload)).then(
    parseResponse,
  );
  const boardId = getCreatedBoardId(result) || (await findCreatedBoardId(payload));

  if (!boardId || !board.images?.length) {
    return result;
  }

  await uploadBoardImages(boardId, board.images);
  const uploadedImages = await getBoardImages(boardId);
  const imageUrls = uploadedImages.slice(-board.images.length).map(getImageUrl);
  const content = replaceImagePlaceholders(board.content, imageUrls);

  if (content !== board.content) {
    await updateBoard(boardId, { ...board, content, images: [] });
  }

  return boardId;
};

export const updateBoard = async (boardId, board) => {
  let content = board.content;

  if (board.images?.length) {
    await uploadBoardImages(boardId, board.images);
    const uploadedImages = await getBoardImages(boardId);
    const imageUrls = uploadedImages.slice(-board.images.length).map(getImageUrl);
    content = replaceImagePlaceholders(board.content, imageUrls);
  }

  return fetch(
    `${BASE_URL}/${boardId}`,
    createJsonOptions("PUT", createBoardPayload({ ...board, content })),
  ).then(parseResponse);
};

export const deleteBoard = (boardId) => {
  return fetch(`${BASE_URL}/${boardId}`, {
    method: "DELETE",
  }).then(parseResponse);
};

export const deleteBoardImage = (boardId, imageId) => {
  return fetch(`${BASE_URL}/${boardId}/images/${imageId}`, {
    method: "DELETE",
  }).then(parseResponse);
};

export const createBoardComment = (boardId, { content, userId }) => {
  return fetch(
    `${BASE_URL}/${boardId}/comments`,
    createJsonOptions("POST", { content, userId }),
  ).then(parseResponse);
};

export const updateBoardComment = (boardId, commentId, { content, userId }) => {
  return fetch(
    `${BASE_URL}/${boardId}/comments/${commentId}`,
    createJsonOptions("PUT", { content, userId }),
  ).then(parseResponse);
};

export const deleteBoardComment = (boardId, commentId) => {
  return fetch(`${BASE_URL}/${boardId}/comments/${commentId}`, {
    method: "DELETE",
  }).then(parseResponse);
};
