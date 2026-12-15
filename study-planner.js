import { supabase } from "./supabase-client.js";
const $ = id => document.getElementById(id);
const status = $("plannerStatus");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const fmt = value => new Date(value).toLocaleString([], { dateStyle:"medium", timeStyle:"short" });
let user = null;
let checkingReminders = false;
function setStatus(message, error = false) { status.textContent = message; status.style.color = error ? "#a12a2a" : ""; }
function localInputValue(date) { const d = new Date(date.getTime() - date.getTimezoneOffset() * 60000); return d.toISOString().slice(0,16); }
function setDateMinimums() {
  const now = localInputValue(new Date());
  ["startsAt","endsAt","remindAt"].forEach(name => { const field = document.querySelector('[name="' + name + '"]'); if (field) field.min = now; });
}
async function load() {
  const { data: { session }, error: authError } = await supabase.auth.getSession();
  if (authError) throw authError;
  if (!session) { location.href = "account.html"; return; }
  user = session.user;
  const now = new Date().toISOString();
  const [{ data: sessions, error: sessionError }, { data: reminders, error: reminderError }, { data: prefs, error: prefsError }] = await Promise.all([
    supabase.from("study_sessions").select("*").eq("user_id", user.id).eq("status","planned").gte("ends_at", now).order("starts_at").limit(60),
    supabase.from("reminders").select("*").eq("user_id", user.id).eq("status","scheduled").order("remind_at").limit(60),
    supabase.from("notification_preferences").select("email_enabled").eq("user_id",user.id).maybeSingle()
  ]);
  if (sessionError || reminderError || prefsError) throw sessionError || reminderError || prefsError;
  const preferenceForm=$("notificationPrefs");if(preferenceForm)preferenceForm.elements.emailEnabled.checked=prefs?.email_enabled!==false;
  $("sessionList").innerHTML = sessions?.length ? sessions.map(item => '<article class="entry"><div><strong>' + esc(item.title) + '</strong><small>' + fmt(item.starts_at) + ' – ' + fmt(item.ends_at) + '</small></div><div class="entry-actions"><button data-session-done="' + item.id + '">Done</button><button data-session-skip="' + item.id + '">Skip</button></div></article>').join("") : '<p class="empty">No upcoming sessions yet.</p>';
  $("reminderList").innerHTML = reminders?.length ? reminders.map(item => '<article class="entry"><div><strong>' + esc(item.title) + '</strong><small>' + fmt(item.remind_at) + (item.repeat_rule && item.repeat_rule !== "none" ? " · " + esc(item.repeat_rule) : "") + '</small></div><button data-reminder-dismiss="' + item.id + '">Dismiss</button></article>').join("") : '<p class="empty">No scheduled reminders.</p>';
}
async function updateSession(id, nextStatus) {
  const { error } = await supabase.from("study_sessions").update({ status: nextStatus }).eq("id", id).eq("user_id", user.id);
  if (error) return setStatus(error.message, true);
  setStatus(nextStatus === "completed" ? "Session marked complete." : "Session skipped.");
  await load();
}
async function dismissReminder(id) {
  const { error } = await supabase.from("reminders").update({ status:"dismissed" }).eq("id",id).eq("user_id",user.id);
  if (error) return setStatus(error.message,true);
  setStatus("Reminder dismissed."); await load();
}
$("sessionList").addEventListener("click", event => {
  const done = event.target.closest("[data-session-done]");
  const skip = event.target.closest("[data-session-skip]");
  if (done) updateSession(done.dataset.sessionDone,"completed");
  if (skip) updateSession(skip.dataset.sessionSkip,"skipped");
});
$("reminderList").addEventListener("click", event => {
  const button = event.target.closest("[data-reminder-dismiss]");
  if (button) dismissReminder(button.dataset.reminderDismiss);
});
$("sessionForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const start = new Date(form.elements.namedItem("startsAt").value), end = new Date(form.elements.namedItem("endsAt").value);
  if (!(start > new Date()) || !(end > start)) return setStatus("Choose a future start time and an end time after it.",true);
  const { error } = await supabase.from("study_sessions").insert({ user_id:user.id, title:form.elements.namedItem("title").value.trim(), description:form.elements.namedItem("description").value.trim() || null, starts_at:start.toISOString(), ends_at:end.toISOString() });
  if (error) return setStatus(error.message,true);
  form.reset(); setDateMinimums(); setStatus("Study session added."); await load();
});
$("reminderForm").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget, time = new Date(form.elements.namedItem("remindAt").value);
  if (!(time > new Date())) return setStatus("Choose a reminder time in the future.",true);
  const { error } = await supabase.from("reminders").insert({ user_id:user.id, title:form.elements.namedItem("title").value.trim(), message:form.elements.namedItem("message").value.trim() || null, remind_at:time.toISOString(), repeat_rule:form.elements.namedItem("repeatRule").value });
  if (error) return setStatus(error.message,true);
  form.reset(); setDateMinimums(); setStatus("Reminder saved."); await load();
});
$("enableNotifications").addEventListener("click", async () => {
  if (!("Notification" in window)) { $("notificationNotice").textContent = "This browser does not support notifications."; return; }
  const permission = await Notification.requestPermission();
  $("notificationNotice").textContent = permission === "granted" ? "Browser notifications enabled. Keep this planner open for reminders." : "Notification permission was not granted.";
  if (permission === "granted") await notifyDue();
});
async function notifyDue() {
  if (checkingReminders || !user || !("Notification" in window) || Notification.permission !== "granted") return;
  checkingReminders = true;
  try {
    const now = new Date();
    const { data, error } = await supabase.from("reminders").select("id,title,message,remind_at,repeat_rule").eq("user_id",user.id).eq("status","scheduled").lte("remind_at",now.toISOString()).order("remind_at").limit(30);
    if (error) { console.warn("Reminder check failed:",error.message); return; }
    for (const reminder of data || []) {
      let update;
      if (reminder.repeat_rule === "daily" || reminder.repeat_rule === "weekly") {
        const next = new Date(reminder.remind_at);
        const step = reminder.repeat_rule === "daily" ? 1 : 7;
        do { next.setDate(next.getDate() + step); } while (next <= now);
        update = await supabase.from("reminders").update({remind_at:next.toISOString()}).eq("id",reminder.id).eq("user_id",user.id);
      } else {
        update = await supabase.from("reminders").update({status:"sent"}).eq("id",reminder.id).eq("user_id",user.id);
      }
      if (update.error) { console.warn("Could not advance reminder:",update.error.message); continue; }
      new Notification(reminder.title,{body:reminder.message || "Your Edunime study reminder is due."});
    }
    if ((data || []).length) await load();
  } finally {
    checkingReminders = false;
  }
}
setDateMinimums();
load().then(() => { notifyDue(); window.setInterval(notifyDue,15000); }).catch(error => setStatus("Could not load planner: " + error.message,true));
$("notificationPrefs")?.addEventListener("submit",async event=>{
 event.preventDefault();
 const emailEnabled=event.currentTarget.elements.emailEnabled.checked;
 const {error}=await supabase.from("notification_preferences").upsert({user_id:user.id,email_enabled:emailEnabled},{onConflict:"user_id"});
 if(error)return setStatus("Could not save notification preferences: "+error.message,true);
 setStatus(emailEnabled?"Email reminders enabled. Delivery activates after the reminder worker is configured.":"Email reminders disabled.");
});