import { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Autocomplete,
  Button,
  Checkbox,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  TextField,
  Tooltip,
} from '@mui/material';

import {
  FaArrowUp,
  FaBook,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaEdit,
  FaPlus,
  FaTrash,
  FaUsers,
} from 'react-icons/fa';

import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';


// ============================================================
// API ENDPOINTS
// ============================================================

const API_ENDPOINTS = {
  years: '/api/v1/academic/years',
  classes: '/api/v1/academic/classes',
  sections: '/api/v1/academic/sections',
  subjects: '/api/v1/academic/subjects',
  routines: '/api/v1/academic/routines',
  events: '/api/v1/academic/calendar-events',

  shifts: '/api/v1/academic/shifts',
  groups: '/api/v1/academic/groups',

  students: '/api/v1/students',
  employees: '/api/v1/hr/employees',
  exams: '/api/v1/exams',

  autoPromote: '/api/v1/academic/auto-promote',
};


// ============================================================
// HELPERS
// ============================================================

const DAYS = [
  {
    value: 'Saturday',
    label: 'শনিবার',
  },
  {
    value: 'Sunday',
    label: 'রবিবার',
  },
  {
    value: 'Monday',
    label: 'সোমবার',
  },
  {
    value: 'Tuesday',
    label: 'মঙ্গলবার',
  },
  {
    value: 'Wednesday',
    label: 'বুধবার',
  },
  {
    value: 'Thursday',
    label: 'বৃহস্পতিবার',
  },
];

const DAY_ORDER = DAYS.map((day) => day.value);

const EVENT_TYPES = [
  {
    value: 'Ev',
    label: 'ইভেন্ট',
  },
  {
    value: 'H',
    label: 'ছুটি',
  },
  {
    value: 'Ex',
    label: 'পরীক্ষা',
  },
];

const getDayLabel = (value) =>
  DAYS.find((day) => day.value === value)?.label || value || '-';

const getEventTypeLabel = (value) =>
  EVENT_TYPES.find((item) => item.value === value)?.label ||
  'ইভেন্ট';

const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDate = (date) => {
  if (!date) return '-';

  const d = new Date(`${date}T00:00:00`);

  if (Number.isNaN(d.getTime())) return date;

  return d.toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.items)) {
    return data.items;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (data && typeof data === 'object') {
    return Object.values(data).filter(
      (item) => item && typeof item === 'object'
    );
  }

  return [];
};

const getErrorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail;

  if (typeof detail === 'string') {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item?.msg || 'Invalid value')
      .join(', ');
  }

  return fallback;
};


// ============================================================
// SMALL COMPONENTS
// ============================================================

function EmptyState({
  icon,
  title,
  description,
  action,
  actionLabel,
}) {
  return (
    <div className="border border-dashed border-slate-300 rounded-2xl p-8 text-center bg-slate-50/60">
      <div className="w-12 h-12 rounded-full bg-white border mx-auto flex items-center justify-center text-teal-700">
        {icon || <FaBook />}
      </div>

      <h3 className="font-semibold text-slate-700 mt-3">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-slate-500 mt-1">
          {description}
        </p>
      )}

      {action && (
        <Button
          variant="contained"
          startIcon={<FaPlus />}
          onClick={action}
          className="mt-4"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}


function StatsCard({
  label,
  value,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-slate-500">
            {label}
          </p>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            {value}
          </p>
        </div>

        <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
          {icon}
        </div>
      </div>
    </div>
  );
}


function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((item) => (
        <Paper
          key={item}
          className="p-4 rounded-2xl"
        >
          <Skeleton width="50%" />
          <Skeleton
            variant="text"
            width="35%"
            height={45}
          />
        </Paper>
      ))}
    </div>
  );
}


// ============================================================
// CLASS / SECTION / SUBJECT TAB
// ============================================================

function ClassSectionSubjectTab({
  canManage,
  classes,
  sections,
  subjects,
  groups,
  onReloadYears,
  onReloadSections,
  onReloadSubjects,
  onReloadClasses,
  showToast,
}) {
  const [selectedClassId, setSelectedClassId] =
    useState('');

  const [yearDialog, setYearDialog] =
    useState(false);

  const [classDialog, setClassDialog] =
    useState(false);

  const [sectionDialog, setSectionDialog] =
    useState(false);

  const [subjectDialog, setSubjectDialog] =
    useState(false);

  const currentYear = new Date().getFullYear();

  const [newYear, setNewYear] = useState({
    name: String(currentYear),
    start_date: `${currentYear}-01-01`,
    end_date: `${currentYear}-12-31`,
    is_current: false,
  });

  const [newClass, setNewClass] =
    useState({
      name: '',
      numeric_level: '',
    });

  const [newSection, setNewSection] =
    useState({
      class_id: '',
      name: '',
    });

  const [newSubject, setNewSubject] =
    useState({
      class_id: '',
      group_id: '',
      name: '',
      code: '',
      paper_group: '',
      paper_number: 1,
      is_fourth_subject: false,
      full_marks: 100,
      tutorial_full: 0,
      written_full: 70,
      mcq_full: 30,
      practical_full: 0,
      pass_marks: 33,
    });

  const [subjectAdvancedOpen, setSubjectAdvancedOpen] =
    useState(false);

  const [error, setError] = useState('');

  const selectedClass = classes.find(
    (item) =>
      Number(item.id) === Number(selectedClassId)
  );

  const filteredSections = useMemo(() => {
    if (!selectedClassId) return [];

    return sections.filter(
      (section) =>
        Number(section.class_id) ===
        Number(selectedClassId)
    );
  }, [sections, selectedClassId]);

  const filteredSubjects = useMemo(() => {
    if (!selectedClassId) return [];

    return subjects.filter(
      (subject) =>
        Number(subject.class_id) ===
        Number(selectedClassId)
    );
  }, [subjects, selectedClassId]);

  const marksTotal =
    Number(newSubject.tutorial_full || 0) +
    Number(newSubject.written_full || 0) +
    Number(newSubject.mcq_full || 0) +
    Number(newSubject.practical_full || 0);

  const marksMatch =
    marksTotal === Number(newSubject.full_marks || 0);

  const passSuggestion = Math.round(
    Number(newSubject.full_marks || 0) * 0.33
  );

  const resetSubject = () => {
    setNewSubject({
      class_id: selectedClassId || '',
      group_id: '',
      name: '',
      code: '',
      paper_group: '',
      paper_number: 1,
      is_fourth_subject: false,
      full_marks: 100,
      tutorial_full: 0,
      written_full: 70,
      mcq_full: 30,
      practical_full: 0,
      pass_marks: 33,
    });

    setSubjectAdvancedOpen(false);
    setError('');
  };

  const addYear = async (event) => {
    event.preventDefault();

    setError('');

    try {
      await api.post(API_ENDPOINTS.years, {
        name: newYear.name,
        start_date: newYear.start_date,
        end_date: newYear.end_date,
        is_current: newYear.is_current,
      });

      showToast('শিক্ষাবর্ষ সফলভাবে যোগ হয়েছে।');

      setYearDialog(false);

      await onReloadYears();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'শিক্ষাবর্ষ যোগ করা যায়নি।'
        )
      );
    }
  };

  const addClass = async (event) => {
    event.preventDefault();

    setError('');

    try {
      await api.post(API_ENDPOINTS.classes, {
        name: newClass.name,
        numeric_level: Number(
          newClass.numeric_level
        ),
      });

      showToast('শ্রেণি সফলভাবে যোগ হয়েছে।');

      setClassDialog(false);

      setNewClass({
        name: '',
        numeric_level: '',
      });

      await onReloadClasses();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'শ্রেণি যোগ করা যায়নি।'
        )
      );
    }
  };

  const addSection = async (event) => {
    event.preventDefault();

    setError('');

    if (!newSection.class_id) {
      setError('প্রথমে একটি শ্রেণি নির্বাচন করুন।');
      return;
    }

    try {
      await api.post(API_ENDPOINTS.sections, {
        class_id: Number(newSection.class_id),
        name: newSection.name,
      });

      showToast('শাখা সফলভাবে যোগ হয়েছে।');

      setSectionDialog(false);

      setNewSection({
        class_id: selectedClassId || '',
        name: '',
      });

      await onReloadSections();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'শাখা যোগ করা যায়নি।'
        )
      );
    }
  };

  const addSubject = async (event) => {
    event.preventDefault();

    setError('');

    if (!newSubject.class_id) {
      setError('শ্রেণি নির্বাচন করুন।');
      return;
    }

    if (!marksMatch) {
      setError(
        'নম্বরগুলোর যোগফল পূর্ণমানের সমান হতে হবে।'
      );
      return;
    }

    try {
      await api.post(API_ENDPOINTS.subjects, {
        class_id: Number(newSubject.class_id),
        group_id: newSubject.group_id
          ? Number(newSubject.group_id)
          : null,
        name: newSubject.name,
        code: newSubject.code,
        paper_group:
          newSubject.paper_group || null,
        paper_number: Number(
          newSubject.paper_number
        ),
        is_fourth_subject:
          newSubject.is_fourth_subject,
        full_marks: Number(
          newSubject.full_marks
        ),
        tutorial_full: Number(
          newSubject.tutorial_full
        ),
        written_full: Number(
          newSubject.written_full
        ),
        mcq_full: Number(
          newSubject.mcq_full
        ),
        practical_full: Number(
          newSubject.practical_full
        ),
        pass_marks: Number(
          newSubject.pass_marks
        ),
      });

      showToast('বিষয় সফলভাবে যোগ হয়েছে.');

      setSubjectDialog(false);

      resetSubject();

      await onReloadSubjects();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'বিষয় যোগ করা যায়নি।'
        )
      );
    }
  };

  return (
    <div className="space-y-6">

      {/* Class Filter */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-800">
            শ্রেণি, শাখা ও বিষয়
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            একটি শ্রেণি নির্বাচন করলে শুধু সেই
            শ্রেণির শাখা ও বিষয় দেখানো হবে।
          </p>
        </div>

        <Autocomplete
          size="small"
          options={classes}
          value={
            classes.find(
              (item) =>
                Number(item.id) ===
                Number(selectedClassId)
            ) || null
          }
          getOptionLabel={(option) =>
            option?.name || ''
          }
          onChange={(_, value) => {
            const id = value?.id || '';

            setSelectedClassId(id);

            setNewSection((prev) => ({
              ...prev,
              class_id: id,
            }));

            setNewSubject((prev) => ({
              ...prev,
              class_id: id,
            }));
          }}
          sx={{ minWidth: 240 }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="শ্রেণি নির্বাচন করুন"
            />
          )}
        />
      </div>

      {/* Action Buttons */}

      {canManage && (
        <div className="flex flex-wrap gap-2">

          <Button
            variant="outlined"
            startIcon={<FaPlus />}
            onClick={() => setYearDialog(true)}
          >
            নতুন শিক্ষাবর্ষ
          </Button>

          <Button
            variant="outlined"
            startIcon={<FaPlus />}
            onClick={() => setClassDialog(true)}
          >
            নতুন শ্রেণি
          </Button>

          <Button
            variant="outlined"
            startIcon={<FaPlus />}
            disabled={!selectedClassId}
            onClick={() => {
              setNewSection((prev) => ({
                ...prev,
                class_id: selectedClassId,
              }));

              setSectionDialog(true);
            }}
          >
            নতুন শাখা
          </Button>

          <Button
            variant="contained"
            startIcon={<FaPlus />}
            disabled={!selectedClassId}
            onClick={() => {
              resetSubject();
              setSubjectDialog(true);
            }}
          >
            নতুন বিষয়
          </Button>
        </div>
      )}

      {/* Selected class */}

      {selectedClass && (
        <div className="flex items-center gap-2">
          <Chip
            label={`নির্বাচিত শ্রেণি: ${selectedClass.name}`}
            color="primary"
          />

          <Chip
            label={`${filteredSections.length} শাখা`}
            variant="outlined"
          />

          <Chip
            label={`${filteredSubjects.length} বিষয়`}
            variant="outlined"
          />
        </div>
      )}

      {!selectedClassId ? (
        <EmptyState
          icon={<FaBook />}
          title="একটি শ্রেণি নির্বাচন করুন"
          description="শ্রেণি নির্বাচন করলে সংশ্লিষ্ট শাখা ও বিষয় এখানে দেখা যাবে।"
          action={() =>
            classes.length > 0
              ? setSelectedClassId(classes[0].id)
              : setClassDialog(true)
          }
          actionLabel={
            classes.length > 0
              ? 'প্রথম শ্রেণি নির্বাচন'
              : 'প্রথম শ্রেণি তৈরি করুন'
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Sections */}

          <div className="space-y-3">

            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-slate-700">
                {selectedClass?.name} — শাখা
              </h4>

              {canManage && (
                <Button
                  size="small"
                  startIcon={<FaPlus />}
                  onClick={() => {
                    setNewSection({
                      class_id: selectedClassId,
                      name: '',
                    });

                    setSectionDialog(true);
                  }}
                >
                  যোগ করুন
                </Button>
              )}
            </div>

            {filteredSections.length === 0 ? (
              <EmptyState
                icon={<FaUsers />}
                title="কোনো শাখা নেই"
                description="এই শ্রেণির জন্য প্রথম শাখাটি তৈরি করুন।"
                action={() => {
                  setNewSection({
                    class_id: selectedClassId,
                    name: '',
                  });

                  setSectionDialog(true);
                }}
                actionLabel="শাখা তৈরি করুন"
              />
            ) : (
              <div className="border rounded-xl divide-y">
                {filteredSections.map((section) => (
                  <div
                    key={section.id}
                    className="p-3 flex items-center justify-between"
                  >
                    <span className="font-medium text-sm">
                      {section.name}
                    </span>

                    <Chip
                      size="small"
                      label={`ID: ${section.id}`}
                      variant="outlined"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Subjects */}

          <div className="space-y-3">

            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-slate-700">
                {selectedClass?.name} — বিষয়
              </h4>

              {canManage && (
                <Button
                  size="small"
                  startIcon={<FaPlus />}
                  onClick={() => {
                    resetSubject();
                    setSubjectDialog(true);
                  }}
                >
                  যোগ করুন
                </Button>
              )}
            </div>

            {filteredSubjects.length === 0 ? (
              <EmptyState
                icon={<FaBook />}
                title="কোনো বিষয় নেই"
                description="এই শ্রেণির জন্য প্রথম বিষয়টি তৈরি করুন।"
                action={() => {
                  resetSubject();
                  setSubjectDialog(true);
                }}
                actionLabel="বিষয় তৈরি করুন"
              />
            ) : (
              <div className="border rounded-xl divide-y max-h-96 overflow-y-auto">
                {filteredSubjects.map((subject) => (
                  <div
                    key={subject.id}
                    className="p-3"
                  >
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-sm">
                          {subject.name}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          কোড: {subject.code || '-'}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-slate-500">
                          পূর্ণমান {subject.full_marks}
                        </p>

                        <p className="text-xs text-slate-500">
                          পাস {subject.pass_marks}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mt-2">
                      {subject.paper_group && (
                        <Chip
                          size="small"
                          label={`${subject.paper_group} • পত্র ${subject.paper_number}`}
                        />
                      )}

                      {subject.is_fourth_subject && (
                        <Chip
                          size="small"
                          label="৪র্থ বিষয়"
                          color="warning"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================
          YEAR DIALOG
      ====================================================== */}

      <Dialog
        open={yearDialog}
        onClose={() => setYearDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          নতুন শিক্ষাবর্ষ
        </DialogTitle>

        <form onSubmit={addYear}>
          <DialogContent className="space-y-4">

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              size="small"
              label="শিক্ষাবর্ষের নাম"
              value={newYear.name}
              onChange={(e) =>
                setNewYear({
                  ...newYear,
                  name: e.target.value,
                })
              }
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <TextField
                fullWidth
                size="small"
                type="date"
                label="শুরু"
                InputLabelProps={{
                  shrink: true,
                }}
                value={newYear.start_date}
                onChange={(e) =>
                  setNewYear({
                    ...newYear,
                    start_date: e.target.value,
                  })
                }
                required
              />

              <TextField
                fullWidth
                size="small"
                type="date"
                label="শেষ"
                InputLabelProps={{
                  shrink: true,
                }}
                value={newYear.end_date}
                onChange={(e) =>
                  setNewYear({
                    ...newYear,
                    end_date: e.target.value,
                  })
                }
                required
              />
            </div>

            <label className="flex items-center text-sm">
              <Checkbox
                checked={newYear.is_current}
                onChange={(e) =>
                  setNewYear({
                    ...newYear,
                    is_current:
                      e.target.checked,
                  })
                }
              />

              বর্তমান শিক্ষাবর্ষ
            </label>
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() =>
                setYearDialog(false)
              }
            >
              বাতিল
            </Button>

            <Button
              type="submit"
              variant="contained"
            >
              সংরক্ষণ
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ======================================================
          CLASS DIALOG
      ====================================================== */}

      <Dialog
        open={classDialog}
        onClose={() => setClassDialog(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          নতুন শ্রেণি
        </DialogTitle>

        <form onSubmit={addClass}>
          <DialogContent className="space-y-4">

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              fullWidth
              size="small"
              label="শ্রেণির নাম"
              placeholder="যেমন: নবম"
              value={newClass.name}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  name: e.target.value,
                })
              }
              required
            />

            <TextField
              fullWidth
              size="small"
              type="number"
              label="Numeric Level"
              helperText="সিস্টেমের অভ্যন্তরীণ শ্রেণি লেভেল"
              value={newClass.numeric_level}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  numeric_level:
                    e.target.value,
                })
              }
              required
            />
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() =>
                setClassDialog(false)
              }
            >
              বাতিল
            </Button>

            <Button
              type="submit"
              variant="contained"
            >
              সংরক্ষণ
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ======================================================
          SECTION DIALOG
      ====================================================== */}

      <Dialog
        open={sectionDialog}
        onClose={() =>
          setSectionDialog(false)
        }
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          নতুন শাখা
        </DialogTitle>

        <form onSubmit={addSection}>
          <DialogContent className="space-y-4">

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            <TextField
              select
              fullWidth
              size="small"
              label="শ্রেণি"
              value={newSection.class_id}
              onChange={(e) =>
                setNewSection({
                  ...newSection,
                  class_id: e.target.value,
                })
              }
              required
            >
              {classes.map((item) => (
                <MenuItem
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              size="small"
              label="শাখার নাম"
              placeholder="যেমন: ক / খ / গ"
              value={newSection.name}
              onChange={(e) =>
                setNewSection({
                  ...newSection,
                  name: e.target.value,
                })
              }
              required
            />
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() =>
                setSectionDialog(false)
              }
            >
              বাতিল
            </Button>

            <Button
              type="submit"
              variant="contained"
            >
              সংরক্ষণ
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ======================================================
          SUBJECT DIALOG
      ====================================================== */}

      <Dialog
        open={subjectDialog}
        onClose={() =>
          setSubjectDialog(false)
        }
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          নতুন বিষয়
        </DialogTitle>

        <form onSubmit={addSubject}>
          <DialogContent className="space-y-5">

            {error && (
              <Alert severity="error">
                {error}
              </Alert>
            )}

            {/* Main information */}

            <div>
              <h4 className="font-semibold text-slate-700">
                মূল তথ্য
              </h4>

              <p className="text-xs text-slate-500 mt-1">
                বিষয়টির সাধারণ তথ্য দিন।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

              <TextField
                select
                size="small"
                label="শ্রেণি"
                value={newSubject.class_id}
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    class_id: e.target.value,
                  })
                }
                required
              >
                {classes.map((item) => (
                  <MenuItem
                    key={item.id}
                    value={item.id}
                  >
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                size="small"
                label="বিষয়ের নাম"
                value={newSubject.name}
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    name: e.target.value,
                  })
                }
                required
              />

              <TextField
                size="small"
                label="বিষয় কোড"
                helperText="যেমন: 101"
                value={newSubject.code}
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    code: e.target.value,
                  })
                }
              />

              <Autocomplete
                size="small"
                options={groups}
                value={
                  groups.find(
                    (group) =>
                      Number(group.id) ===
                      Number(
                        newSubject.group_id
                      )
                  ) || null
                }
                getOptionLabel={(option) =>
                  option?.name || ''
                }
                onChange={(_, value) =>
                  setNewSubject({
                    ...newSubject,
                    group_id:
                      value?.id || '',
                  })
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="গ্রুপ"
                    helperText="যেমন: বিজ্ঞান"
                  />
                )}
              />

              <TextField
                size="small"
                label="পত্র গ্রুপ"
                helperText="যেমন: বাংলা"
                value={newSubject.paper_group}
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    paper_group:
                      e.target.value,
                  })
                }
              />

              <TextField
                size="small"
                type="number"
                label="পত্র নম্বর"
                value={
                  newSubject.paper_number
                }
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    paper_number:
                      e.target.value,
                  })
                }
              />
            </div>

            <label className="flex items-center border rounded-xl px-3 py-2 text-sm">
              <Checkbox
                checked={
                  newSubject.is_fourth_subject
                }
                onChange={(e) =>
                  setNewSubject({
                    ...newSubject,
                    is_fourth_subject:
                      e.target.checked,
                  })
                }
              />

              এটি ৪র্থ বিষয়
            </label>

            <Divider />

            {/* Advanced */}

            <div>
              <Button
                type="button"
                onClick={() =>
                  setSubjectAdvancedOpen(
                    !subjectAdvancedOpen
                  )
                }
              >
                {subjectAdvancedOpen
                  ? 'নম্বর সেটিংস বন্ধ করুন'
                  : 'নম্বর সেটিংস খুলুন'}
              </Button>

              <p className="text-xs text-slate-500 mt-1">
                পূর্ণমান ও বিভিন্ন পরীক্ষার নম্বর
                এখানে সেট করুন।
              </p>
            </div>

            <Collapse
              in={subjectAdvancedOpen}
            >
              <div className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                  <TextField
                    size="small"
                    type="number"
                    label="পূর্ণমান"
                    value={
                      newSubject.full_marks
                    }
                    onChange={(e) => {
                      const fullMarks =
                        Number(e.target.value);

                      setNewSubject({
                        ...newSubject,
                        full_marks:
                          fullMarks,
                        pass_marks:
                          Math.round(
                            fullMarks * 0.33
                          ),
                      });
                    }}
                  />

                  <TextField
                    size="small"
                    type="number"
                    label="পাস মার্ক"
                    helperText={`প্রস্তাবিত: ${passSuggestion}`}
                    value={
                      newSubject.pass_marks
                    }
                    onChange={(e) =>
                      setNewSubject({
                        ...newSubject,
                        pass_marks:
                          e.target.value,
                      })
                    }
                  />

                  <div className="rounded-xl border bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      বর্তমান নম্বর যোগফল
                    </p>

                    <p
                      className={`text-lg font-bold ${
                        marksMatch
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {marksTotal} /{' '}
                      {newSubject.full_marks}
                    </p>
                  </div>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                  <TextField
                    size="small"
                    type="number"
                    label="টিউটোরিয়াল"
                    helperText="Tutorial marks"
                    value={
                      newSubject.tutorial_full
                    }
                    onChange={(e) =>
                      setNewSubject({
                        ...newSubject,
                        tutorial_full:
                          e.target.value,
                      })
                    }
                  />

                  <TextField
                    size="small"
                    type="number"
                    label="লিখিত"
                    helperText="Written marks"
                    value={
                      newSubject.written_full
                    }
                    onChange={(e) =>
                      setNewSubject({
                        ...newSubject,
                        written_full:
                          e.target.value,
                      })
                    }
                  />

                  <TextField
                    size="small"
                    type="number"
                    label="বহুনির্বাচনী"
                    helperText="MCQ marks"
                    value={
                      newSubject.mcq_full
                    }
                    onChange={(e) =>
                      setNewSubject({
                        ...newSubject,
                        mcq_full:
                          e.target.value,
                      })
                    }
                  />

                  <TextField
                    size="small"
                    type="number"
                    label="ব্যবহারিক"
                    helperText="Practical marks"
                    value={
                      newSubject.practical_full
                    }
                    onChange={(e) =>
                      setNewSubject({
                        ...newSubject,
                        practical_full:
                          e.target.value,
                      })
                    }
                  />

                </div>

                {!marksMatch && (
                  <Alert severity="error">
                    টিউটোরিয়াল + লিখিত +
                    বহুনির্বাচনী + ব্যবহারিক =
                    পূর্ণমান হতে হবে।
                  </Alert>
                )}

                {marksMatch && (
                  <Alert severity="success">
                    নম্বর সেটিংস সঠিক আছে।
                  </Alert>
                )}

              </div>
            </Collapse>
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() =>
                setSubjectDialog(false)
              }
            >
              বাতিল
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={!marksMatch}
            >
              বিষয় সংরক্ষণ
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}


// ============================================================
// ROUTINE FORM DIALOG
// ============================================================

function RoutineFormDialog({
  open,
  onClose,
  onSaved,
  years,
  classes,
  sections,
  subjects,
  shifts,
  employees,
  initialData,
  showToast,
}) {
  const [form, setForm] = useState({
    academic_year_id: '',
    class_id: '',
    section_id: '',
    shift_id: '',
    day_of_week: 'Saturday',
    period_no: 1,
    start_time: '09:00',
    end_time: '09:45',
    subject_id: '',
    teacher_employee_id: '',
    room: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        academic_year_id:
          initialData.academic_year_id || '',
        class_id:
          initialData.class_id || '',
        section_id:
          initialData.section_id || '',
        shift_id:
          initialData.shift_id || '',
        day_of_week:
          initialData.day_of_week ||
          'Saturday',
        period_no:
          initialData.period_no || 1,
        start_time:
          initialData.start_time ||
          '09:00',
        end_time:
          initialData.end_time ||
          '09:45',
        subject_id:
          initialData.subject_id || '',
        teacher_employee_id:
          initialData.teacher_employee_id ||
          '',
        room: initialData.room || '',
      });
    } else {
      setForm({
        academic_year_id:
          years[0]?.id || '',
        class_id: '',
        section_id: '',
        shift_id: '',
        day_of_week: 'Saturday',
        period_no: 1,
        start_time: '09:00',
        end_time: '09:45',
        subject_id: '',
        teacher_employee_id: '',
        room: '',
      });
    }

    setError('');
  }, [initialData, open, years]);

  const filteredSections = useMemo(() => {
    if (!form.class_id) return [];

    return sections.filter(
      (item) =>
        Number(item.class_id) ===
        Number(form.class_id)
    );
  }, [sections, form.class_id]);

  const filteredSubjects = useMemo(() => {
    if (!form.class_id) return [];

    return subjects.filter(
      (item) =>
        Number(item.class_id) ===
        Number(form.class_id)
    );
  }, [subjects, form.class_id]);

  useEffect(() => {
    if (!form.section_id) return;

    const exists = filteredSections.some(
      (item) =>
        Number(item.id) ===
        Number(form.section_id)
    );

    if (!exists) {
      setForm((prev) => ({
        ...prev,
        section_id: '',
      }));
    }
  }, [filteredSections]);

  useEffect(() => {
    if (!form.subject_id) return;

    const exists = filteredSubjects.some(
      (item) =>
        Number(item.id) ===
        Number(form.subject_id)
    );

    if (!exists) {
      setForm((prev) => ({
        ...prev,
        subject_id: '',
      }));
    }
  }, [filteredSubjects]);

  const handleClassChange = (value) => {
    setForm((prev) => ({
      ...prev,
      class_id: value,
      section_id: '',
      subject_id: '',
    }));
  };

  const validate = () => {
    if (!form.academic_year_id) {
      return 'শিক্ষাবর্ষ নির্বাচন করুন।';
    }

    if (!form.class_id) {
      return 'শ্রেণি নির্বাচন করুন।';
    }

    if (!form.section_id) {
      return 'শাখা নির্বাচন করুন।';
    }

    if (!form.shift_id) {
      return 'শিফট নির্বাচন করুন।';
    }

    if (!form.subject_id) {
      return 'বিষয় নির্বাচন করুন।';
    }

    if (!form.teacher_employee_id) {
      return 'শিক্ষক নির্বাচন করুন।';
    }

    if (
      form.start_time &&
      form.end_time &&
      form.end_time <= form.start_time
    ) {
      return 'শেষ সময় অবশ্যই শুরুর সময়ের পরে হতে হবে।';
    }

    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const payload = {
        academic_year_id: Number(
          form.academic_year_id
        ),
        class_id: Number(form.class_id),
        section_id: Number(form.section_id),
        shift_id: Number(form.shift_id),
        day_of_week: form.day_of_week,
        period_no: Number(form.period_no),
        start_time: form.start_time,
        end_time: form.end_time,
        subject_id: Number(form.subject_id),
        teacher_employee_id: Number(
          form.teacher_employee_id
        ),
        room: form.room,
      };

      if (initialData?.id) {
        await api.patch(
          `${API_ENDPOINTS.routines}/${initialData.id}`,
          payload
        );

        showToast('রুটিন সফলভাবে আপডেট হয়েছে।');
      } else {
        await api.post(
          API_ENDPOINTS.routines,
          payload
        );

        showToast('রুটিন সফলভাবে যোগ হয়েছে।');
      }

      onSaved(form);
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'রুটিন সংরক্ষণ করা যায়নি।'
        )
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>
        {initialData
          ? 'রুটিন সম্পাদনা'
          : 'নতুন রুটিন'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent className="space-y-4">

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            <TextField
              select
              size="small"
              label="শিক্ষাবর্ষ"
              value={form.academic_year_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  academic_year_id:
                    e.target.value,
                })
              }
              required
            >
              {years.map((year) => (
                <MenuItem
                  key={year.id}
                  value={year.id}
                >
                  {year.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="শ্রেণি"
              value={form.class_id}
              onChange={(e) =>
                handleClassChange(
                  e.target.value
                )
              }
              required
            >
              {classes.map((item) => (
                <MenuItem
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              size="small"
              label="শাখা"
              value={form.section_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  section_id:
                    e.target.value,
                })
              }
              disabled={!form.class_id}
              required
            >
              {filteredSections.map(
                (section) => (
                  <MenuItem
                    key={section.id}
                    value={section.id}
                  >
                    {section.name}
                  </MenuItem>
                )
              )}
            </TextField>

            <Autocomplete
              size="small"
              options={shifts}
              value={
                shifts.find(
                  (item) =>
                    Number(item.id) ===
                    Number(form.shift_id)
                ) || null
              }
              getOptionLabel={(option) =>
                option?.name || ''
              }
              onChange={(_, value) =>
                setForm({
                  ...form,
                  shift_id:
                    value?.id || '',
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="শিফট"
                  required
                />
              )}
            />

            <TextField
              select
              size="small"
              label="বার"
              value={form.day_of_week}
              onChange={(e) =>
                setForm({
                  ...form,
                  day_of_week:
                    e.target.value,
                })
              }
            >
              {DAYS.map((day) => (
                <MenuItem
                  key={day.value}
                  value={day.value}
                >
                  {day.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              size="small"
              type="number"
              label="পিরিয়ড"
              value={form.period_no}
              onChange={(e) =>
                setForm({
                  ...form,
                  period_no:
                    e.target.value,
                })
              }
              required
            />

            <TextField
              size="small"
              type="time"
              label="শুরুর সময়"
              InputLabelProps={{
                shrink: true,
              }}
              value={form.start_time}
              onChange={(e) =>
                setForm({
                  ...form,
                  start_time:
                    e.target.value,
                })
              }
              required
            />

            <TextField
              size="small"
              type="time"
              label="শেষ সময়"
              InputLabelProps={{
                shrink: true,
              }}
              value={form.end_time}
              onChange={(e) =>
                setForm({
                  ...form,
                  end_time:
                    e.target.value,
                })
              }
              required
            />

            <Autocomplete
              size="small"
              options={filteredSubjects}
              value={
                filteredSubjects.find(
                  (item) =>
                    Number(item.id) ===
                    Number(form.subject_id)
                ) || null
              }
              getOptionLabel={(option) =>
                option?.code
                  ? `${option.name} (${option.code})`
                  : option?.name || ''
              }
              onChange={(_, value) =>
                setForm({
                  ...form,
                  subject_id:
                    value?.id || '',
                })
              }
              disabled={!form.class_id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="বিষয়"
                  required
                />
              )}
            />

            <Autocomplete
              size="small"
              options={employees.filter(
                (employee) =>
                  employee.is_active !== false
              )}
              value={
                employees.find(
                  (employee) =>
                    Number(employee.id) ===
                    Number(
                      form.teacher_employee_id
                    )
                ) || null
              }
              getOptionLabel={(option) =>
                option?.designation
                  ? `${option.name} — ${option.designation}`
                  : option?.name || ''
              }
              onChange={(_, value) =>
                setForm({
                  ...form,
                  teacher_employee_id:
                    value?.id || '',
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="শিক্ষক"
                  required
                />
              )}
            />

            <TextField
              size="small"
              label="কক্ষ"
              placeholder="যেমন: 201"
              value={form.room}
              onChange={(e) =>
                setForm({
                  ...form,
                  room: e.target.value,
                })
              }
            />
          </div>

        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>
            বাতিল
          </Button>

          <Button
            type="submit"
            variant="contained"
          >
            {initialData
              ? 'আপডেট করুন'
              : 'রুটিন সংরক্ষণ'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}


// ============================================================
// ROUTINE GRID
// ============================================================

function RoutineGrid({
  routines,
  classes,
  sections,
  subjects,
  employees,
  shifts,
  onEdit,
  onDelete,
  onAdd,
  canManage,
}) {
  const [classId, setClassId] =
    useState('');

  const [sectionId, setSectionId] =
    useState('');

  const filteredSections = useMemo(() => {
    if (!classId) return [];

    return sections.filter(
      (item) =>
        Number(item.class_id) ===
        Number(classId)
    );
  }, [sections, classId]);

  const filteredRoutines = useMemo(() => {
    return routines.filter((routine) => {
      if (
        classId &&
        Number(routine.class_id) !==
          Number(classId)
      ) {
        return false;
      }

      if (
        sectionId &&
        Number(routine.section_id) !==
          Number(sectionId)
      ) {
        return false;
      }

      return true;
    });
  }, [routines, classId, sectionId]);

  const maxPeriod = Math.max(
    6,
    ...filteredRoutines.map((item) =>
      Number(item.period_no || 0)
    )
  );

  const getRoutine = (day, period) =>
    filteredRoutines.find(
      (item) =>
        item.day_of_week === day &&
        Number(item.period_no) ===
          Number(period)
    );

  const getSubject = (id) =>
    subjects.find(
      (item) =>
        Number(item.id) === Number(id)
    );

  const getTeacher = (id) =>
    employees.find(
      (item) =>
        Number(item.id) === Number(id)
    );

  return (
    <div className="space-y-4">

      {/* Filters */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

        <TextField
          select
          size="small"
          label="শ্রেণি"
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setSectionId('');
          }}
        >
          <MenuItem value="">
            সব শ্রেণি
          </MenuItem>

          {classes.map((item) => (
            <MenuItem
              key={item.id}
              value={item.id}
            >
              {item.name}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          label="শাখা"
          value={sectionId}
          onChange={(e) =>
            setSectionId(e.target.value)
          }
          disabled={!classId}
        >
          <MenuItem value="">
            সব শাখা
          </MenuItem>

          {filteredSections.map((item) => (
            <MenuItem
              key={item.id}
              value={item.id}
            >
              {item.name}
            </MenuItem>
          ))}
        </TextField>
      </div>

      {/* Grid */}

      <div className="overflow-x-auto border rounded-2xl">

        <div
          className="min-w-[950px] grid"
          style={{
            gridTemplateColumns:
              '90px repeat(6, minmax(140px, 1fr))',
          }}
        >

          {/* Header */}

          <div className="bg-slate-100 border-b border-r p-3 font-semibold text-sm">
            পিরিয়ড
          </div>

          {DAYS.map((day) => (
            <div
              key={day.value}
              className="bg-slate-100 border-b border-r p-3 font-semibold text-center text-sm"
            >
              {day.label}
            </div>
          ))}

          {/* Rows */}

          {Array.from(
            { length: maxPeriod },
            (_, index) => index + 1
          ).map((period) => (
            <div
              key={period}
              className="contents"
            >

              <div className="border-r border-b p-3 text-center bg-slate-50">
                <p className="font-semibold text-sm">
                  {period}
                </p>
              </div>

              {DAYS.map((day) => {
                const routine = getRoutine(
                  day.value,
                  period
                );

                const subject =
                  routine &&
                  getSubject(
                    routine.subject_id
                  );

                const teacher =
                  routine &&
                  getTeacher(
                    routine.teacher_employee_id
                  );

                return (
                  <div
                    key={`${day.value}-${period}`}
                    className="border-r border-b p-2 min-h-[120px]"
                  >
                    {routine ? (
                      <div className="h-full rounded-xl bg-teal-50 border border-teal-100 p-3">

                        <div className="flex justify-between items-start gap-2">

                          <p className="font-semibold text-sm text-teal-900">
                            {subject?.name ||
                              'বিষয়'}
                          </p>

                          {canManage && (
                            <div className="flex">

                              <Tooltip title="এডিট">
                                <IconButton
                                  size="small"
                                  onClick={() =>
                                    onEdit(
                                      routine
                                    )
                                  }
                                >
                                  <FaEdit
                                    size={12}
                                  />
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="ডিলিট">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    onDelete(
                                      routine
                                    )
                                  }
                                >
                                  <FaTrash
                                    size={11}
                                  />
                                </IconButton>
                              </Tooltip>

                            </div>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 mt-2">
                          {teacher?.name ||
                            'শিক্ষক'}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {routine.start_time} -{' '}
                          {routine.end_time}
                        </p>

                        {routine.room && (
                          <p className="text-xs text-slate-500">
                            কক্ষ: {routine.room}
                          </p>
                        )}

                      </div>
                    ) : (
                      canManage && (
                        <button
                          type="button"
                          onClick={() =>
                            onAdd(
                              day.value,
                              period
                            )
                          }
                          className="w-full h-full min-h-[105px] rounded-xl border border-dashed border-slate-300 hover:border-teal-500 hover:bg-teal-50/50 text-slate-400 hover:text-teal-700 transition flex flex-col items-center justify-center gap-1"
                        >
                          <FaPlus />

                          <span className="text-xs">
                            রুটিন যোগ করুন
                          </span>
                        </button>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {filteredRoutines.length === 0 && (
        <EmptyState
          icon={<FaClock />}
          title="কোনো রুটিন পাওয়া যায়নি"
          description="ফিল্টার পরিবর্তন করুন অথবা নতুন রুটিন তৈরি করুন।"
        />
      )}
    </div>
  );
}


// ============================================================
// ROUTINE TAB
// ============================================================

function RoutineTab({
  canManage,
  years,
  classes,
  sections,
  subjects,
  routines,
  shifts,
  employees,
  showToast,
  reloadRoutines,
}) {
  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [editingRoutine, setEditingRoutine] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [conflictMessage, setConflictMessage] =
    useState('');

  const checkConflict = (routine) => {
    const conflicts = routines.filter(
      (item) =>
        Number(item.teacher_employee_id) ===
          Number(
            routine.teacher_employee_id
          ) &&
        item.day_of_week ===
          routine.day_of_week &&
        item.start_time <
          routine.end_time &&
        item.end_time >
          routine.start_time &&
        Number(item.id) !==
          Number(routine.id)
    );

    if (conflicts.length === 0) {
      setConflictMessage('');
      return false;
    }

    setConflictMessage(
      'এই শিক্ষক একই সময়ে অন্য একটি রুটিনে যুক্ত আছেন।'
    );

    return true;
  };

  const handleAdd = (day, period) => {
    setConflictMessage('');

    setEditingRoutine({
      day_of_week: day,
      period_no: period,
    });

    setDialogOpen(true);
  };

  const handleEdit = (routine) => {
    setConflictMessage('');
    setEditingRoutine(routine);
    setDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;

    try {
      await api.delete(
        `${API_ENDPOINTS.routines}/${deleteTarget.id}`
      );

      showToast('রুটিন মুছে ফেলা হয়েছে।');

      setDeleteTarget(null);

      await reloadRoutines();
    } catch (err) {
      setConflictMessage(
        getErrorMessage(
          err,
          'রুটিন মুছে ফেলা যায়নি।'
        )
      );
    }
  };

  const handleSaved = async (form) => {
    checkConflict(form);
    await reloadRoutines();
  };

  return (
    <div className="space-y-4">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

        <div>
          <h3 className="font-bold text-slate-800">
            সাপ্তাহিক ক্লাস রুটিন
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            শ্রেণি ও শাখা অনুযায়ী পুরো সপ্তাহের
            রুটিন দেখুন।
          </p>
        </div>

        {canManage && (
          <Button
            variant="contained"
            startIcon={<FaPlus />}
            onClick={() => {
              setEditingRoutine(null);
              setDialogOpen(true);
            }}
          >
            নতুন রুটিন
          </Button>
        )}

      </div>

      {conflictMessage && (
        <Alert severity="warning">
          {conflictMessage}
        </Alert>
      )}

      <RoutineGrid
        routines={routines}
        classes={classes}
        sections={sections}
        subjects={subjects}
        employees={employees}
        shifts={shifts}
        onEdit={handleEdit}
        onDelete={setDeleteTarget}
        onAdd={handleAdd}
        canManage={canManage}
      />

      <RoutineFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingRoutine(null);
        }}
        onSaved={handleSaved}
        years={years}
        classes={classes}
        sections={sections}
        subjects={subjects}
        shifts={shifts}
        employees={employees}
        initialData={editingRoutine}
        showToast={showToast}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() =>
          setDeleteTarget(null)
        }
      >
        <DialogTitle>
          রুটিন মুছে ফেলবেন?
        </DialogTitle>

        <DialogContent>
          <p className="text-sm text-slate-600">
            এই রুটিনটি মুছে দিলে পরে ফিরিয়ে আনা
            যাবে না।
          </p>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setDeleteTarget(null)
            }
          >
            বাতিল
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
          >
            মুছে ফেলুন
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}


// ============================================================
// CALENDAR VIEW
// ============================================================

function CalendarView({
  events,
  onSelect,
}) {
  const [currentMonth, setCurrentMonth] =
    useState(new Date());

  const year =
    currentMonth.getFullYear();

  const month =
    currentMonth.getMonth();

  const firstDay = new Date(
    year,
    month,
    1
  );

  const lastDay = new Date(
    year,
    month + 1,
    0
  );

  const startOffset =
    (firstDay.getDay() + 1) % 7;

  const daysInMonth =
    lastDay.getDate();

  const cells = [];

  for (
    let i = 0;
    i < startOffset;
    i += 1
  ) {
    cells.push(null);
  }

  for (
    let day = 1;
    day <= daysInMonth;
    day += 1
  ) {
    cells.push(day);
  }

  const getEventsForDay = (day) => {
    if (!day) return [];

    const date = `${year}-${String(
      month + 1
    ).padStart(2, '0')}-${String(day).padStart(
      2,
      '0'
    )}`;

    return events.filter((event) => {
      const start =
        event.start_event_date;

      const end =
        event.end_event_date ||
        event.start_event_date;

      return date >= start && date <= end;
    });
  };

  const eventClass = (code) => {
    if (code === 'H') {
      return 'bg-red-50 border-red-200 text-red-700';
    }

    if (code === 'Ex') {
      return 'bg-orange-50 border-orange-200 text-orange-700';
    }

    return 'bg-green-50 border-green-200 text-green-700';
  };

  const monthLabel = currentMonth.toLocaleDateString(
    'bn-BD',
    {
      year: 'numeric',
      month: 'long',
    }
  );

  return (
    <div className="space-y-4">

      <div className="flex items-center justify-between">

        <Button
          onClick={() =>
            setCurrentMonth(
              new Date(year, month - 1, 1)
            )
          }
          startIcon={<FaChevronLeft />}
        >
          আগের মাস
        </Button>

        <h3 className="font-bold text-slate-800">
          {monthLabel}
        </h3>

        <Button
          onClick={() =>
            setCurrentMonth(
              new Date(year, month + 1, 1)
            )
          }
          endIcon={<FaChevronRight />}
        >
          পরের মাস
        </Button>

      </div>

      <div className="grid grid-cols-7 border rounded-2xl overflow-hidden min-w-[760px]">

        {[
          'রবি',
          'সোম',
          'মঙ্গল',
          'বুধ',
          'বৃহস্পতি',
          'শুক্র',
          'শনি',
        ].map((day) => (
          <div
            key={day}
            className="bg-slate-100 border-r border-b p-2 text-center text-xs font-semibold"
          >
            {day}
          </div>
        ))}

        {cells.map((day, index) => {
          const dayEvents =
            getEventsForDay(day);

          return (
            <div
              key={`${day}-${index}`}
              className="min-h-[120px] border-r border-b p-2"
            >
              {day && (
                <>
                  <div className="text-xs font-bold text-slate-600 mb-2">
                    {day}
                  </div>

                  <div className="space-y-1">
                    {dayEvents.map(
                      (event) => (
                        <button
                          type="button"
                          key={event.id}
                          onClick={() =>
                            onSelect(event)
                          }
                          className={`w-full text-left text-xs border rounded-lg px-2 py-1 ${eventClass(
                            event.event_code
                          )}`}
                        >
                          {event.title}
                        </button>
                      )
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}

      </div>
    </div>
  );
}


// ============================================================
// EVENT FORM
// ============================================================

function EventFormDialog({
  open,
  onClose,
  onSaved,
  years,
  initialData,
  showToast,
}) {
  const today = getLocalDateString();

  const [form, setForm] = useState({
    academic_year_id: '',
    start_event_date: today,
    end_event_date: today,
    title: '',
    event_code: 'Ev',
    is_open_day: true,
    description: '',
  });

  const [error, setError] =
    useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        academic_year_id:
          initialData.academic_year_id ||
          '',
        start_event_date:
          initialData.start_event_date ||
          today,
        end_event_date:
          initialData.end_event_date ||
          today,
        title: initialData.title || '',
        event_code:
          initialData.event_code || 'Ev',
        is_open_day:
          initialData.is_open_day ?? true,
        description:
          initialData.description || '',
      });
    } else {
      setForm({
        academic_year_id:
          years[0]?.id || '',
        start_event_date: today,
        end_event_date: today,
        title: '',
        event_code: 'Ev',
        is_open_day: true,
        description: '',
      });
    }

    setError('');
  }, [initialData, open, years]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');

    if (
      form.end_event_date <
      form.start_event_date
    ) {
      setError(
        'শেষ তারিখ শুরুর তারিখের আগে হতে পারবে না।'
      );
      return;
    }

    if (!form.academic_year_id) {
      setError('শিক্ষাবর্ষ নির্বাচন করুন।');
      return;
    }

    try {
      const payload = {
        academic_year_id: Number(
          form.academic_year_id
        ),
        start_event_date:
          form.start_event_date,
        end_event_date:
          form.end_event_date,
        title: form.title,
        event_code: form.event_code,
        is_open_day:
          form.is_open_day,
        description:
          form.description,
      };

      if (initialData?.id) {
        await api.patch(
          `${API_ENDPOINTS.events}/${initialData.id}`,
          payload
        );

        showToast(
          'ক্যালেন্ডার ইভেন্ট আপডেট হয়েছে।'
        );
      } else {
        await api.post(
          API_ENDPOINTS.events,
          payload
        );

        showToast(
          'ক্যালেন্ডার ইভেন্ট যোগ হয়েছে।'
        );
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'ইভেন্ট সংরক্ষণ করা যায়নি।'
        )
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {initialData
          ? 'ইভেন্ট সম্পাদনা'
          : 'নতুন ক্যালেন্ডার ইভেন্ট'}
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent className="space-y-4">

          {error && (
            <Alert severity="error">
              {error}
            </Alert>
          )}

          <TextField
            select
            fullWidth
            size="small"
            label="শিক্ষাবর্ষ"
            value={form.academic_year_id}
            onChange={(e) =>
              setForm({
                ...form,
                academic_year_id:
                  e.target.value,
              })
            }
            required
          >
            {years.map((year) => (
              <MenuItem
                key={year.id}
                value={year.id}
              >
                {year.name}
              </MenuItem>
            ))}
          </TextField>

          <div className="grid grid-cols-2 gap-3">

            <TextField
              fullWidth
              size="small"
              type="date"
              label="শুরুর তারিখ"
              InputLabelProps={{
                shrink: true,
              }}
              value={form.start_event_date}
              onChange={(e) =>
                setForm({
                  ...form,
                  start_event_date:
                    e.target.value,
                })
              }
              required
            />

            <TextField
              fullWidth
              size="small"
              type="date"
              label="শেষ তারিখ"
              InputLabelProps={{
                shrink: true,
              }}
              value={form.end_event_date}
              onChange={(e) =>
                setForm({
                  ...form,
                  end_event_date:
                    e.target.value,
                })
              }
              required
            />

          </div>

          <TextField
            fullWidth
            size="small"
            label="শিরোনাম"
            value={form.title}
            onChange={(e) =>
              setForm({
                ...form,
                title: e.target.value,
              })
            }
            required
          />

          <TextField
            select
            fullWidth
            size="small"
            label="ইভেন্টের ধরন"
            value={form.event_code}
            onChange={(e) =>
              setForm({
                ...form,
                event_code:
                  e.target.value,
              })
            }
          >
            {EVENT_TYPES.map((type) => (
              <MenuItem
                key={type.value}
                value={type.value}
              >
                {type.label}
              </MenuItem>
            ))}
          </TextField>

          <label className="flex items-center border rounded-xl px-3 py-2 text-sm">
            <Checkbox
              checked={form.is_open_day}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_open_day:
                    e.target.checked,
                })
              }
            />

            ক্লাস চালু থাকবে
          </label>

          <TextField
            fullWidth
            multiline
            minRows={3}
            size="small"
            label="বিবরণ"
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description:
                  e.target.value,
              })
            }
          />

        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>
            বাতিল
          </Button>

          <Button
            type="submit"
            variant="contained"
          >
            সংরক্ষণ
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}


// ============================================================
// CALENDAR TAB
// ============================================================

function CalendarTab({
  canManage,
  years,
  events,
  showToast,
  reloadEvents,
}) {
  const [formOpen, setFormOpen] =
    useState(false);

  const [editingEvent, setEditingEvent] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const today = getLocalDateString();

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter(
        (event) =>
          (event.end_event_date ||
            event.start_event_date) >=
          today
      )
      .sort((a, b) =>
        String(a.start_event_date).localeCompare(
          String(b.start_event_date)
        )
      )
      .slice(0, 5);
  }, [events, today]);

  const deleteEvent = async () => {
    if (!deleteTarget?.id) return;

    try {
      await api.delete(
        `${API_ENDPOINTS.events}/${deleteTarget.id}`
      );

      showToast(
        'ক্যালেন্ডার ইভেন্ট মুছে ফেলা হয়েছে।'
      );

      setDeleteTarget(null);

      await reloadEvents();
    } catch (err) {
      showToast(
        getErrorMessage(
          err,
          'ইভেন্ট মুছে ফেলা যায়নি।'
        ),
        'error'
      );
    }
  };

  return (
    <div className="space-y-5">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

        <div>
          <h3 className="font-bold text-slate-800">
            একাডেমিক ক্যালেন্ডার
          </h3>

          <p className="text-sm text-slate-500 mt-1">
            ছুটি, পরীক্ষা ও অন্যান্য ইভেন্ট মাসিক
            ক্যালেন্ডারে দেখুন।
          </p>
        </div>

        {canManage && (
          <Button
            variant="contained"
            startIcon={<FaPlus />}
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
          >
            নতুন ইভেন্ট
          </Button>
        )}

      </div>

      {/* Summary */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

        <div className="rounded-xl bg-red-50 border border-red-100 p-3">
          <p className="text-xs text-red-600">
            ছুটি
          </p>

          <p className="text-xl font-bold text-red-700">
            {
              events.filter(
                (item) =>
                  item.event_code === 'H'
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl bg-orange-50 border border-orange-100 p-3">
          <p className="text-xs text-orange-600">
            পরীক্ষা
          </p>

          <p className="text-xl font-bold text-orange-700">
            {
              events.filter(
                (item) =>
                  item.event_code === 'Ex'
              ).length
            }
          </p>
        </div>

        <div className="rounded-xl bg-green-50 border border-green-100 p-3">
          <p className="text-xs text-green-600">
            আসন্ন
          </p>

          <p className="text-xl font-bold text-green-700">
            {upcomingEvents.length}
          </p>
        </div>

      </div>

      {/* Upcoming */}

      {upcomingEvents.length > 0 && (
        <div className="rounded-xl border p-4">
          <h4 className="font-semibold text-slate-700">
            এই মাসে / সামনে কী আছে
          </h4>

          <div className="mt-3 flex flex-wrap gap-2">
            {upcomingEvents.map((event) => (
              <Chip
                key={event.id}
                label={`${formatDate(
                  event.start_event_date
                )} — ${event.title}`}
                onClick={() => {
                  setEditingEvent(event);
                  setFormOpen(true);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Calendar */}

      <div className="overflow-x-auto">
        <CalendarView
          events={events}
          onSelect={(event) => {
            setEditingEvent(event);
            setFormOpen(true);
          }}
        />
      </div>

      <EventFormDialog
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEvent(null);
        }}
        onSaved={reloadEvents}
        years={years}
        initialData={editingEvent}
        showToast={showToast}
      />

      {/* Delete */}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() =>
          setDeleteTarget(null)
        }
      >
        <DialogTitle>
          ইভেন্ট মুছে ফেলবেন?
        </DialogTitle>

        <DialogContent>
          <p className="text-sm text-slate-600">
            এই ইভেন্টটি মুছে দিলে পরে ফিরিয়ে
            আনা যাবে না।
          </p>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setDeleteTarget(null)
            }
          >
            বাতিল
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={deleteEvent}
          >
            মুছে ফেলুন
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}


// ============================================================
// PROMOTION WIZARD
// ============================================================

function PromotionWizard({
  open,
  onClose,
  years,
  classes,
  students,
  exams,
  showToast,
}) {
  const [step, setStep] = useState(0);

  const [form, setForm] = useState({
    source_academic_year_id: '',
    source_class_id: '',
    target_academic_year_id: '',
    target_class_id: '',
    exam_id: null,
    promote_only_passed: true,
  });

  const [selectedStudents, setSelectedStudents] =
    useState([]);

  const [search, setSearch] =
    useState('');

  const [error, setError] =
    useState('');

  const [submitting, setSubmitting] =
    useState(false);

  const [result, setResult] =
    useState(null);

  const filteredStudents = useMemo(() => {
    const sourceStudents =
      students.filter((student) => {
        if (
          form.source_academic_year_id &&
          Number(
            student.academic_year_id
          ) !==
            Number(
              form.source_academic_year_id
            )
        ) {
          return false;
        }

        if (
          form.source_class_id &&
          Number(student.class_id) !==
            Number(form.source_class_id)
        ) {
          return false;
        }

        return true;
      });

    if (!search.trim()) {
      return sourceStudents;
    }

    const q = search
      .trim()
      .toLowerCase();

    return sourceStudents.filter(
      (student) =>
        String(
          student.name || ''
        )
          .toLowerCase()
          .includes(q) ||
        String(
          student.student_code || ''
        )
          .toLowerCase()
          .includes(q) ||
        String(
          student.class_roll || ''
        ).includes(q)
    );
  }, [
    students,
    form.source_academic_year_id,
    form.source_class_id,
    search,
  ]);

  const selectedStudentObjects =
    students.filter((student) =>
      selectedStudents.includes(
        Number(student.id)
      )
    );

  const allVisibleSelected =
    filteredStudents.length > 0 &&
    filteredStudents.every((student) =>
      selectedStudents.includes(
        Number(student.id)
      )
    );

  const toggleStudent = (id) => {
    setSelectedStudents((prev) =>
      prev.includes(Number(id))
        ? prev.filter(
            (item) =>
              Number(item) !==
              Number(id)
          )
        : [...prev, Number(id)]
    );
  };

  const toggleAll = () => {
    const visibleIds =
      filteredStudents.map((student) =>
        Number(student.id)
      );

    if (allVisibleSelected) {
      setSelectedStudents((prev) =>
        prev.filter(
          (id) =>
            !visibleIds.includes(
              Number(id)
            )
        )
      );
    } else {
      setSelectedStudents((prev) => [
        ...new Set([
          ...prev,
          ...visibleIds,
        ]),
      ]);
    }
  };

  const validateStep = () => {
    if (step === 0) {
      if (!form.source_academic_year_id) {
        return 'বর্তমান শিক্ষাবর্ষ নির্বাচন করুন।';
      }

      if (!form.source_class_id) {
        return 'বর্তমান শ্রেণি নির্বাচন করুন।';
      }

      if (!form.target_academic_year_id) {
        return 'লক্ষ্য শিক্ষাবর্ষ নির্বাচন করুন।';
      }

      if (!form.target_class_id) {
        return 'লক্ষ্য শ্রেণি নির্বাচন করুন।';
      }

      if (
        Number(form.source_class_id) ===
        Number(form.target_class_id)
      ) {
        return 'বর্তমান ও লক্ষ্য শ্রেণি একই হতে পারবে না।';
      }

    }

    if (step === 1) {
      if (selectedStudents.length === 0) {
        return 'কমপক্ষে একজন শিক্ষার্থী নির্বাচন করুন।';
      }
    }

    return '';
  };

  const next = () => {
    const validation =
      validateStep();

    if (validation) {
      setError(validation);
      return;
    }

    setError('');

    setStep((prev) =>
      Math.min(prev + 1, 3)
    );
  };

  const back = () => {
    setError('');

    setStep((prev) =>
      Math.max(prev - 1, 0)
    );
  };

  const submitPromotion = async () => {
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        source_academic_year_id:
          Number(
            form.source_academic_year_id
          ),

        source_class_id:
          Number(form.source_class_id),

        target_academic_year_id:
          Number(
            form.target_academic_year_id
          ),

        target_class_id:
          Number(form.target_class_id),

        // No exam = null
        exam_id: form.exam_id
          ? Number(form.exam_id)
          : null,

        promote_only_passed:
          form.promote_only_passed,

        student_ids:
          selectedStudents.map(Number),
      };

      const { data } = await api.post(
        API_ENDPOINTS.autoPromote,
        payload
      );

      setResult(data);

      showToast(
        'অটো প্রমোশন সফলভাবে সম্পন্ন হয়েছে।'
      );

      setStep(3);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'অটো প্রমোশন সম্পন্ন করা যায়নি।'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep(0);

    setForm({
      source_academic_year_id: '',
      source_class_id: '',
      target_academic_year_id: '',
      target_class_id: '',
      exam_id: null,
      promote_only_passed: true,
    });

    setSelectedStudents([]);
    setSearch('');
    setError('');
    setResult(null);
    setSubmitting(false);
  };

  const close = () => {
    if (!submitting) {
      reset();
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="lg"
    >
      <DialogTitle>
        শিক্ষার্থী অটো প্রমোশন
      </DialogTitle>

      <DialogContent>

        <Stepper
          activeStep={step}
          className="py-5"
        >
          {[
            'শিক্ষাবর্ষ ও শ্রেণি',
            'শিক্ষার্থী নির্বাচন',
            'প্রিভিউ',
            'ফলাফল',
          ].map((label) => (
            <Step key={label}>
              <StepLabel>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert
            severity="error"
            className="mb-4"
          >
            {error}
          </Alert>
        )}

        {/* STEP 1 */}

        {step === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <TextField
              select
              label="বর্তমান শিক্ষাবর্ষ"
              value={
                form.source_academic_year_id
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  source_academic_year_id:
                    e.target.value,
                })
              }
            >
              {years.map((year) => (
                <MenuItem
                  key={year.id}
                  value={year.id}
                >
                  {year.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="বর্তমান শ্রেণি"
              value={
                form.source_class_id
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  source_class_id:
                    e.target.value,
                })
              }
            >
              {classes.map((item) => (
                <MenuItem
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="লক্ষ্য শিক্ষাবর্ষ"
              value={
                form.target_academic_year_id
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  target_academic_year_id:
                    e.target.value,
                })
              }
            >
              {years.map((year) => (
                <MenuItem
                  key={year.id}
                  value={year.id}
                >
                  {year.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              label="লক্ষ্য শ্রেণি"
              value={
                form.target_class_id
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  target_class_id:
                    e.target.value,
                })
              }
            >
              {classes.map((item) => (
                <MenuItem
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </MenuItem>
              ))}
            </TextField>

            <Autocomplete
              options={exams}
              value={
                exams.find(
                  (exam) =>
                    Number(exam.id) ===
                    Number(form.exam_id)
                ) || null
              }
              getOptionLabel={(option) =>
                option?.name || ''
              }
              onChange={(_, value) =>
                setForm({
                  ...form,
                  exam_id:
                    value?.id || null,
                })
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="ফলাফল/পরীক্ষা"
                  helperText="না দিলে null পাঠানো হবে"
                />
              )}
            />

            <label className="flex items-center border rounded-xl px-3">
              <Checkbox
                checked={
                  form.promote_only_passed
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    promote_only_passed:
                      e.target.checked,
                  })
                }
              />

              শুধু পাস করা শিক্ষার্থী প্রমোট
            </label>

          </div>
        )}

        {/* STEP 2 */}

        {step === 1 && (
          <div className="space-y-4">

            <div className="flex flex-col md:flex-row gap-3">

              <TextField
                size="small"
                fullWidth
                label="শিক্ষার্থী খুঁজুন"
                placeholder="নাম, কোড বা রোল"
                value={search}
                onChange={(e) =>
                  setSearch(
                    e.target.value
                  )
                }
              />

              <Button
                variant="outlined"
                onClick={toggleAll}
              >
                {allVisibleSelected
                  ? 'সব বাদ দিন'
                  : 'সব নির্বাচন'}
              </Button>

            </div>

            <div className="border rounded-xl max-h-[430px] overflow-y-auto">

              {filteredStudents.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  কোনো শিক্ষার্থী পাওয়া যায়নি।
                </div>
              ) : (
                filteredStudents.map(
                  (student) => {
                    const selected =
                      selectedStudents.includes(
                        Number(student.id)
                      );

                    return (
                      <label
                        key={student.id}
                        className={`flex items-center gap-3 p-3 border-b cursor-pointer ${
                          selected
                            ? 'bg-teal-50'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <Checkbox
                          checked={selected}
                          onChange={() =>
                            toggleStudent(
                              student.id
                            )
                          }
                        />

                        <div className="flex-1">
                          <p className="font-semibold text-sm">
                            {student.name}
                          </p>

                          <p className="text-xs text-slate-500">
                            রোল:{' '}
                            {student.class_roll ||
                              '-'}{' '}
                            • কোড:{' '}
                            {student.student_code ||
                              '-'}
                          </p>
                        </div>
                      </label>
                    );
                  }
                )
              )}

            </div>

            <Chip
              label={`${selectedStudents.length} জন নির্বাচিত`}
              color="primary"
            />
          </div>
        )}

        {/* STEP 3 */}

        {step === 2 && (
          <div className="space-y-4">

            {Number(
              form.source_class_id
            ) ===
              Number(
                form.target_class_id
              ) && (
              <Alert severity="warning">
                সোর্স ও টার্গেট শ্রেণি একই।
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <Paper
                variant="outlined"
                className="p-4"
              >
                <p className="text-xs text-slate-500">
                  থেকে
                </p>

                <p className="font-bold mt-1">
                  {
                    years.find(
                      (year) =>
                        Number(year.id) ===
                        Number(
                          form.source_academic_year_id
                        )
                    )?.name
                  }
                </p>

                <p className="text-sm text-slate-600">
                  {
                    classes.find(
                      (item) =>
                        Number(item.id) ===
                        Number(
                          form.source_class_id
                        )
                    )?.name
                  }
                </p>
              </Paper>

              <Paper
                variant="outlined"
                className="p-4"
              >
                <p className="text-xs text-slate-500">
                  তে
                </p>

                <p className="font-bold mt-1">
                  {
                    years.find(
                      (year) =>
                        Number(year.id) ===
                        Number(
                          form.target_academic_year_id
                        )
                    )?.name
                  }
                </p>

                <p className="text-sm text-slate-600">
                  {
                    classes.find(
                      (item) =>
                        Number(item.id) ===
                        Number(
                          form.target_class_id
                        )
                    )?.name
                  }
                </p>
              </Paper>

            </div>

            <Alert severity="warning">
              <strong>
                {selectedStudentObjects.length}
              </strong>{' '}
              জন শিক্ষার্থীর তথ্য পরিবর্তন হবে।
              আপনি কি নিশ্চিত?
            </Alert>

            <div className="border rounded-xl max-h-60 overflow-y-auto">

              {selectedStudentObjects.map(
                (student) => (
                  <div
                    key={student.id}
                    className="p-3 border-b flex justify-between"
                  >
                    <span className="text-sm font-medium">
                      {student.name}
                    </span>

                    <span className="text-xs text-slate-500">
                      রোল {student.class_roll}
                    </span>
                  </div>
                )
              )}

            </div>
          </div>
        )}

        {/* STEP 4 */}

        {step === 3 && (
          <div className="py-8 text-center">

            <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto text-2xl">
              ✓
            </div>

            <h3 className="font-bold text-xl mt-4">
              প্রমোশন সম্পন্ন হয়েছে
            </h3>

            {result && (
              <div className="mt-4 text-sm text-slate-600">
                {result.promoted_count !==
                  undefined && (
                  <p>
                    প্রমোট হয়েছে:{' '}
                    <strong>
                      {result.promoted_count}
                    </strong>
                  </p>
                )}
              </div>
            )}

          </div>
        )}

      </DialogContent>

      <DialogActions>

        {step > 0 &&
          step < 3 && (
            <Button
              onClick={back}
              disabled={submitting}
            >
              পিছনে
            </Button>
          )}

        {step < 2 && (
          <Button
            variant="contained"
            onClick={next}
          >
            পরবর্তী
          </Button>
        )}

        {step === 2 && (
          <Button
            variant="contained"
            color="warning"
            onClick={submitPromotion}
            disabled={submitting}
            startIcon={
              submitting ? undefined : <FaArrowUp />
            }
          >
            {submitting
              ? 'প্রমোশন হচ্ছে...'
              : 'নিশ্চিত করুন ও প্রমোট করুন'}
          </Button>
        )}

        {step === 3 && (
          <Button
            variant="contained"
            onClick={close}
          >
            সম্পন্ন
          </Button>
        )}

      </DialogActions>
    </Dialog>
  );
}


// ============================================================
// MAIN PAGE
// ============================================================

export default function AcademicPage() {
  const { hasRole } = useAuth();
  const { showToast } = useToast();

  const canManage = hasRole(
    'admin',
    'principal'
  );

  const [tab, setTab] = useState(0);

  const [loading, setLoading] =
    useState(true);

  const [pageError, setPageError] =
    useState('');

  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [events, setEvents] = useState([]);

  const [shifts, setShifts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [exams, setExams] = useState([]);

  const [promotionOpen, setPromotionOpen] =
    useState(false);

  // ==========================================================
  // LOAD FUNCTIONS
  // ==========================================================

  const loadYears = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.years
    );

    setYears(normalizeList(data));
  };

  const loadClasses = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.classes
    );

    setClasses(normalizeList(data));
  };

  const loadSections = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.sections
    );

    setSections(normalizeList(data));
  };

  const loadSubjects = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.subjects
    );

    setSubjects(normalizeList(data));
  };

  const loadRoutines = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.routines
    );

    setRoutines(normalizeList(data));
  };

  const loadEvents = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.events
    );

    setEvents(normalizeList(data));
  };

  const loadShifts = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.shifts
    );

    setShifts(normalizeList(data));
  };

  const loadGroups = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.groups
    );

    setGroups(normalizeList(data));
  };

  const loadStudents = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.students
    );

    setStudents(normalizeList(data));
  };

  const loadEmployees = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.employees
    );

    setEmployees(normalizeList(data));
  };

  const loadExams = async () => {
    const { data } = await api.get(
      API_ENDPOINTS.exams
    );

    setExams(normalizeList(data));
  };

  // ==========================================================
  // LOAD ALL
  // ==========================================================

  const loadAll = async () => {
    setLoading(true);
    setPageError('');

    try {
      await Promise.all([
        loadYears(),
        loadClasses(),
        loadSections(),
        loadSubjects(),
        loadRoutines(),
        loadEvents(),
        loadShifts(),
        loadGroups(),
        loadStudents(),
        loadEmployees(),
        loadExams(),
      ]);
    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          'একাডেমিক তথ্য লোড করা যায়নি।'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // ==========================================================
  // UPCOMING EVENTS
  // ==========================================================

  const today =
    getLocalDateString();

  const upcomingEvents = useMemo(() => {
    return events
      .filter(
        (event) =>
          (event.end_event_date ||
            event.start_event_date) >=
          today
      )
      .sort((a, b) =>
        String(a.start_event_date).localeCompare(
          String(b.start_event_date)
        )
      );
  }, [events, today]);

  // ==========================================================
  // STATS
  // ==========================================================

  const stats = [
    {
      label: 'মোট শ্রেণি',
      value: classes.length,
      icon: <FaBook />,
    },
    {
      label: 'মোট শাখা',
      value: sections.length,
      icon: <FaUsers />,
    },
    {
      label: 'মোট বিষয়',
      value: subjects.length,
      icon: <FaBook />,
    },
    {
      label: 'আসন্ন ইভেন্ট',
      value: upcomingEvents.length,
      icon: <FaCalendarAlt />,
    },
  ];

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="space-y-5">

      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FaBook className="text-teal-700" />

            একাডেমিক ব্যবস্থাপনা
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            শ্রেণি, বিষয়, রুটিন, ক্যালেন্ডার ও
            শিক্ষার্থী প্রমোশন সহজে পরিচালনা করুন।
          </p>
        </div>

        {canManage &&
          tab === 3 && (
            <Button
              variant="contained"
              startIcon={<FaArrowUp />}
              onClick={() =>
                setPromotionOpen(true)
              }
            >
              অটো প্রমোশন
            </Button>
          )}

      </div>

      {/* Error */}

      {pageError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={loadAll}
            >
              আবার চেষ্টা
            </Button>
          }
        >
          {pageError}
        </Alert>
      )}

      {/* Loading */}

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <>
          {/* Stats */}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.map((item) => (
              <StatsCard
                key={item.label}
                {...item}
              />
            ))}
          </div>

          {/* Main */}

          <Paper className="rounded-2xl border border-slate-200 overflow-hidden">

            <Tabs
              value={tab}
              onChange={(_, value) =>
                setTab(value)
              }
              variant="scrollable"
              scrollButtons="auto"
            >

              <Tab
                icon={<FaBook />}
                iconPosition="start"
                label="শ্রেণি ও বিষয়"
              />

              <Tab
                icon={<FaClock />}
                iconPosition="start"
                label="ক্লাস রুটিন"
              />

              <Tab
                icon={<FaCalendarAlt />}
                iconPosition="start"
                label="একাডেমিক ক্যালেন্ডার"
              />

              <Tab
                icon={<FaArrowUp />}
                iconPosition="start"
                label="অটো প্রমোশন"
              />

            </Tabs>

            <div className="p-4 md:p-5">

              {/* TAB 1 */}

              {tab === 0 && (
                <ClassSectionSubjectTab
                  canManage={canManage}
                  classes={classes}
                  sections={sections}
                  subjects={subjects}
                  groups={groups}
                  onReloadYears={
                    loadYears
                  }
                  onReloadClasses={
                    loadClasses
                  }
                  onReloadSections={
                    loadSections
                  }
                  onReloadSubjects={
                    loadSubjects
                  }
                  showToast={showToast}
                />
              )}

              {/* TAB 2 */}

              {tab === 1 && (
                <RoutineTab
                  canManage={canManage}
                  years={years}
                  classes={classes}
                  sections={sections}
                  subjects={subjects}
                  routines={routines}
                  shifts={shifts}
                  employees={employees}
                  showToast={showToast}
                  reloadRoutines={
                    loadRoutines
                  }
                />
              )}

              {/* TAB 3 */}

              {tab === 2 && (
                <CalendarTab
                  canManage={canManage}
                  years={years}
                  events={events}
                  showToast={showToast}
                  reloadEvents={
                    loadEvents
                  }
                />
              )}

              {/* TAB 4 */}

              {tab === 3 && (
                <div className="space-y-5">

                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

                    <div className="flex items-start gap-3">

                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-amber-700">
                        <FaArrowUp />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-800">
                          অটো প্রমোশন
                        </h3>

                        <p className="text-sm text-slate-600 mt-1">
                          এই কাজ শিক্ষার্থীদের একাডেমিক
                          শ্রেণির তথ্য পরিবর্তন করবে।
                          তাই ধাপে ধাপে যাচাই করে
                          তারপর প্রমোশন সম্পন্ন করুন।
                        </p>
                      </div>

                    </div>

                    <Button
                      variant="contained"
                      className="mt-4"
                      startIcon={<FaArrowUp />}
                      onClick={() =>
                        setPromotionOpen(true)
                      }
                      disabled={!canManage}
                    >
                      Promotion Wizard চালু করুন
                    </Button>

                  </div>

                  {!canManage && (
                    <Alert severity="warning">
                      Admin অথবা Principal ছাড়া
                      অটো প্রমোশন পরিচালনা করা যাবে না।
                    </Alert>
                  )}

                </div>
              )}

            </div>
          </Paper>

          {/* Promotion */}

          <PromotionWizard
            open={promotionOpen}
            onClose={() =>
              setPromotionOpen(false)
            }
            years={years}
            classes={classes}
            students={students}
            exams={exams}
            showToast={showToast}
          />
        </>
      )}
    </div>
  );
}