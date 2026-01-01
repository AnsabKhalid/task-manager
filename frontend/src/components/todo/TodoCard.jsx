import { useEffect, useState } from "react";
import {
  CheckCircle,
  CircleSlash,
  EllipsisVertical,
  Loader,
  PenSquareIcon,
  QrCode,
  Trash2Icon,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { CategoryBadge } from "..";
import { useAppSettings } from "../../contexts/AppSettingsContext.jsx";
import { formatDate } from "../../utils";

const TodoCard = ({ todo, onDelete, onUpdate }) => {
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { settings, selectedVoice, isSpeechSupported } = useAppSettings();
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleDelete = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this todo?")) {
      return;
    }

    try {
      await onDelete(todo._id);
      toast.success("Todo deleted successfully.");
    } catch (error) {
      console.error("Error deleting todo:", error);
      toast.error("Failed to delete todo. Please try again later.");
    }
  };

  const handleEdit = (event) => {
    event.stopPropagation();
    navigate(`/todos/${todo._id}`);
  };

  const handleCompletion = async (event) => {
    event.stopPropagation();
    setSaving(true);

    try {
      await onUpdate(todo._id, {
        completed: !todo.completed,
      });

      toast.success(
        todo.completed
          ? "Todo marked as incomplete"
          : "Todo completed successfully"
      );
    } catch (error) {
      console.error("Error completing todo:", error);
      toast.error("Failed to update todo. Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  const handleSpeak = (event) => {
    event.stopPropagation();

    if (
      !isSpeechSupported ||
      typeof window === "undefined" ||
      !window.speechSynthesis
    ) {
      toast.error("Speech synthesis is not supported in this browser.");
      return;
    }

    if (!settings.speechEnabled) {
      toast("Speech is disabled in settings.");
      return;
    }

    const { speechSynthesis } = window;

    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const dueDateText = todo.date
      ? `Due ${formatDate(new Date(todo.date))}.`
      : "No due date set.";
    const completionText = todo.completed
      ? "This task is completed."
      : "This task is still pending.";
    const speechText = [
      todo.title,
      todo.content,
      `Category: ${todo.category?.name || "Uncategorized"}.`,
      completionText,
      dueDateText,
    ]
      .filter(Boolean)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    utterance.lang = settings.speechLanguage;
    utterance.rate = settings.speechRate;
    utterance.pitch = settings.speechPitch;

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    } else {
      const fallbackVoice = speechSynthesis
        .getVoices()
        .find((voice) =>
          voice.lang
            .toLowerCase()
            .startsWith(settings.speechLanguage.toLowerCase())
        );
      if (fallbackVoice) {
        utterance.voice = fallbackVoice;
      }
    }

    setIsSpeaking(true);
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="card bg-base-100 hover:shadow-lg transition-all duration-200 ease-in-out border-b border-x border-t-4 border-solid border-primary">
      <div className="card-body">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center justify-between w-full gap-2 flex-wrap">
            <h2 className="card-title text-base-content flex items-center gap-2">
              {todo.emoji && (
                <span className="text-2xl leading-none">{todo.emoji}</span>
              )}
              {todo.title}
            </h2>
            <span className="text-sm text-base-content/60">
              {formatDate(new Date(todo.createdAt))}
            </span>
          </div>
          {todo.completed && (
            <span className="badge badge-success badge-outline text-xs">
              Completed
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-base-content/70 line-clamp-3">
              {todo.content.length > 100
                ? `${todo.content.slice(0, 100)}...`
                : todo.content}
            </p>
            <p className="text-sm text-base-content/50 mt-2">
              Due Date:{" "}
              {todo.date ? formatDate(new Date(todo.date)) : "No due date"}
            </p>
          </div>
          <div className="dropdown dropdown-end">
            <EllipsisVertical
              tabIndex={0}
              onClick={(e) => e.stopPropagation()}
              className="cursor-pointer text-primary size-5"
            />
            <ul
              tabIndex={0}
              className="dropdown-content menu py-2 shadow border bg-base-100 rounded-box w-52"
            >
              <li onClick={handleEdit}>
                <a>
                  <PenSquareIcon className="size-4 text-blue-400" /> Edit
                </a>
              </li>
              <li onClick={handleDelete}>
                <a>
                  <Trash2Icon className="size-4 text-red-400" /> Delete
                </a>
              </li>
              <li>
                <a>
                  <QrCode className="size-4 text-green-400" /> Generate QR Code
                </a>
              </li>
              <li onClick={handleCompletion}>
                <a className={saving ? "opacity-50 cursor-wait" : ""}>
                  {saving ? (
                    <Loader className="size-4 animate-spin text-blue-400" />
                  ) : todo.completed ? (
                    <CircleSlash className="size-4 text-red-400" />
                  ) : (
                    <CheckCircle className="size-4 text-green-400" />
                  )}

                  <span className="ml-2">
                    {saving
                      ? "Updating..."
                      : todo.completed
                      ? "Mark as incomplete"
                      : "Mark as complete"}
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="card-actions justify-between items-center mt-2">
          <CategoryBadge category={todo.category} />
          <button
            type="button"
            className="btn btn-ghost btn-sm gap-2 border border-primary"
            onClick={handleSpeak}
            disabled={!isSpeechSupported || !settings.speechEnabled}
            aria-label={isSpeaking ? "Stop reading todo" : "Read todo aloud"}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="size-4 text-error" />
                Stop
              </>
            ) : (
              <>
                <Volume2 className="size-4 text-primary" />
                Listen
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TodoCard;
