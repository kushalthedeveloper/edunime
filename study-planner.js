import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, collection, addDoc,
  onSnapshot, updateDoc, deleteDoc, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const status = $("plannerStatus");
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
let activeUser = null;
let unsubscribeTasks = null;
let notified = new Set();

function say(message, kind = "info") {
  status.textContent = message;
  status.style.background = kind === "error" ? "#ffe9e9" : kind === "success" ? "#e8f8ed" : "#eef3ff";
  status.style.color = kind === "error" ? "#8b1e1e" : kind === "success" ? "#155b32" : "#304d83";
}
function userDoc() { return doc(db, "users", activeUser.uid); }
function taskCollection() { return collection(db, "users", activeUser.uid, "studyTasks"); }
function selectedValues(select) { return Array.from(select.selectedOptions).map(option => option.value); }
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[char]));
}

async function loadProfile() {
  const snapshot = await getDoc(userDoc());
  if (!snapshot.exists()) return;
  const profile = snapshot.data();
  $("learnerType").value = profile.learnerType || "school";
  $("classLevel").value = profile.classLevel || "";
  $("board").value = profile.board || "";
  $("preferredLanguage").value = profile.preferredLanguage || "English";
  const tracks = new Set(profile.examTracks || []);
  Array.from($("examTracks").options).forEach(option => { option.selected = tracks.has(option.value); });
}

$("profileForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!activeUser) return;
  try {
    await setDoc(userDoc(), {
      displayName: activeUser.displayName || activeUser.email?.split("@")[0] || "Learner",
      learnerType: $("learnerType").value,
      classLevel: $("classLevel").value,
      board: $("board").value,
      preferredLanguage: $("preferredLanguage").value,
      examTracks: selectedValues($("examTracks")),
      updatedAt: new Date().toISOString()
    }, { merge: true });
    say("Your learning path has been saved to your account.", "success");
  } catch (error) {
    say("Could not save your profile. Check that Firestore is enabled and firestore.rules are published. " + error.message, "error");
  }
});

$("taskForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!activeUser) return;
  const dueAt = new Date($("taskDate").value + "T" + $("taskTime").value);
  if (!Number.isFinite(dueAt.getTime())) { say("Choose a valid date and start time.", "error"); return; }
  const durationMinutes = Number($("taskDuration").value);
  if (!Number.isInteger(durationMinutes) || durationMinutes < 5 || durationMinutes > 600) {
    say("Duration must be between 5 and 600 minutes.", "error"); return;
  }
  try {
    await addDoc(taskCollection(), {
      title: $("taskTitle").value.trim(),
      subject: $("taskSubject").value.trim(),
      examTrack: $("taskExam").value,
      dueAt: dueAt.toISOString(),
      durationMinutes,
      reminderEnabled: $("taskReminder").checked,
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: new Date().toISOString()
    });
    $("taskForm").reset();
    $("taskDuration").value = "45";
    $("taskReminder").checked = true;
    $("taskDate").value = new Date().toISOString().slice(0, 10);
    say("Study session added to your synced timetable.", "success");
  } catch (error) {
    say("Could not save the session. Check Firestore setup and security rules. " + error.message, "error");
  }
});

function renderTasks(snapshot) {
  const root = $("taskList");
  const tasks = snapshot.docs.map(item => ({ id: item.id, ...item.data() }))
    .sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt)));
  const now = Date.now();
  const upcoming = tasks.filter(task => !task.completed);
  for (const task of upcoming) {
    const due = new Date(task.dueAt).getTime();
    if (task.reminderEnabled && due <= now && due > now - 60000 && !notified.has(task.id)) {
      notified.add(task.id);
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Edunime study reminder", { body: task.title + (task.subject ? " · " + task.subject : "") });
      }
    }
  }
  if (!tasks.length) {
    root.innerHTML = '<div class="planner-empty">No sessions yet. Add your first study session above.</div>';
    return;
  }
  root.innerHTML = tasks.map(task => {
    const date = new Date(task.dueAt);
    const when = Number.isFinite(date.getTime()) ? date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "Date not set";
    return '<article class="planner-task ' + (task.completed ? "done" : "") + '">' +
      '<div><h3>' + escapeHtml(task.title) + '</h3><p>' + escapeHtml(when) + ' · ' + escapeHtml(task.durationMinutes) + ' min' +
      (task.subject ? ' · ' + escapeHtml(task.subject) : '') + (task.examTrack ? ' · ' + escapeHtml(task.examTrack) : '') +
      (task.reminderEnabled ? ' · Reminder on' : '') + '</p></div>' +
      '<div class="planner-task-actions"><button type="button" data-action="toggle" data-id="' + escapeHtml(task.id) + '">' +
      (task.completed ? "Reopen" : "Complete") + '</button><button type="button" data-action="delete" data-id="' + escapeHtml(task.id) + '">Delete</button></div></article>';
  }).join("");
}

$("taskList").addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button || !activeUser) return;
  const ref = doc(db, "users", activeUser.uid, "studyTasks", button.dataset.id);
  try {
    if (button.dataset.action === "delete") await deleteDoc(ref);
    if (button.dataset.action === "toggle") {
      const current = (await getDoc(ref)).data();
      await updateDoc(ref, { completed: !current.completed, updatedAt: new Date().toISOString() });
    }
  } catch (error) { say("Could not update that session. " + error.message, "error"); }
});

$("enableNotifications").addEventListener("click", async () => {
  if (!("Notification" in window)) { say("This browser does not support notifications.", "error"); return; }
  const permission = await Notification.requestPermission();
  say(permission === "granted" ? "Notifications enabled. Reminders can appear while this planner is open." : "Notifications were not enabled. You can change this in browser site settings.");
});

$("signOutButton").addEventListener("click", async () => {
  await signOut(auth);
  location.href = "account.html";
});

onAuthStateChanged(auth, async user => {
  if (!user || !user.emailVerified) {
    location.href = "account.html?next=study-planner.html";
    return;
  }
  activeUser = user;
  try {
    await loadProfile();
    if (unsubscribeTasks) unsubscribeTasks();
    unsubscribeTasks = onSnapshot(query(taskCollection(), orderBy("dueAt", "asc")), renderTasks, error => {
      say("Planner data is unavailable. Publish firestore.rules and enable Cloud Firestore. " + error.message, "error");
    });
    say("Signed in as " + user.email + ". Your private planner is connected.", "success");
  } catch (error) {
    say("Account connected, but Firestore setup is incomplete. " + error.message, "error");
  }
});

$("taskDate").value = new Date().toISOString().slice(0, 10);
setInterval(() => {
  if (activeUser) {
    // Re-check due sessions once per minute while this page is open.
    getDocsSafely();
  }
}, 60000);
async function getDocsSafely() {
  try {
    const { getDocs } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
    renderTasks(await getDocs(taskCollection()));
  } catch (_) { /* Live listener reports persistent database errors. */ }
}
