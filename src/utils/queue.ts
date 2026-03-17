export const toApiQueueStatus = (status: string): string => {
  if (status === "in_progress") {
    return "in-progress";
  }

  return status;
};

export const toUiQueueStatus = (status: string): string => {
  if (status === "in-progress") {
    return "in_progress";
  }

  return status;
};
