import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { JobTrackerHeader } from "@/components/jobTracker/JobTrackerHeader";
import { StatsCards } from "@/components/jobTracker/StatsCards";
import { Filters } from "@/components/jobTracker/Filters";
import { ApplicationTable } from "@/components/jobTracker/ApplicationTable";
import { AddApplicationModal } from "@/components/jobTracker/AddApplicationModal";
import { EditApplicationModal } from "@/components/jobTracker/EditApplicationModal";
import { ChangeStatusModal } from "@/components/jobTracker/ChangeStatusModal";
import { NotesModal } from "@/components/jobTracker/NotesModal";
import { JobDetailsDrawer } from "@/components/jobTracker/JobDetailsDrawer";
import { EmptyState } from "@/components/jobTracker/EmptyState";

import { mockApplications } from "@/data/jobTracker/mockApplications";
import type {
  Application,
  FilterState,
  NewApplication,
  TrackerStats,
} from "@/types/jobTracker";

export default function JobTrackerPage() {
  const [applications, setApplications] = useState<Application[]>(mockApplications);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);

  const [search, setSearch] = useState<FilterState["search"]>("");
  const [statusFilter, setStatusFilter] = useState<FilterState["status"]>("All");
  const [companyFilter, setCompanyFilter] = useState<FilterState["company"]>("All");
  const [sortOption, setSortOption] = useState<FilterState["sort"]>("Newest");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [editingApplication, setEditingApplication] = useState<Application | null>(null);
  const [statusChangeApplication, setStatusChangeApplication] = useState<Application | null>(
    null
  );
  const [statusChangePreset, setStatusChangePreset] = useState<Application["status"] | undefined>(
    undefined
  );
  const [notesApplication, setNotesApplication] = useState<Application | null>(null);

  const stats: TrackerStats = useMemo(() => {
    return {
      applied: applications.length,
      interview: applications.filter((app) => app.status === "Interview").length,
      offers: applications.filter(
        (app) => app.status === "Offer" || app.status === "Accepted"
      ).length,
      rejected: applications.filter((app) => app.status === "Rejected").length,
    };
  }, [applications]);

  const companies = useMemo(() => {
    const unique = Array.from(new Set(applications.map((app) => app.company)));
    return unique.sort();
  }, [applications]);

  const filteredApplications = useMemo(() => {
    let result = [...applications];

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter(
        (app) =>
          app.company.toLowerCase().includes(query) ||
          app.role.toLowerCase().includes(query)
      );
    }

    if (statusFilter !== "All") {
      result = result.filter((app) => app.status === statusFilter);
    }

    if (companyFilter !== "All") {
      result = result.filter((app) => app.company === companyFilter);
    }

    switch (sortOption) {
      case "Oldest":
        result.sort(
          (a, b) => new Date(a.appliedDate).getTime() - new Date(b.appliedDate).getTime()
        );
        break;
      case "Newest":
        result.sort(
          (a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
        );
        break;
      case "Deadline":
        result.sort((a, b) => {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        });
        break;
    }

    return result;
  }, [applications, search, statusFilter, companyFilter, sortOption]);

  const handleRowClick = (application: Application) => {
    setSelectedApplication(application);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedApplication(null);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
  };

  const handleAddApplication = (_input: NewApplication) => {
    // Backend integration happens later — just close the modal for now.
    setIsAddModalOpen(false);
  };

  const handleEditApplication = (application: Application) => {
    setEditingApplication(application);
  };

  const handleCloseEditModal = () => {
    setEditingApplication(null);
  };

  const handleSaveEdit = (applicationId: string, updates: Partial<Application>) => {
    setApplications((previous) =>
      previous.map((app) => (app.id === applicationId ? { ...app, ...updates } : app))
    );
    setSelectedApplication((previous) =>
      previous && previous.id === applicationId ? { ...previous, ...updates } : previous
    );
    setEditingApplication(null);
  };

  const handleChangeStatus = (application: Application) => {
    setStatusChangePreset(undefined);
    setStatusChangeApplication(application);
  };

  const handleAddInterview = (application: Application) => {
    setStatusChangePreset("Interview");
    setStatusChangeApplication(application);
  };

  const handleCloseStatusModal = () => {
    setStatusChangeApplication(null);
    setStatusChangePreset(undefined);
  };

  const handleSaveStatus = (applicationId: string, updates: Partial<Application>) => {
    setApplications((previous) =>
      previous.map((app) => (app.id === applicationId ? { ...app, ...updates } : app))
    );
    setSelectedApplication((previous) =>
      previous && previous.id === applicationId ? { ...previous, ...updates } : previous
    );
    setStatusChangeApplication(null);
    setStatusChangePreset(undefined);
  };

  const handleAddNotes = (application: Application) => {
    setNotesApplication(application);
  };

  const handleCloseNotesModal = () => {
    setNotesApplication(null);
  };

  const handleSaveNotes = (applicationId: string, notes: string) => {
    setApplications((previous) =>
      previous.map((app) => (app.id === applicationId ? { ...app, notes } : app))
    );
    setSelectedApplication((previous) =>
      previous && previous.id === applicationId ? { ...previous, notes } : previous
    );
    setNotesApplication(null);
  };

  const handleDeleteApplication = (application: Application) => {
    setApplications((previous) => previous.filter((app) => app.id !== application.id));
    setSelectedApplication((previous) => {
      if (previous && previous.id === application.id) {
        setIsDrawerOpen(false);
        return null;
      }
      return previous;
    });
  };

  const hasApplications = applications.length > 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <JobTrackerHeader
        totalApplications={applications.length}
        onAddJob={() => setIsAddModalOpen(true)}
      />

      <AnimatePresence mode="wait">
        {hasApplications ? (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-6 space-y-6"
          >
            <StatsCards stats={stats} />

            <Filters
              search={search}
              onSearchChange={setSearch}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              company={companyFilter}
              onCompanyChange={setCompanyFilter}
              companies={companies}
              sort={sortOption}
              onSortChange={setSortOption}
            />

            <ApplicationTable
              applications={filteredApplications}
              onSelectApplication={handleRowClick}
              onEditApplication={handleEditApplication}
              onChangeStatus={handleChangeStatus}
              onAddInterview={handleAddInterview}
              onAddNotes={handleAddNotes}
              onDeleteApplication={handleDeleteApplication}
            />
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-6"
          >
            <EmptyState onAddJob={() => setIsAddModalOpen(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      <AddApplicationModal
        open={isAddModalOpen}
        onClose={handleCloseModal}
        onSave={handleAddApplication}
      />

      <EditApplicationModal
        open={editingApplication !== null}
        application={editingApplication}
        onClose={handleCloseEditModal}
        onSave={handleSaveEdit}
      />

      <ChangeStatusModal
        open={statusChangeApplication !== null}
        application={statusChangeApplication}
        presetStatus={statusChangePreset}
        onClose={handleCloseStatusModal}
        onSave={handleSaveStatus}
      />

      <NotesModal
        open={notesApplication !== null}
        application={notesApplication}
        onClose={handleCloseNotesModal}
        onSave={handleSaveNotes}
      />

      <JobDetailsDrawer
        open={isDrawerOpen}
        application={selectedApplication}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}