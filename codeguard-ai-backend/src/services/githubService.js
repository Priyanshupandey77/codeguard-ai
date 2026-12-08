import axios from "axios";

const getGithubConfig = () => {
  const headers = {
    Accept: "application/vnd.github+json",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `token ${token}`;
  }

  return { headers };
};

const encodeSegment = (value, label) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (
    !trimmed ||
    trimmed === "." ||
    trimmed === ".." ||
    /[\\/]/.test(trimmed)
  ) {
    throw new Error(`Invalid GitHub ${label}`);
  }
  return encodeURIComponent(trimmed);
};

const encodeRepoPath = (repoPath) => {
  if (typeof repoPath !== "string" || !repoPath.trim()) {
    return "";
  }
  const segments = repoPath
    .split("/")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (segments.some((segment) => segment === "." || segment === "..")) {
    throw new Error("Invalid repository file path");
  }

  return segments.map(encodeURIComponent).join("/");
};

export const getUserRepos = async (username) => {
  try {
    const safeUsername = encodeSegment(username, "username");
    const response = await axios.get(
      `https://api.github.com/users/${safeUsername}/repos`,
      getGithubConfig(),
    );

    return response.data;
  } catch (error) {
    console.error("GitHub API Error:", error.response?.data || error.message);

    throw error;
  }
};

export const getRepoFiles = async (owner, repo, path = "") => {
  try {
    const safeOwner = encodeSegment(owner, "owner");
    const safeRepo = encodeSegment(repo, "repository");
    const safePath = encodeRepoPath(path);
    const url = safePath
      ? `https://api.github.com/repos/${safeOwner}/${safeRepo}/contents/${safePath}`
      : `https://api.github.com/repos/${safeOwner}/${safeRepo}/contents`;

    const response = await axios.get(url, getGithubConfig());

    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error(
      "GitHub file fetch failed:",
      err.response?.data || err.message,
    );
    throw err;
  }
};

export const getFileContent = async (owner, repo, path) => {
  const safeOwner = encodeSegment(owner, "owner");
  const safeRepo = encodeSegment(repo, "repository");
  const safePath = encodeRepoPath(path);

  if (!safePath) {
    throw new Error("File path is required");
  }

  const response = await axios.get(
    `https://api.github.com/repos/${safeOwner}/${safeRepo}/contents/${safePath}`,
    getGithubConfig(),
  );
  if (Array.isArray(response.data)) {
    return {
      type: "directory",
      items: response.data,
    };
  }

  const encodedContent = response.data?.content || "";
  const content = encodedContent
    ? Buffer.from(encodedContent, "base64").toString("utf-8")
    : "";

  return {
    type: "file",
    content,
  };
};
