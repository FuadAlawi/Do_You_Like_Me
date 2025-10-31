window.addEventListener("DOMContentLoaded", () => {
  function setCookie(name, value, days = 365) {
    const d = new Date();
    d.setTime(d.getTime() + days * 86400000);
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/`;
  }
  function getCookie(name) {
    const row = document.cookie.split("; ").find(r => r.startsWith(name + "="));
    return row ? decodeURIComponent(row.split("=")[1]) : null;
  }
  function eraseCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  }

  const CK = { likes: "likes", dislikes: "dislikes", choice: "choice", comments: "comments", commented: "commented" };

  const likeBtn = document.getElementById("likeBtn");
  const dislikeBtn = document.getElementById("dislikeBtn");
  const likeCountEl = document.getElementById("likeCount");
  const dislikeCountEl = document.getElementById("dislikeCount");
  const voteStatus = document.getElementById("voteStatus");
  const commentsList = document.getElementById("commentsList");
  const commentInput = document.getElementById("commentInput");
  const submitComment = document.getElementById("submitComment");
  const clearComments = document.getElementById("clearComments");
  const resetBtn = document.getElementById("resetBtn");

  let likes = parseInt(getCookie(CK.likes) || "0", 10);
  let dislikes = parseInt(getCookie(CK.dislikes) || "0", 10);
  let choice = getCookie(CK.choice);
  let commented = getCookie(CK.commented) === "1";
  let comments;
  try { comments = JSON.parse(getCookie(CK.comments) || "[]"); if (!Array.isArray(comments)) comments = []; }
  catch { comments = []; }

  function renderCounts() {
    likeCountEl.textContent = likes;
    dislikeCountEl.textContent = dislikes;
    likeBtn.disabled = !!choice;
    dislikeBtn.disabled = !!choice;
    voteStatus.textContent = choice ? `You voted: ${choice === "like" ? "👍 Like" : "👎 Dislike"}` : "";
  }

  function esc(s) {
    return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
  }
  function renderComments() {
    commentsList.innerHTML = "";
    if (comments.length === 0) return;
    for (const c of comments) {
      const li = document.createElement("li");
      li.className = "comment-item";
      const voteClass = c.vote === "like" ? "vote-like" : c.vote === "dislike" ? "vote-dislike" : "";
      li.innerHTML = `
        <div class="comment-meta">
          <span class="vote-pill ${voteClass}">${c.vote || "no-vote"}</span>
          <span>${new Date(c.time).toLocaleString()}</span>
        </div>
        <div>${esc(c.text)}</div>
      `;
      commentsList.appendChild(li);
    }
  }
  function syncCommentControls() {
    commentInput.disabled = commented;
    submitComment.disabled = commented;
  }

  likeBtn.addEventListener("click", () => {
    if (choice) { alert("You already voted! Use Reset to vote again."); return; }
    likes += 1;
    choice = "like";
    setCookie(CK.likes, String(likes));
    setCookie(CK.choice, choice);
    renderCounts();
  });
  dislikeBtn.addEventListener("click", () => {
    if (choice) { alert("You already voted! Use Reset to vote again."); return; }
    dislikes += 1;
    choice = "dislike";
    setCookie(CK.dislikes, String(dislikes));
    setCookie(CK.choice, choice);
    renderCounts();
  });

  submitComment.addEventListener("click", () => {
    if (commented) { alert("You can only comment once. Use Reset to comment again."); return; }
    const text = commentInput.value.trim();
    if (!text) { alert("Please write a comment first."); return; }
    comments.unshift({ text, vote: choice || null, time: Date.now() });
    setCookie(CK.comments, JSON.stringify(comments));
    setCookie(CK.commented, "1");
    commented = true;
    commentInput.value = "";
    renderComments();
    syncCommentControls();
  });

  clearComments.addEventListener("click", () => {
    comments = [];
    eraseCookie(CK.comments);
    renderComments();
  });

  resetBtn.addEventListener("click", () => {
    eraseCookie(CK.choice);
    eraseCookie(CK.likes);
    eraseCookie(CK.dislikes);
    eraseCookie(CK.comments);
    eraseCookie(CK.commented);
    likes = 0; dislikes = 0; choice = null; comments = []; commented = false;
    renderCounts(); renderComments(); syncCommentControls();
    alert("Reset complete! You can vote and comment again.");
  });

  renderCounts();
  renderComments();
  syncCommentControls();
});