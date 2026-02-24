// DOM Elements
const noteInput = document.getElementById("noteInput");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const notesList = document.getElementById("notesList");
const searchInput = document.getElementById("searchInput");
const fileInput = document.getElementById("fileInput");

// Load notes from Local Storage on page load
window.onload = displayNotes;

// Save Note
saveBtn.addEventListener("click", async function () {
 let notes = JSON.parse(localStorage.getItem("notes")) || [];
 const noteText = noteInput.value.trim();
 const files = fileInput.files;
 
 if (noteText === "" && files.length === 0) {
  alert("Please enter a note or attach a file");
  return;
 }
 if (notes.length >= 10) {
  alert("Maximum of 10 notes allowed. Please delete some notes to add more.");
  return;
 }
 
 const attachments = [];
 for (let file of files) {
  if (file.size > 5 * 1024 * 1024) { // 5MB limit
   alert(`File ${file.name} is too large. Max 5MB per file.`);
   return;
  }
  const data = await fileToBase64(file);
  attachments.push({ name: file.name, type: file.type, data });
 }
 
 const note = {
  text: noteText,
  timestamp: new Date().toISOString(),
  attachments
 };
 notes.push(note);
 localStorage.setItem("notes", JSON.stringify(notes));
 noteInput.value = "";
 fileInput.value = "";
 displayNotes();
});

// Clear Notes
clearBtn.addEventListener("click", function () {
 localStorage.removeItem("notes");
 displayNotes();
});

// Search Notes
searchInput.addEventListener("input", displayNotes);

// Display Notes
function displayNotes() {
 let notes = JSON.parse(localStorage.getItem("notes")) || [];
 const searchTerm = searchInput.value.toLowerCase();
 notesList.innerHTML = "";
 
 const filteredNotes = notes.filter(note => 
  note.text.toLowerCase().includes(searchTerm) || 
  note.attachments.some(att => att.name.toLowerCase().includes(searchTerm))
 );
 
 if (filteredNotes.length === 0 && notes.length > 0) {
  notesList.innerHTML = "<p>No matching notes found.</p>";
 } else {
  filteredNotes.forEach((note, index) => {
   const div = document.createElement("div");
   div.className = "note";
   
   const noteText = document.createElement("div");
   noteText.textContent = `${index + 1}. ${note.text}`;
   
   const timestamp = document.createElement("div");
   timestamp.className = "timestamp";
   const date = new Date(note.timestamp);
   timestamp.textContent = `Created on: ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`;
   
   const attachmentsDiv = document.createElement("div");
   attachmentsDiv.className = "attachments";
   note.attachments.forEach(att => {
    const attDiv = document.createElement("div");
    attDiv.className = "attachment";
    if (att.type.startsWith("image/")) {
     const img = document.createElement("img");
     img.src = att.data;
     img.alt = att.name;
     attDiv.appendChild(img);
    } else {
     const link = document.createElement("a");
     link.href = att.data;
     link.download = att.name;
     link.textContent = `Download ${att.name}`;
     attDiv.appendChild(link);
    }
    attachmentsDiv.appendChild(attDiv);
   });
   
   const deleteBtn = document.createElement("button");
   deleteBtn.className = "deleteBtn";
   deleteBtn.textContent = "Delete";
   deleteBtn.addEventListener("click", function () {
    const originalIndex = notes.findIndex(n => n.timestamp === note.timestamp);
    if (originalIndex > -1) {
     notes.splice(originalIndex, 1);
     localStorage.setItem("notes", JSON.stringify(notes));
     displayNotes();
    }
   });
   
   div.appendChild(noteText);
   div.appendChild(timestamp);
   div.appendChild(attachmentsDiv);
   div.appendChild(deleteBtn);
   notesList.appendChild(div);
  });
 }
}

// Helper: Convert file to base64
function fileToBase64(file) {
 return new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
 });
}