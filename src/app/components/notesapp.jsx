"use client";
import { useState, useEffect, useRef } from "react";

function Journal() {
  const [notes, setNotes] = useState([]);
  const [InputValue, setInputvalue] = useState("");
  const [editid, seteditId] = useState(null);
  const [charLimitWarning, setCharLimitWarning] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const FreezePrompt = useRef(null);
  const MAX_CHARS = 500;

  useEffect(() => {
    const saved = localStorage.getItem("my_tasks_list");
    if (saved) setNotes(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("my_tasks_list", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
    if (isInstalled) return;

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      FreezePrompt.current = e;
      setShowButton(true);
    });

    window.addEventListener("appinstalled", () => {
      setShowButton(false);
    });
  }, []);

  async function HandlePrompt() {
    if (FreezePrompt.current) {
      FreezePrompt.current.prompt();
      const result = await FreezePrompt.current.userChoice;
      if (result.outcome === "accepted") {
        setShowButton(false);
      }
      FreezePrompt.current = null;
    }
  }

  function GetValue(event) {
    const val = event.target.value;
    if (val.length > MAX_CHARS) {
      setInputvalue(val.slice(0, MAX_CHARS));
      setCharLimitWarning(true);
    } else {
      setInputvalue(val);
      setCharLimitWarning(false);
    }
  }

  function AddTask() {
    if (editid !== null) return;
    let NewTask = {
      Tasktext: InputValue,
      id: crypto.randomUUID(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    if (InputValue.trim() !== "") {
      setNotes([...notes, NewTask]);
      setInputvalue("");
      setCharLimitWarning(false);
    }
  }

  function DeleteTask(id) {
    setNotes((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  function EditTask(id) {
    const task = notes.find((t) => t.id === id);
    setInputvalue(task.Tasktext);
    setCharLimitWarning(false);
    seteditId(id);
  }

  function SaveEdit(id) {
    if (editid === id) {
      setNotes(
        notes.map((n) => (n.id === id ? { ...n, Tasktext: InputValue } : n)),
      );
      setInputvalue("");
      setCharLimitWarning(false);
      seteditId(null);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && editid === null) AddTask();
  }

  const isEditing = editid !== null;

  return (
    <div className="journal-wrapper">
      <div className="journal-header">
        <div className="journal-header-inner">
          <span className="journal-icon">📓</span>
          <div>
            <h1 className="journal-title">My Journal</h1>
            <p className="journal-subtitle">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </p>
          </div>

          {showButton && (
            <button onClick={HandlePrompt} className="journal-install-btn">
              Install App
            </button>
          )}
        </div>
      </div>

      <div className="journal-input-section">
        <div className="journal-input-wrapper">
          <textarea
            className={`journal-textarea ${charLimitWarning ? "journal-textarea--error" : ""}`}
            value={InputValue}
            onChange={GetValue}
            onKeyDown={handleKeyDown}
            placeholder={
              isEditing ? "Edit your note..." : "Write a new note..."
            }
            rows={3}
          />

          <div className="journal-char-row">
            {charLimitWarning && (
              <span className="journal-char-warning">
                ⚠️ Max {MAX_CHARS} characters reached!
              </span>
            )}
            <span
              className={`journal-char-count ${
                InputValue.length >= MAX_CHARS ? "journal-char-count--red" : ""
              }`}
            >
              {InputValue.length}/{MAX_CHARS}
            </span>
          </div>

          <div className="journal-input-footer">
            <span className="journal-hint">
              {isEditing
                ? "Select a note's Save to apply changes"
                : "Press Enter or click Add"}
            </span>
            <button
              className="journal-add-btn"
              onClick={AddTask}
              disabled={isEditing}
              title={isEditing ? "Save your current edit first" : ""}
            >
              + Add Note
            </button>
          </div>
        </div>
      </div>

      <div className="journal-grid-section">
        {notes.length === 0 ? (
          <div className="journal-empty">
            <p className="journal-empty-icon">🗒️</p>
            <p className="journal-empty-text">No notes yet. Start writing!</p>
          </div>
        ) : (
          <div className="journal-grid">
            {notes.map((note) => (
              <div
                key={note.id}
                className={`journal-card ${editid === note.id ? "journal-card--editing" : ""}`}
              >
                <div className="journal-card-body">
                  <p className="journal-card-text">{note.Tasktext}</p>
                  <span className="journal-card-date">{note.date}</span>
                </div>
                <div className="journal-card-actions">
                  <button
                    className="journal-btn journal-btn--edit"
                    onClick={() => EditTask(note.id)}
                    disabled={isEditing && editid !== note.id}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="journal-btn journal-btn--save"
                    onClick={() => SaveEdit(note.id)}
                    disabled={editid !== note.id}
                  >
                    💾 Save
                  </button>
                  <button
                    className="journal-btn journal-btn--delete"
                    onClick={() => DeleteTask(note.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Journal;
