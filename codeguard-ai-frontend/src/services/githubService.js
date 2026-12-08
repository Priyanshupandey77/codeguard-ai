import api from "./api";

export const getRepos = async (username) => {
  const response = await api.get(`/github/repos/${username}`);
  return response.data;
};

export const getRepoFiles = async (owner, repo, path = "") => {
  const response = await api.get(`/github/files/${owner}/${repo}`, {
    params: path ? { path } : {},
  });

  return response.data;
};

export const getFileContent = async (owner, repo, path) => {
  const response = await api.get(`/github/file/${owner}/${repo}`, {
    params: { path },
  });

  return response.data;
};
