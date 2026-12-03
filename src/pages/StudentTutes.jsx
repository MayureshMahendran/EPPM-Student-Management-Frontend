import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  FileText,
  Video,
  ExternalLink,
  Plus,
  Search,
  BookOpen,
  Stethoscope,
  X,
  Eye,
  Trash2,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Edit2,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { useToast } from "../context/ToastContext.jsx";
import { useConfirm } from "../context/ConfirmContext.jsx";
import { tutesApi } from "../api/TuteApi.js";
import { tuteTopicsApi } from "../api/TuteTopicApi.js";

/**
 * Resource types.
 * `value` is what is sent to the backend (parsed into the TuteType enum),
 * `label` is what the UI shows.
 * >>> Adjust the `value` strings to match your C# TuteType enum member names. <<<
 */
const TUTE_TYPES = [
  { value: "PDF", label: "PDF" },
  { value: "Video", label: "Video" },
  { value: "Slides", label: "Slides" },
];

const normalizeKey = (v) =>
  String(v ?? "")
    .replace(/[\s_-]+/g, "")
    .toLowerCase();

/** Backend enum string -> UI label (tolerant of spacing / casing differences) */
const getTypeLabel = (type) => {
  const match = TUTE_TYPES.find(
    (t) =>
      normalizeKey(t.value) === normalizeKey(type) ||
      normalizeKey(t.label) === normalizeKey(type),
  );
  return match ? match.label : type || "External Web Resource";
};

/** Backend enum string -> select value */
const getTypeValue = (type) => {
  const match = TUTE_TYPES.find(
    (t) =>
      normalizeKey(t.value) === normalizeKey(type) ||
      normalizeKey(t.label) === normalizeKey(type),
  );
  return match ? match.value : TUTE_TYPES[0].value;
};

/** Accepts either a plain array or a paged { items: [] } payload */
const toList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

const getErrorMessage = (res, fallback) =>
  res?.errors?.join(", ") || res?.message || fallback;

const EMPTY_TUTE_FORM = {
  tuteTopicId: "",
  name: "",
  type: TUTE_TYPES[0].value,
  source: "",
};

export default function StudentTutes() {
  const { toast } = useToast();
  const confirm = useConfirm();
  const { user } = useAuth();

  // Check if current user has Admin role
  const isAdmin = useMemo(() => {
    const roles = user?.roles || user?.Roles || [];
    return roles.some(
      (r) => typeof r === "string" && r.toLowerCase() === "admin",
    );
  }, [user]);

  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTopics, setExpandedTopics] = useState({}); // keyed by tuteTopicId; undefined = expanded

  // Data states
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [showEditTopicModal, setShowEditTopicModal] = useState(false);
  const [showTuteModal, setShowTuteModal] = useState(false);
  const [tuteModalMode, setTuteModalMode] = useState("add"); // 'add' | 'edit'
  const [previewTute, setPreviewTute] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form & selection states
  const [newTopicName, setNewTopicName] = useState("");
  const [editingTopic, setEditingTopic] = useState(null); // { tuteTopicId, name }
  const [editingTuteId, setEditingTuteId] = useState(null);
  const [tuteFormData, setTuteFormData] = useState(EMPTY_TUTE_FORM);

  /**
   * Fetch topics and tutes, then nest tutes under their topic.
   * Falls back to the nested `tutes` array on the topic DTO if the
   * flat tutes endpoint returns nothing for that topic.
   */
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [topicsRes, tutesRes] = await Promise.all([
        tuteTopicsApi.getTuteTopics(),
        tutesApi.getTutes(),
      ]);

      if (!topicsRes.success) {
        const errMsg = getErrorMessage(topicsRes, "Failed to load topics");
        setError(errMsg);
        toast.error(errMsg);
        return;
      }

      const topicList = toList(topicsRes.data);
      const tuteList = tutesRes.success ? toList(tutesRes.data) : [];

      if (!tutesRes.success) {
        toast.error(getErrorMessage(tutesRes, "Failed to load tutes"));
      }

      const merged = topicList.map((topic) => {
        const fromFlat = tuteList.filter(
          (t) => t.tuteTopicId === topic.tuteTopicId,
        );
        return {
          tuteTopicId: topic.tuteTopicId,
          name: topic.name,
          tutes: fromFlat.length > 0 ? fromFlat : topic.tutes || [],
        };
      });

      setTopics(merged);
    } catch (err) {
      const errMsg = err.message || "Failed to connect to the server";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle accordion
  const toggleTopicExpand = (topicId) => {
    setExpandedTopics((prev) => ({
      ...prev,
      [topicId]: prev[topicId] === undefined ? false : !prev[topicId],
    }));
  };

  // --- Tute Topic Actions ---

  // 1. Create topic
  const handleAddTopic = async (e) => {
    e.preventDefault();
    if (!newTopicName.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await tuteTopicsApi.createTuteTopic({ name: newTopicName });
      if (res.success) {
        toast.success(res.message || "Topic created successfully");
        setNewTopicName("");
        setShowAddTopicModal(false);
        fetchData();
      } else {
        toast.error(getErrorMessage(res, "Failed to create topic"));
      }
    } catch (err) {
      toast.error(err.message || "Failed to create topic");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Open edit topic modal
  const handleOpenEditTopic = (e, topic) => {
    e.stopPropagation();
    setEditingTopic({ tuteTopicId: topic.tuteTopicId, name: topic.name });
    setShowEditTopicModal(true);
  };

  // 3. Update topic
  const handleUpdateTopic = async (e) => {
    e.preventDefault();
    if (!editingTopic || !editingTopic.name.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await tuteTopicsApi.updateTuteTopic(
        editingTopic.tuteTopicId,
        { name: editingTopic.name },
      );
      if (res.success) {
        toast.success(res.message || "Topic updated successfully");
        setShowEditTopicModal(false);
        setEditingTopic(null);
        fetchData();
      } else {
        toast.error(getErrorMessage(res, "Failed to update topic"));
      }
    } catch (err) {
      toast.error(err.message || "Failed to update topic");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Delete topic
  const handleDeleteTopic = async (e, topic) => {
    e.stopPropagation();

    const action = await confirm({
      title: "Delete Topic",
      message: (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
            {topic.name}
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            This will permanently delete the topic
            {topic.tutes.length > 0
              ? ` and its ${topic.tutes.length} associated ${
                  topic.tutes.length === 1 ? "tute" : "tutes"
                }`
              : ""}
            . This action cannot be undone.
          </p>
        </div>
      ),
      cancelText: "Cancel",
      actions: [{ label: "Delete Topic", value: "delete", variant: "danger" }],
    });

    if (action !== "delete") return;

    try {
      const res = await tuteTopicsApi.deleteTuteTopic(topic.tuteTopicId);
      if (res.success) {
        toast.success(res.message || "Topic deleted successfully");
        fetchData();
      } else {
        toast.error(getErrorMessage(res, "Failed to delete topic"));
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete topic");
    }
  };

  // --- Tute Actions ---

  // Open the Add Tute modal (optionally pre-selecting a topic)
  const openAddTuteModal = (topicId = "") => {
    setTuteModalMode("add");
    setEditingTuteId(null);
    setTuteFormData({
      ...EMPTY_TUTE_FORM,
      tuteTopicId: topicId || topics[0]?.tuteTopicId || "",
    });
    setShowTuteModal(true);
  };

  const handleOpenAddTuteForTopic = (e, topicId) => {
    e.stopPropagation();
    openAddTuteModal(topicId);
  };

  // Open the Edit Tute modal
  const openEditTuteModal = (tute) => {
    setTuteModalMode("edit");
    setEditingTuteId(tute.tuteId);
    setTuteFormData({
      tuteTopicId: tute.tuteTopicId,
      name: tute.name || "",
      type: getTypeValue(tute.type),
      source: tute.source || "",
    });
    setShowTuteModal(true);
  };

  const closeTuteModal = () => {
    setShowTuteModal(false);
    setEditingTuteId(null);
    setTuteFormData(EMPTY_TUTE_FORM);
  };

  // Create / update tute
  const handleTuteSubmit = async (e) => {
    e.preventDefault();
    if (!tuteFormData.name.trim() || !tuteFormData.tuteTopicId) return;

    setIsSubmitting(true);
    try {
      const res =
        tuteModalMode === "add"
          ? await tutesApi.createTute(tuteFormData)
          : await tutesApi.updateTute(editingTuteId, tuteFormData);

      if (res.success) {
        toast.success(
          res.message ||
            (tuteModalMode === "add"
              ? "Tute added successfully"
              : "Tute updated successfully"),
        );
        // Make sure the topic the tute landed in is visible
        setExpandedTopics((prev) => ({
          ...prev,
          [tuteFormData.tuteTopicId]: true,
        }));
        closeTuteModal();
        fetchData();
      } else {
        toast.error(
          getErrorMessage(
            res,
            tuteModalMode === "add"
              ? "Failed to add tute"
              : "Failed to update tute",
          ),
        );
      }
    } catch (err) {
      toast.error(err.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete tute
  const handleDeleteTute = async (tute) => {
    const action = await confirm({
      title: "Delete Tute",
      message: (
        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
            {tute.name}
          </p>
          <p className="text-slate-600 dark:text-slate-300">
            This tute will be permanently deleted. This action cannot be undone.
          </p>
        </div>
      ),
      cancelText: "Cancel",
      actions: [{ label: "Delete Tute", value: "delete", variant: "danger" }],
    });

    if (action !== "delete") return;

    try {
      const res = await tutesApi.deleteTute(tute.tuteId);
      if (res.success) {
        toast.success(res.message || "Tute deleted successfully");
        fetchData();
      } else {
        toast.error(getErrorMessage(res, "Failed to delete tute"));
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete tute");
    }
  };

  // Badge utility (works off the UI label)
  const getTypeBadge = (type) => {
    switch (getTypeLabel(type)) {
      case "PDF":
        return {
          icon: FileText,
          bg: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20",
        };
      case "Video":
        return {
          icon: Video,
          bg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
        };
      case "Slide":
        return {
          icon: BookOpen,
          bg: "bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/20",
        };
      default:
        return {
          icon: ExternalLink,
          bg: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
        };
    }
  };

  // Filter logic
  const filteredTopics = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return topics
      .map((topic) => {
        const matchesTopicName = topic.name.toLowerCase().includes(q);
        const filteredTutesList = topic.tutes.filter(
          (tute) =>
            matchesTopicName ||
            (tute.name || "").toLowerCase().includes(q) ||
            getTypeLabel(tute.type).toLowerCase().includes(q),
        );
        return {
          ...topic,
          filteredTutes: filteredTutesList,
          show: matchesTopicName || filteredTutesList.length > 0,
        };
      })
      .filter((topic) => topic.show);
  }, [topics, searchQuery]);

  const totalTutesCount = topics.reduce(
    (acc, topic) => acc + topic.tutes.length,
    0,
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-500 dark:text-amber-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
              Tute Topics & Tutes Directory
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Refresh button */}
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition border border-slate-200 dark:border-slate-700 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          {/* Add Topic buttons */}
          {isAdmin && (
            <button
              onClick={() => setShowAddTopicModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 dark:border-slate-700"
            >
              <FolderPlus className="w-4 h-4 text-amber-500" />
              Add Topic
            </button>
          )}

          {/* Add Tute buttons */}
          {isAdmin && (
            <button
              onClick={() => openAddTuteModal()}
              disabled={topics.length === 0}
              title={topics.length === 0 ? "Create a topic first" : undefined}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold shadow-lg shadow-amber-600/30 flex items-center gap-1.5 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add Tute
            </button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics or tutes..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 px-2 font-medium">
          {topics.length} Topics • {totalTutesCount} Tutes
        </div>
      </div>

      {/* Loading / Error / Content */}
      {loading && topics.length === 0 ? (
        <div className="glass-panel p-12 flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-xs rounded-2xl border border-slate-200 dark:border-slate-800">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading topics and tutes...
        </div>
      ) : error && topics.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-2xl border border-rose-200 dark:border-rose-900/50">
          <p className="text-xs text-rose-600 dark:text-rose-400 mb-3">
            {error}
          </p>
          <button
            onClick={fetchData}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTopics.map((topic) => {
            const isExpanded = expandedTopics[topic.tuteTopicId] !== false;

            return (
              <div
                key={topic.tuteTopicId}
                className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all shadow-sm"
              >
                {/* Topic Header Row */}
                <div
                  onClick={() => toggleTopicExpand(topic.tuteTopicId)}
                  className="px-5 py-3.5 bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 dark:hover:bg-slate-900 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">
                      {topic.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      {topic.tutes.length}{" "}
                      {topic.tutes.length === 1 ? "Tute" : "Tutes"}
                    </span>
                  </div>

                  {/* Topic Action Controls */}
                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) =>
                          handleOpenAddTuteForTopic(e, topic.tuteTopicId)
                        }
                        className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-semibold flex items-center gap-1 border border-amber-500/20 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Tute</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleOpenEditTopic(e, topic)}
                        className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                        title="Edit Topic Name"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteTopic(e, topic)}
                        className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition"
                        title="Delete Topic"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Nested Tutes Table */}
                {isExpanded && (
                  <div className="p-0 overflow-x-auto">
                    {topic.filteredTutes.length > 0 ? (
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800/80 text-slate-400 dark:text-slate-500 font-semibold bg-white/40 dark:bg-slate-950/20">
                            <th className="py-2.5 px-5">Tute Name</th>
                            <th className="py-2.5 px-4">Type</th>
                            <th className="py-2.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                          {topic.filteredTutes.map((tute) => {
                            const typeBadge = getTypeBadge(tute.type);
                            const Icon = typeBadge.icon;

                            return (
                              <tr
                                key={tute.tuteId}
                                className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition group"
                              >
                                <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
                                  <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                                    <FileText className="w-3.5 h-3.5 text-amber-500" />
                                  </span>
                                  {tute.name}
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${typeBadge.bg}`}
                                  >
                                    <Icon className="w-3 h-3" />
                                    {getTypeLabel(tute.type)}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      onClick={() => setPreviewTute(tute)}
                                      className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-600/15 hover:bg-amber-100 dark:hover:bg-amber-600/30 text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1 transition border border-amber-200 dark:border-amber-500/30"
                                      title="Preview"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                      <span>View</span>
                                    </button>
                                    {/* Edit button */}
                                    {isAdmin && (
                                      <button
                                        onClick={() => openEditTuteModal(tute)}
                                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                                        title="Edit Tute"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}

                                    {tute.source && (
                                      <a
                                        href={tute.source}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition"
                                        title="Open Link"
                                      >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                      </a>
                                    )}
                                    {/* Delete button */}
                                    {isAdmin && (
                                      <button
                                        onClick={() => handleDeleteTute(tute)}
                                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-500 dark:text-slate-400 hover:text-rose-600 transition"
                                        title="Delete Tute"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    ) : (
                      <div className="p-6 text-center text-slate-400 dark:text-slate-500 text-xs">
                        No tutes listed under this topic.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {filteredTopics.length === 0 && (
            <div className="glass-panel p-12 text-center text-slate-500 dark:text-slate-400 text-xs rounded-2xl border border-slate-200 dark:border-slate-800">
              {topics.length === 0
                ? "No topics yet. Use “Add Topic” to create your first one."
                : "No topics or tutes match your search criteria."}
            </div>
          )}
        </div>
      )}

      {/* --- MODALS --- */}

      {/* 1. Add Tute Topic Modal */}
      {showAddTopicModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add New Tute Topic
                </h3>
              </div>
              <button
                onClick={() => setShowAddTopicModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTopic} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Topic Name
                </label>
                <input
                  type="text"
                  required
                  value={newTopicName}
                  onChange={(e) => setNewTopicName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                  placeholder="e.g. Neurology, Pharmacology"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddTopicModal(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-lg shadow-amber-600/30 flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Create Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Edit Tute Topic Modal */}
      {showEditTopicModal && editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Update Topic Name
                </h3>
              </div>
              <button
                onClick={() => setShowEditTopicModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleUpdateTopic}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Topic Name
                </label>
                <input
                  type="text"
                  required
                  value={editingTopic.name}
                  onChange={(e) =>
                    setEditingTopic({ ...editingTopic, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEditTopicModal(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-lg shadow-amber-600/30 flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Update Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add / Edit Tute Modal */}
      {showTuteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {tuteModalMode === "add" ? "Add New Tute" : "Edit Tute"}
                </h3>
              </div>
              <button
                onClick={closeTuteModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleTuteSubmit}
              className="space-y-4 mt-4 text-xs"
            >
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Topic
                </label>
                <select
                  required
                  value={tuteFormData.tuteTopicId}
                  onChange={(e) =>
                    setTuteFormData({
                      ...tuteFormData,
                      tuteTopicId: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="">-- Select Topic --</option>
                  {topics.map((t) => (
                    <option key={t.tuteTopicId} value={t.tuteTopicId}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                  Tute Name
                </label>
                <input
                  type="text"
                  required
                  value={tuteFormData.name}
                  onChange={(e) =>
                    setTuteFormData({ ...tuteFormData, name: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                  placeholder="e.g. Clinical Examination Guide"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Resource Type
                  </label>
                  <select
                    value={tuteFormData.type}
                    onChange={(e) =>
                      setTuteFormData({ ...tuteFormData, type: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    {TUTE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-semibold mb-1">
                    Source Link
                  </label>
                  <input
                    type="text"
                    value={tuteFormData.source}
                    onChange={(e) =>
                      setTuteFormData({
                        ...tuteFormData,
                        source: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:border-amber-500"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeTuteModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold shadow-lg shadow-amber-600/30 flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  {tuteModalMode === "add" ? "Add Tute" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Preview Modal */}
      {previewTute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 p-6 shadow-2xl relative bg-white dark:bg-slate-950">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                    {getTypeLabel(previewTute.type)}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                    {previewTute.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setPreviewTute(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 my-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block mb-1">
                  Source Reference Link:
                </span>
                {previewTute.source ? (
                  <a
                    href={previewTute.source}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-600 dark:text-amber-400 font-medium hover:underline break-all"
                  >
                    {previewTute.source}
                  </a>
                ) : (
                  <span className="text-slate-400 dark:text-slate-500">
                    No source link provided.
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setPreviewTute(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
              >
                Close
              </button>
              {previewTute.source && (
                <a
                  href={previewTute.source}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-amber-600/30"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Resource
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
