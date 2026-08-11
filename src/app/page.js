"use client";
import React, { useState, useMemo } from "react";
import {
  Plus,
  Trash2,
  Copy,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Briefcase,
  Check,
  Activity,
} from "lucide-react";

// Default initial state for a single project block
const createNewProject = (id) => ({
  id,
  name: "",
  annotationCount: "",
  annotationTime: "",
  reviewCount: "",
  reviewTime: "",
  crosscheckCount: "",
  crosscheckTime: "",
  studyTime: "",
  trainingTime: "",
  meetingTime: "",
  demoTime: "",
  qaSupportTime: "",
  docTime: "",
});

const INITIAL_GLOBAL_INPUTS = {
  otherProduction: "",
  breakTime: "",
  freeTime: "",
  serverDowntime: "",
  remarks: "",
};

export default function WorkLogCalculator() {
  const [projects, setProjects] = useState([createNewProject(1)]);
  const [globalInputs, setGlobalInputs] = useState(INITIAL_GLOBAL_INPUTS);
  const [copied, setCopied] = useState(false);

  // Targets
  const CORE_TARGET = 360; // 6 Hours
  const TOTAL_TARGET = 540; // 9 Hours

  // Handle Project Field Changes
  const handleProjectChange = (id, field, value) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === id ? { ...proj, [field]: value } : proj)),
    );
  };

  // Add & Remove Project Handlers
  const addProject = () => {
    const newId =
      projects.length > 0 ? Math.max(...projects.map((p) => p.id)) + 1 : 1;
    setProjects((prev) => [...prev, createNewProject(newId)]);
  };

  const removeProject = (id) => {
    if (projects.length === 1) return;
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // Handle Global Field Changes
  const handleGlobalChange = (field, value) => {
    setGlobalInputs((prev) => ({ ...prev, [field]: value }));
  };

  // Calculate Aggregates
  const calculations = useMemo(() => {
    let coreProductionTotal = 0;
    let totalAnnotationTasks = 0;
    let totalReviewTasks = 0;
    let totalCrosscheckTasks = 0;

    projects.forEach((p) => {
      const annTime = Number(p.annotationTime) || 0;
      const revTime = Number(p.reviewTime) || 0;
      const crossTime = Number(p.crosscheckTime) || 0;
      const study = Number(p.studyTime) || 0;
      const training = Number(p.trainingTime) || 0;
      const meeting = Number(p.meetingTime) || 0;
      const demo = Number(p.demoTime) || 0;
      const qaSupport = Number(p.qaSupportTime) || 0;
      const doc = Number(p.docTime) || 0;

      totalAnnotationTasks += Number(p.annotationCount) || 0;
      totalReviewTasks += Number(p.reviewCount) || 0;
      totalCrosscheckTasks += Number(p.crosscheckCount) || 0;

      coreProductionTotal +=
        annTime +
        revTime +
        crossTime +
        study +
        training +
        meeting +
        demo +
        qaSupport +
        doc;
    });

    const otherProd = Number(globalInputs.otherProduction) || 0;
    const breakT = Number(globalInputs.breakTime) || 0;
    const freeT = Number(globalInputs.freeTime) || 0;
    const serverDown = Number(globalInputs.serverDowntime) || 0;

    const totalShiftTime =
      coreProductionTotal + otherProd + breakT + freeT + serverDown;

    return {
      coreProductionTotal,
      totalShiftTime,
      totalAnnotationTasks,
      totalReviewTasks,
      totalCrosscheckTasks,
      coreDiff: coreProductionTotal - CORE_TARGET,
      totalDiff: totalShiftTime - TOTAL_TARGET,
    };
  }, [projects, globalInputs]);

  // Reset Form
  const handleReset = () => {
    if (
      window.confirm("Are you sure you want to reset all inputs for today?")
    ) {
      setProjects([createNewProject(1)]);
      setGlobalInputs(INITIAL_GLOBAL_INPUTS);
    }
  };

  // Copy Summary Data
  const handleCopySummary = () => {
    const summaryText = `--- DAILY WORK LOG SUMMARY ---
Core Production: ${calculations.coreProductionTotal} / ${CORE_TARGET} mins
Total Shift Time: ${calculations.totalShiftTime} / ${TOTAL_TARGET} mins
-------------------------------
Projects Worked On: ${projects.map((p) => p.name || "Unnamed Project").join(", ")}
Total Annotation Tasks: ${calculations.totalAnnotationTasks}
Total Review Tasks: ${calculations.totalReviewTasks}
Total Crosscheck Tasks: ${calculations.totalCrosscheckTasks}
-------------------------------
Other Production: ${globalInputs.otherProduction || 0} mins
Break Time: ${globalInputs.breakTime || 0} mins
Free Time: ${globalInputs.freeTime || 0} mins
Server Downtime: ${globalInputs.serverDowntime || 0} mins
Remarks: ${globalInputs.remarks || "N/A"}`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Validation Status Helper
  const getStatusBadge = (current, target, diff) => {
    if (current === target) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          <CheckCircle2 className="w-3.5 h-3.5" /> Target Met (Exact)
        </span>
      );
    }
    if (diff < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
          <AlertCircle className="w-3.5 h-3.5" /> {Math.abs(diff)} mins needed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
        <AlertCircle className="w-3.5 h-3.5" /> Exceeds by {diff} mins
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Activity className="w-7 h-7 text-indigo-500" />
              Daily Work Log & Time Calculator
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Annotation & QA Team Daily Tracking Dashboard
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700/60 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Form
            </button>
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-lg shadow-indigo-600/20 transition-all"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-300" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              {copied ? "Copied Summary!" : "Copy Summary"}
            </button>
          </div>
        </header>

        {/* Live Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Core Production Progress */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold text-slate-200">
                  Core Production Time
                </h3>
              </div>
              {getStatusBadge(
                calculations.coreProductionTotal,
                CORE_TARGET,
                calculations.coreDiff,
              )}
            </div>

            <div className="flex items-baseline justify-between mb-2">
              <span className="text-3xl font-bold text-white">
                {calculations.coreProductionTotal}{" "}
                <span className="text-sm text-slate-400 font-normal">
                  / 360 mins
                </span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ({(calculations.coreProductionTotal / 60).toFixed(1)} hrs / 6.0
                hrs)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  calculations.coreProductionTotal === CORE_TARGET
                    ? "bg-emerald-500"
                    : calculations.coreProductionTotal > CORE_TARGET
                      ? "bg-rose-500"
                      : "bg-indigo-500"
                }`}
                style={{
                  width: `${Math.min((calculations.coreProductionTotal / CORE_TARGET) * 100, 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Total Shift Time Progress */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-sky-400" />
                <h3 className="font-semibold text-slate-200">
                  Total Shift Time
                </h3>
              </div>
              {getStatusBadge(
                calculations.totalShiftTime,
                TOTAL_TARGET,
                calculations.totalDiff,
              )}
            </div>

            <div className="flex items-baseline justify-between mb-2">
              <span className="text-3xl font-bold text-white">
                {calculations.totalShiftTime}{" "}
                <span className="text-sm text-slate-400 font-normal">
                  / 540 mins
                </span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ({(calculations.totalShiftTime / 60).toFixed(1)} hrs / 9.0 hrs)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  calculations.totalShiftTime === TOTAL_TARGET
                    ? "bg-emerald-500"
                    : calculations.totalShiftTime > TOTAL_TARGET
                      ? "bg-rose-500"
                      : "bg-sky-500"
                }`}
                style={{
                  width: `${Math.min((calculations.totalShiftTime / TOTAL_TARGET) * 100, 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Dynamic Project Blocks */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              Project Logs
              <span className="text-xs font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full">
                {projects.length}{" "}
                {projects.length === 1 ? "Project" : "Projects"}
              </span>
            </h2>
            <button
              onClick={addProject}
              className="flex items-center gap-1.5 text-xs font-medium bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" /> Add Another Project
            </button>
          </div>

          {projects.map((project, idx) => (
            <div
              key={project.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 relative"
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3 flex-1 max-w-xs">
                  <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-800 px-2 py-1 rounded">
                    #{idx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="Project Name / ID"
                    value={project.name}
                    onChange={(e) =>
                      handleProjectChange(project.id, "name", e.target.value)
                    }
                    className="bg-slate-950 border border-slate-700/60 rounded-md px-3 py-1.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full"
                  />
                </div>
                {projects.length > 1 && (
                  <button
                    onClick={() => removeProject(project.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-md hover:bg-slate-800 transition-colors"
                    title="Remove Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Task Matrix Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Annotation */}
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-lg space-y-2">
                  <span className="text-xs font-medium text-indigo-400">
                    Annotation Task
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Count"
                      value={project.annotationCount}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "annotationCount",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Minutes"
                      value={project.annotationTime}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "annotationTime",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Review */}
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-lg space-y-2">
                  <span className="text-xs font-medium text-sky-400">
                    Review / QA Task
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Count"
                      value={project.reviewCount}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "reviewCount",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Minutes"
                      value={project.reviewTime}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "reviewTime",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-sky-500"
                    />
                  </div>
                </div>

                {/* Crosscheck */}
                <div className="bg-slate-950/60 border border-slate-800/80 p-3 rounded-lg space-y-2">
                  <span className="text-xs font-medium text-teal-400">
                    Crosscheck Task
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Count"
                      value={project.crosscheckCount}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "crosscheckCount",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                    <input
                      type="number"
                      min="0"
                      placeholder="Minutes"
                      value={project.crosscheckTime}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          "crosscheckTime",
                          e.target.value,
                        )
                      }
                      className="bg-slate-900 border border-slate-800 text-xs rounded px-2.5 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Core Production Time Inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2">
                {[
                  { label: "Project Study", field: "studyTime" },
                  { label: "Training", field: "trainingTime" },
                  { label: "Meeting", field: "meetingTime" },
                  { label: "Demo", field: "demoTime" },
                  { label: "Q&A Support", field: "qaSupportTime" },
                  { label: "Documentation", field: "docTime" },
                ].map((item) => (
                  <div key={item.field} className="space-y-1">
                    <label className="text-[11px] text-slate-400 truncate block">
                      {item.label} (m)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={project[item.field]}
                      onChange={(e) =>
                        handleProjectChange(
                          project.id,
                          item.field,
                          e.target.value,
                        )
                      }
                      className="bg-slate-950 border border-slate-800 text-xs rounded px-2 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Global / Non-Core Inputs */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Shared & Non-Production Time
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-medium">
                Other Production (mins)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={globalInputs.otherProduction}
                onChange={(e) =>
                  handleGlobalChange("otherProduction", e.target.value)
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-medium">
                Break Time (mins)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={globalInputs.breakTime}
                onChange={(e) =>
                  handleGlobalChange("breakTime", e.target.value)
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-medium">
                Free Time (mins)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={globalInputs.freeTime}
                onChange={(e) => handleGlobalChange("freeTime", e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-300 font-medium">
                Server Downtime (mins)
              </label>
              <input
                type="number"
                min="0"
                placeholder="0"
                value={globalInputs.serverDowntime}
                onChange={(e) =>
                  handleGlobalChange("serverDowntime", e.target.value)
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs text-slate-300 font-medium">
              Daily Remarks / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Add any additional context, blocker details, or downtime explanations here..."
              value={globalInputs.remarks}
              onChange={(e) => handleGlobalChange("remarks", e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full resize-none"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
