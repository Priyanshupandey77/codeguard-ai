import { useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import {
  getRepos,
  getRepoFiles,
  getFileContent,
} from "../services/githubService";

const GithubPanel = ({ setCode, setOriginalCode, onFileSelect }) => {
  const [githubUsername, setGithubUsername] = useState("");
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [files, setFiles] = useState([]);
  const [currentPath, setCurrentPath] = useState("");
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [repoSearch, setRepoSearch] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const filteredRepos = repos.filter((repo) =>
    repo.name.toLowerCase().includes(repoSearch.toLowerCase()),
  );
  const getRepoOwner = (repo = selectedRepo) =>
    repo?.owner?.login || githubUsername.trim();

  const handleFetchRepos = async () => {
    const username = githubUsername.trim();
    if (!username) return;

    try {
      setLoadingRepos(true);
      setSelectedRepo(null);
      setFiles([]);
      setCurrentPath("");
      setSelectedFile(null);

      const data = await getRepos(username);

      setRepos(data.repos || []);
    } catch (error) {
      console.log(error);
      alert("Could not fetch repositories");
    } finally {
      setLoadingRepos(false);
    }
  };

  const handleFileClick = async (file) => {
    if (!selectedRepo) return;

    const owner = getRepoOwner();

    try {
      setSelectedFile(file);

      if (file.type === "dir") {
        const data = await getRepoFiles(owner, selectedRepo.name, file.path);

        setFiles(data.files || []);
        setCurrentPath(file.path);
        return;
      }

      const res = await getFileContent(owner, selectedRepo.name, file.path);

      const content =
        typeof res?.content?.content === "string" ? res.content.content : "";

      setCode(content);
      setOriginalCode(content);
       onFileSelect?.(file.path);
    } catch (err) {
      console.log(err);
    }
  };

  const handleNavigateUp = async () => {
    if (!selectedRepo || !currentPath) return;

    const owner = getRepoOwner();
    const parentPath = currentPath.split("/").slice(0, -1).join("/");

    try {
      const data = await getRepoFiles(owner, selectedRepo.name, parentPath);

      setFiles(data.files || []);
      setCurrentPath(parentPath);
      setSelectedFile(null);
    } catch (err) {
      console.log(err);
    }
  };

  const handleRepoSelect = async (repo) => {
    if (!repo) return;

    const owner = getRepoOwner(repo);

    try {
      setSelectedRepo(repo);
      setSelectedFile(null);
       setCurrentPath("");
      setCode("");
      setOriginalCode("");

       const data = await getRepoFiles(owner, repo.name);

      setFiles(data.files || []);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mb-6">
      <h2 className="text-xl font-bold mb-4">GitHub Repository Review</h2>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={githubUsername}
          onChange={(e) => setGithubUsername(e.target.value)}
          placeholder="Enter GitHub Username"
          className="flex-1 bg-zinc-800 rounded-lg p-3"
        />

        <button
          onClick={handleFetchRepos}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg"
        >
          {loadingRepos ? "Loading..." : "Fetch"}
        </button>
      </div>
      {repos.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mt-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between mb-4">
            <h2 className="text-xl font-bold">
              Repositories ({filteredRepos.length})
            </h2>

            <div className="relative w-full md:w-auto">
              <Search
                size={16}
                className="absolute left-3 top-3 text-zinc-400"
              />

              <input
                type="text"
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
                placeholder="Search repository..."
                className="
      pl-10
      bg-zinc-800
      border
      border-zinc-700
      rounded-lg
      px-3
      py-2
      text-sm
      w-full md:w-72
      focus:outline-none
      focus:border-blue-500
    "
              />
            </div>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {filteredRepos.length === 0 ? (
              <p className="text-sm text-zinc-400">
                No matching repositories found.
              </p>
            ) : (
              filteredRepos.map((repo) => (
                <div
                  key={repo.id}
                  onClick={() => handleRepoSelect(repo)}
                  className={`
                rounded-lg
                p-3 md:p-4
                cursor-pointer
                transition-all
            
                ${
                  selectedRepo?.id === repo.id
                    ? "bg-blue-600/20 border border-blue-500"
                    : "bg-zinc-800 hover:bg-zinc-700"
                }
                `}
               >
                  <h3 className="font-semibold">📁 {repo.name}</h3>

                 <p className="text-zinc-400 text-sm mt-1">
                    {repo.description || "No description"}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {selectedRepo && (
        <div className="mt-6 bg-blue-500/10 border border-blue-500 rounded-xl p-4">
          <p className="text-blue-400 font-medium">Selected Repository</p>

          <h3 className="text-lg md:text-xl font-bold mt-1 break-all">
            {selectedRepo.name}
          </h3>
          {files.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 mt-6">
               <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold">Repository Files</h2>
                  {currentPath && (
                    <p className="text-xs text-zinc-400 mt-1 break-all">
                      /{currentPath}
                    </p>
                  )}
                </div>

              {currentPath && (
                  <button
                    type="button"
                    onClick={handleNavigateUp}
                    className="flex items-center gap-1.5 text-sm bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-lg transition"
                  >
                    <ArrowLeft size={14} />
                    Back
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {files.map((file) => (
                  <div
                    key={file.path}
                    onClick={() => handleFileClick(file)}
                    className={`
      p-3
      rounded-lg
      cursor-pointer
      transition-all

      ${
        selectedFile?.path === file.path
          ? "bg-blue-600/20 border border-blue-500"
          : "bg-zinc-800 hover:bg-zinc-700"
      }
    `}
                  >
                    <div className="break-all">
                      {file.type === "dir" ? "📁" : "📄"} {file.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default GithubPanel;
