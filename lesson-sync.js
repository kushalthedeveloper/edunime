import { supabase } from "./supabase-client.js";
const params = new URLSearchParams(location.search);
const subject = params.get("subject") || "mathematics";
const topicIndex = Math.max(0, Number.parseInt(params.get("topic") || "0", 10) || 0);
const notesKey = `edunime-notes-${subject}-${topicIndex}`;
const notesArea = document.getElementById("studentNotes");
const saveButton = document.getElementById("saveNotes");
const saveStatus = document.getElementById("saveStatus");
let user = null;
async function init() {
  const { data: { session } } = await supabase.auth.getSession();
  user = session?.user || null;
  if (!user || !notesArea) return;
  const { data, error } = await supabase.from("lesson_notes").select("content").eq("user_id", user.id).eq("subject_slug", subject).eq("topic_index", topicIndex).maybeSingle();
  if (error) { saveStatus.textContent = "Cloud notes unavailable; this device copy is still available."; return; }
  if (data?.content) {
    notesArea.value = data.content;
    try { localStorage.setItem(notesKey, data.content); } catch {}
  }
}
window.addEventListener("edunime:lesson-progress", async event => {
  if (!user) return;
  const { completed } = event.detail || {};
  const query = supabase.from("lesson_progress").delete().eq("user_id", user.id).eq("subject_slug", subject).eq("topic_index", topicIndex);
  if (completed) {
    const { error } = await supabase.from("lesson_progress").upsert({ user_id: user.id, subject_slug: subject, topic_index: topicIndex }, { onConflict: "user_id,subject_slug,topic_index" });
    if (error) saveStatus.textContent = "Saved on this device; cloud progress sync failed.";
  } else {
    const { error } = await query;
    if (error) saveStatus.textContent = "Could not sync the progress change to your account.";
  }
});
window.addEventListener("edunime:quiz-answer", async event => {
  if (!user) return;
  const { topic: topicTitle, correct } = event.detail || {};
  const { error } = await supabase.from("quiz_attempts").insert({ user_id: user.id, subject_slug: subject, topic_title: topicTitle || "Practice", is_correct: !!correct });
  if (error) console.warn("Edunime quiz sync failed:", error.message);
});
if (saveButton && notesArea) {
  saveButton.addEventListener("click", async () => {
    if (!user) { saveStatus.textContent = "Saved on this device. Sign in to sync notes across devices."; return; }
    const { error } = await supabase.from("lesson_notes").upsert({ user_id: user.id, subject_slug: subject, topic_index: topicIndex, content: notesArea.value, updated_at: new Date().toISOString() }, { onConflict: "user_id,subject_slug,topic_index" });
    if (error) saveStatus.textContent = "Saved on this device; cloud sync failed: " + error.message;
    else saveStatus.textContent = "Notes saved and synced to your Edunime account.";
  });
}
init().catch(error => { if (saveStatus) saveStatus.textContent = "Cloud sync unavailable; local notes remain available."; console.warn(error); });
