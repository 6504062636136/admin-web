import { useMemo } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
  MenuItem,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";

const lessonTypes = [
  { value: "video", label: "Video" },
  { value: "pdf", label: "PDF" },
  { value: "quiz", label: "Quiz" },
  { value: "text", label: "Text" },
];

function CurriculumBuilder({ sections, setSections }) {
  const totalLessons = useMemo(() => {
    return sections.reduce((sum, sec) => sum + sec.lessons.length, 0);
  }, [sections]);

  const handleAddSection = () => {
    setSections((prev) => [
      ...prev,
      {
        id: `section-${Date.now()}`,
        title: `New Section ${prev.length + 1}`,
        description: "",
        lessons: [],
      },
    ]);
  };

  const handleRemoveSection = (sectionIndex) => {
    setSections((prev) => prev.filter((_, index) => index !== sectionIndex));
  };

  const handleSectionChange = (sectionIndex, field, value) => {
    setSections((prev) =>
      prev.map((section, index) =>
        index === sectionIndex ? { ...section, [field]: value } : section
      )
    );
  };

  const handleAddLesson = (sectionIndex) => {
    setSections((prev) =>
      prev.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              lessons: [
                ...section.lessons,
                {
                  id: `lesson-${Date.now()}`,
                  title: "",
                  type: "video",
                  duration: "",
                  fileUrl: "",
                  content: "",
                },
              ],
            }
          : section
      )
    );
  };

  const handleRemoveLesson = (sectionIndex, lessonIndex) => {
    setSections((prev) =>
      prev.map((section, index) =>
        index === sectionIndex
          ? {
              ...section,
              lessons: section.lessons.filter((_, idx) => idx !== lessonIndex),
            }
          : section
      )
    );
  };

  const handleLessonChange = (sectionIndex, lessonIndex, field, value) => {
    setSections((prev) =>
      prev.map((section, sIndex) =>
        sIndex === sectionIndex
          ? {
              ...section,
              lessons: section.lessons.map((lesson, lIndex) =>
                lIndex === lessonIndex
                  ? { ...lesson, [field]: value }
                  : lesson
              ),
            }
          : section
      )
    );
  };

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="h6" fontWeight="bold">
            Curriculum Builder
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Sections: {sections.length} | Lessons: {totalLessons}
          </Typography>
        </Box>

        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddSection}>
          Add Section
        </Button>
      </Stack>

      <Stack spacing={2}>
        {sections.map((section, sectionIndex) => (
          <Card key={section.id} variant="outlined">
            <CardContent>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <DragIndicatorIcon color="disabled" />
                  <Typography variant="subtitle1" fontWeight="bold">
                    Section {sectionIndex + 1}
                  </Typography>
                </Stack>

                <IconButton
                  color="error"
                  onClick={() => handleRemoveSection(sectionIndex)}
                >
                  <DeleteIcon />
                </IconButton>
              </Stack>

              <Stack spacing={2}>
                <TextField
                  label="Section Title"
                  value={section.title}
                  onChange={(e) =>
                    handleSectionChange(sectionIndex, "title", e.target.value)
                  }
                  fullWidth
                />

                <TextField
                  label="Section Description"
                  value={section.description}
                  onChange={(e) =>
                    handleSectionChange(sectionIndex, "description", e.target.value)
                  }
                  fullWidth
                  multiline
                  minRows={2}
                />

                <Divider />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Typography variant="subtitle2" fontWeight="bold">
                    Lessons
                  </Typography>

                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => handleAddLesson(sectionIndex)}
                  >
                    Add Lesson
                  </Button>
                </Stack>

                <Stack spacing={2}>
                  {section.lessons.map((lesson, lessonIndex) => (
                    <Card key={lesson.id} variant="outlined" sx={{ bgcolor: "#fafafa" }}>
                      <CardContent>
                        <Stack spacing={2}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Typography variant="body1" fontWeight="bold">
                              Lesson {lessonIndex + 1}
                            </Typography>

                            <IconButton
                              color="error"
                              onClick={() =>
                                handleRemoveLesson(sectionIndex, lessonIndex)
                              }
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Stack>

                          <TextField
                            label="Lesson Title"
                            value={lesson.title}
                            onChange={(e) =>
                              handleLessonChange(
                                sectionIndex,
                                lessonIndex,
                                "title",
                                e.target.value
                              )
                            }
                            fullWidth
                          />

                          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                            <TextField
                              select
                              label="Lesson Type"
                              value={lesson.type}
                              onChange={(e) =>
                                handleLessonChange(
                                  sectionIndex,
                                  lessonIndex,
                                  "type",
                                  e.target.value
                                )
                              }
                              fullWidth
                            >
                              {lessonTypes.map((item) => (
                                <MenuItem key={item.value} value={item.value}>
                                  {item.label}
                                </MenuItem>
                              ))}
                            </TextField>

                            <TextField
                              label="Duration"
                              placeholder="e.g. 10 min"
                              value={lesson.duration}
                              onChange={(e) =>
                                handleLessonChange(
                                  sectionIndex,
                                  lessonIndex,
                                  "duration",
                                  e.target.value
                                )
                              }
                              fullWidth
                            />
                          </Stack>

                          <TextField
                            label="File URL / Video URL"
                            placeholder="https://..."
                            value={lesson.fileUrl}
                            onChange={(e) =>
                              handleLessonChange(
                                sectionIndex,
                                lessonIndex,
                                "fileUrl",
                                e.target.value
                              )
                            }
                            fullWidth
                          />

                          <TextField
                            label="Content / Description"
                            value={lesson.content}
                            onChange={(e) =>
                              handleLessonChange(
                                sectionIndex,
                                lessonIndex,
                                "content",
                                e.target.value
                              )
                            }
                            fullWidth
                            multiline
                            minRows={2}
                          />
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}

export default CurriculumBuilder;